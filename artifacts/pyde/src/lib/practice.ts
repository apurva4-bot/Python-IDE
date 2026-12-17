import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authHeaders, useAccount } from './account';
import { apiOrigin } from './api-origin';
import type { Difficulty } from './practice-problems';

/** One submit, as the server keeps it. */
export type Attempt = {
  id: string; problemId: string; topic: string; difficulty: Difficulty; passed: number; total: number;
  timeSpentMs: number; mockId: string | null; code: string; createdAt: string;
};
export type NewAttempt = Omit<Attempt, 'id' | 'createdAt'>;

const attemptsKey = (owner: string) => ['practice-attempts', owner];

export function useAttempts() {
  const { user } = useAccount();
  return useQuery({
    queryKey: attemptsKey(user?.id ?? 'guest'),
    queryFn: async () => {
      const response = await fetch(`${apiOrigin}/api/practice/attempts`, { headers: authHeaders() });
      if (!response.ok) throw new Error('Could not load your practice history.');
      return await response.json() as Attempt[];
    },
    staleTime: 30_000,
  });
}

export function useSaveAttempt() {
  const { user } = useAccount();
  const qc = useQueryClient();
  return async (attempt: NewAttempt): Promise<boolean> => {
    try {
      const response = await fetch(`${apiOrigin}/api/practice/attempts`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify(attempt),
      });
      if (!response.ok) return false;
      const saved = await response.json() as Attempt;
      qc.setQueryData<Attempt[]>(attemptsKey(user?.id ?? 'guest'), old => [saved, ...(old ?? [])]);
      return true;
    } catch { return false; }
  };
}

// Drafts, time on each problem and the running mock test stay in this browser.
const read = <T,>(key: string, fallback: T): T => {
  try { const text = localStorage.getItem(key); return text === null ? fallback : JSON.parse(text) as T; } catch { return fallback; }
};
const write = (key: string, value: unknown) => {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
};

export const draftKey = (owner: string, problemId: string) => `pyde:practice:${owner}:${problemId}`;
export const readDraft = (owner: string, problemId: string): string | null => read<string | null>(draftKey(owner, problemId), null);
export const writeDraft = (owner: string, problemId: string, code: string | null) => write(draftKey(owner, problemId), code);

const timeKey = (owner: string, problemId: string) => `pyde:practice-time:${owner}:${problemId}`;
export const readTime = (owner: string, problemId: string): number => read<number>(timeKey(owner, problemId), 0);
export const writeTime = (owner: string, problemId: string, ms: number) => write(timeKey(owner, problemId), Math.round(ms));

export type Mock = { id: string; problemIds: string[]; startedAt: number; endsAt: number; finishedAt?: number };
const mockKey = (owner: string) => `pyde:mock:${owner}`;
export const readMock = (owner: string): Mock | null => read<Mock | null>(mockKey(owner), null);
export const writeMock = (owner: string, mock: Mock | null) => write(mockKey(owner), mock);
/** The number of problems is part of the id, so the Progress page can score a mock from its submits alone. */
export const newMockId = (count: number) => `m-${Date.now().toString(36)}-${count}`;
export const mockSize = (mockId: string) => Number(mockId.split('-').at(-1)) || 0;
export const MOCK_MINUTES = 45;

export const formatDuration = (ms: number) => {
  const seconds = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(seconds / 3600), m = Math.floor(seconds / 60) % 60, s = seconds % 60;
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}:${String(s).padStart(2, '0')}`;
};
