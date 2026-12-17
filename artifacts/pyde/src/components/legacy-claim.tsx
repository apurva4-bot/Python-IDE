import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Inbox, LoaderCircle } from 'lucide-react';
import { authHeaders, useAccount } from '@/lib/account';
import { apiOrigin } from '@/lib/api-origin';

type Legacy = { projects: { id: string; name: string }[]; notes: number; files: number };

/**
 * Before guest work became private, it was saved with no owner. This offers to move it
 * into the space of whoever is here now, so the person who made it keeps it.
 */
export function LegacyClaim() {
  const { user, setDialogOpen } = useAccount();
  const qc = useQueryClient();
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState('');
  const legacyQ = useQuery({
    queryKey: ['legacy-work', user?.id ?? 'guest'],
    queryFn: async () => {
      const response = await fetch(`${apiOrigin}/api/legacy`, { headers: authHeaders() });
      return response.ok ? await response.json() as Legacy : null;
    },
    staleTime: 60_000,
  });
  const legacy = legacyQ.data;
  if (!legacy || (!legacy.projects.length && !legacy.notes && !legacy.files)) return null;
  const parts = [
    ...legacy.projects.slice(0, 3).map(project => `project “${project.name}”`),
    legacy.projects.length > 3 ? `${legacy.projects.length - 3} more project${legacy.projects.length > 4 ? 's' : ''}` : '',
    legacy.files ? `${legacy.files} scratch file${legacy.files > 1 ? 's' : ''}` : '',
    legacy.notes ? `${legacy.notes} note${legacy.notes > 1 ? 's' : ''}` : '',
  ].filter(Boolean);
  const claim = async () => {
    setMoving(true); setError('');
    try {
      const response = await fetch(`${apiOrigin}/api/legacy/claim`, { method: 'POST', headers: authHeaders() });
      if (!response.ok) throw new Error();
      await qc.invalidateQueries();
    } catch { setError('Could not move it. Please try again.'); }
    setMoving(false);
  };
  return <div data-testid="legacy-claim" className="surface mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[hsl(var(--primary))]/30 p-3 text-xs fade-up">
    <Inbox size={16} className="shrink-0 text-[hsl(var(--primary))]" />
    <p className="min-w-0 flex-1 leading-relaxed">Saved work is now private to each person. Older work from before that is waiting to be kept: <b>{parts.join(', ')}</b>.{' '}
      {user ? 'Move it into your account?' : <>Log in first to keep it in your account, or keep it in this browser.</>}
      {error && <span role="alert" className="ml-1 text-[hsl(var(--destructive))]">{error}</span>}</p>
    {!user && <button onClick={() => setDialogOpen(true)} className="button-soft rounded-lg px-3 py-1.5 font-bold">Log in</button>}
    <button data-testid="button-claim-legacy" disabled={moving} onClick={() => void claim()} className="button-primary flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold">{moving && <LoaderCircle size={12} className="animate-spin" />}{user ? 'Move it to my account' : 'Keep in this browser'}</button>
  </div>;
}
