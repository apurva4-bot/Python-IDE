import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CircleDot, LoaderCircle } from 'lucide-react';
import { useServerWake } from '@/lib/server-wake';

/** A card under the header while the free server wakes up, on every page. */
export function ServerWakeNotice() {
  const { waking, slow, seconds, woken } = useServerWake();
  const qc = useQueryClient();
  // Anything that gave up while the server slept is asked again once it answers.
  useEffect(() => {
    if (woken) void qc.refetchQueries({ type: 'active', predicate: query => query.state.status === 'error' });
  }, [woken, qc]);
  if (!waking) return null;
  return <div className="pointer-events-none sticky top-3 z-30 flex h-0 items-start justify-center px-4">
    <div role="status" data-testid="server-wake" data-slow={slow || undefined} className="server-wake pointer-events-auto mt-3">
      <LoaderCircle size={17} className="server-wake-icon animate-spin" />
      <div className="min-w-0 flex-1">
        <p className="server-wake-title">{slow ? 'Still waking up the server' : 'Waking up the server'}<span className="server-wake-time code-text">{seconds} s</span></p>
        <p className="server-wake-text">{slow
          ? 'This is taking longer than usual. Check your internet connection; pyDE keeps trying.'
          : 'pyDE’s free server naps after 15 quiet minutes, so the first visit after that takes about a minute. Your code and notes are safe.'}</p>
        <span className="server-wake-bar" aria-hidden><span style={{ width: `${Math.min(seconds / 60, 0.95) * 100}%` }} /></span>
      </div>
    </div>
  </div>;
}

/** The status line at the bottom of the sidebar. */
export function ServerStatus() {
  const { waking, seconds } = useServerWake();
  return <div data-testid="server-status" className="mt-4 flex items-center gap-2 text-[10px] text-[hsl(var(--muted-foreground))]">
    {waking
      ? <><CircleDot size={11} className="animate-pulse text-[hsl(var(--lvl-medium))]" /> server waking up · {seconds} s</>
      : <><CircleDot size={11} className="text-[hsl(var(--accent))]" /> runtime connected</>}
  </div>;
}
