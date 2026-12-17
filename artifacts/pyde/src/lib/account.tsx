import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { setAuthTokenGetter, setExtraHeadersGetter } from '@workspace/api-client-react';
import { clerkEnabled } from '@/lib/auth';
import { apiOrigin } from '@/lib/api-origin';

// username is the Gmail address, or a plain name on accounts made before Gmail sign-in.
export type Account = { id: string; username: string; avatar: string };
type AccountContextValue = {
  user: Account | null;
  dialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;
  submit: (mode: 'login' | 'signup', username: string, password: string, avatar: string) => Promise<void>;
  changeAvatar: (avatar: string) => Promise<void>;
  addGmail: (gmail: string, password: string) => Promise<void>;
  logout: () => void;
};

const STORAGE_KEY = 'pyde:session';
type Session = { token: string; user: Account };

function readSession(): Session | null {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'); } catch { return null; }
}

let session = clerkEnabled ? null : readSession();
if (!clerkEnabled) setAuthTokenGetter(() => session?.token ?? null);

// A logged-out browser keeps its own random key, so what it saves is private to it.
const GUEST_KEY = 'pyde:guest';
let guestKey = '';
function readGuestKey(): string {
  if (guestKey) return guestKey;
  try { guestKey = localStorage.getItem(GUEST_KEY) ?? ''; } catch { /* storage unavailable */ }
  if (!/^[a-f0-9]{32}$/.test(guestKey)) {
    guestKey = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
    try { localStorage.setItem(GUEST_KEY, guestKey); } catch { /* this page only */ }
  }
  return guestKey;
}
const guestHeaders = (): Record<string, string> => session || clerkEnabled ? {} : { 'X-Pyde-Guest': readGuestKey() };
setExtraHeadersGetter(guestHeaders);

function storeSession(next: Session | null) {
  session = next;
  try {
    if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* storage unavailable: stay logged in for this page only */ }
}

export function authHeaders(): Record<string, string> {
  return session ? { Authorization: `Bearer ${session.token}` } : guestHeaders();
}

class RequestError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

async function request<T>(path: string, method: string, body?: unknown, headers = authHeaders()): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${apiOrigin}/api/auth/${path}`, {
      method, headers: { ...headers, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new RequestError('Could not reach the server. Please try again.', 0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new RequestError(data?.error ?? 'Something went wrong. Please try again.', response.status);
  return data as T;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [user, setUser] = useState<Account | null>(session?.user ?? null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Swap accounts: forget cached data so one person's files never show for another.
  const switchTo = useCallback((next: Session | null) => {
    storeSession(next);
    qc.clear();
    setUser(next?.user ?? null);
  }, [qc]);

  useEffect(() => {
    const token = session?.token;
    if (!token) return;
    request<Account>('me', 'GET').then(
      account => { if (session?.token === token) { storeSession({ token, user: account }); setUser(account); } },
      (error: RequestError) => { if (error.status === 401 && session?.token === token) switchTo(null); },
    );
  }, [switchTo]);

  const submit: AccountContextValue['submit'] = async (mode, username, password, avatar) => {
    const next = await request<Session>(mode, 'POST', { username, password, avatar }, {});
    // Bring along anything this browser saved while logged out.
    await fetch(`${apiOrigin}/api/guest/merge`, { method: 'POST', headers: { Authorization: `Bearer ${next.token}`, 'X-Pyde-Guest': readGuestKey() } }).catch(() => undefined);
    switchTo(next);
    setDialogOpen(false);
  };
  const updateAccount = async (changes: Record<string, string>) => {
    const account = await request<Account>('me', 'PATCH', changes);
    if (session) storeSession({ ...session, user: account });
    setUser(account);
  };
  const changeAvatar = (avatar: string) => updateAccount({ avatar });
  const addGmail = (username: string, password: string) => updateAccount({ username, password });
  const logout = () => {
    void request('logout', 'POST').catch(() => undefined);
    switchTo(null);
  };
  return <AccountContext.Provider value={{ user, dialogOpen, setDialogOpen, submit, changeAvatar, addGmail, logout }}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountContextValue {
  const value = useContext(AccountContext);
  if (!value) throw new Error('useAccount must be used inside AccountProvider.');
  return value;
}
