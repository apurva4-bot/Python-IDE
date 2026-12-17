import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { authHeaders, useAccount } from './account';
import { apiOrigin } from './api-origin';

/**
 * Screen time in the Studio, per folder and per day.
 * Time counts only while the tab is on screen and you have done something in the last few minutes
 * (or a run is going), so a forgotten tab does not pile up hours.
 * Seconds wait in this browser and go to the server about once a minute, so nothing is lost offline.
 */
export type ScreenTimeRow = { projectId: string; day: string; seconds: number };

const TICK_SECONDS = 5;
const SEND_EVERY_TICKS = 12;
const IDLE_MS = 5 * 60_000;
export const SCRATCH = 'scratch';

/** Today's date where the user is, as YYYY-MM-DD. */
export const localDay = (time = Date.now()) => {
  const date = new Date(time);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

/** 0:00 style for short times, 2h 05m for long ones. */
export const formatScreenTime = (seconds: number) => {
  const minutesTotal = Math.floor(seconds / 60);
  if (minutesTotal < 1) return seconds < 1 ? '0m' : '<1m';
  const hours = Math.floor(minutesTotal / 60);
  const minutes = minutesTotal % 60;
  return hours ? `${hours}h ${String(minutes).padStart(2, '0')}m` : `${minutes}m`;
};

type Pending = Record<string, number>; // "projectId|day" -> seconds not sent yet
const pendingKey = (owner: string) => `pyde:screen-time:${owner}`;
const readPending = (owner: string): Pending => { try { return JSON.parse(localStorage.getItem(pendingKey(owner)) ?? '{}') as Pending; } catch { return {}; } };
const writePending = (owner: string, pending: Pending) => {
  try { if (Object.keys(pending).length) localStorage.setItem(pendingKey(owner), JSON.stringify(pending)); else localStorage.removeItem(pendingKey(owner)); } catch { /* storage unavailable */ }
};
const screenTimeKey = (owner: string) => ['screen-time', owner];

export function useScreenTime() {
  const { user } = useAccount();
  return useQuery({
    queryKey: screenTimeKey(user?.id ?? 'guest'),
    queryFn: async () => {
      const response = await fetch(`${apiOrigin}/api/screen-time`, { headers: authHeaders() });
      if (!response.ok) throw new Error('Could not load your screen time.');
      return await response.json() as ScreenTimeRow[];
    },
    staleTime: 60_000,
  });
}

/** Saved rows plus the seconds this browser has not sent yet. */
export function withPending(rows: ScreenTimeRow[], owner: string): ScreenTimeRow[] {
  const merged = new Map(rows.map(row => [`${row.projectId}|${row.day}`, { ...row }]));
  for (const [key, seconds] of Object.entries(readPending(owner))) {
    const [projectId, day] = key.split('|');
    const row = merged.get(key);
    if (row) row.seconds += seconds; else merged.set(key, { projectId, day, seconds });
  }
  return [...merged.values()];
}

/**
 * Counts Studio time for one folder while the component is on screen. Returns a number that goes up
 * every few seconds, so whatever shows the time can redraw.
 */
export function useScreenTimeTracker(projectId: string, busy: boolean): number {
  const { user } = useAccount();
  const owner = user?.id ?? 'guest';
  const qc = useQueryClient();
  const lastActive = useRef(Date.now());
  const busyRef = useRef(busy);
  busyRef.current = busy;
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    const active = () => { lastActive.current = Date.now(); };
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'] as const;
    events.forEach(name => window.addEventListener(name, active, { passive: true }));
    return () => events.forEach(name => window.removeEventListener(name, active));
  }, []);

  useEffect(() => {
    let sending = false;
    const send = async (leaving = false) => {
      const pending = readPending(owner);
      const entries = Object.entries(pending).slice(0, 60).map(([key, seconds]) => {
        const [project, day] = key.split('|');
        return { projectId: project, day, seconds: Math.min(Math.round(seconds), 86_400) };
      }).filter(entry => entry.seconds >= 1);
      if (!entries.length || (sending && !leaving)) return;
      sending = true;
      try {
        const response = await fetch(`${apiOrigin}/api/screen-time`, {
          method: 'POST', keepalive: leaving, headers: { 'Content-Type': 'application/json', ...authHeaders() }, body: JSON.stringify({ entries }),
        });
        if (response.ok) {
          // Take away only what was sent: more may have been counted while the request was out.
          const now = readPending(owner);
          for (const entry of entries) {
            const key = `${entry.projectId}|${entry.day}`;
            const left = (now[key] ?? 0) - entry.seconds;
            if (left > 0.5) now[key] = left; else delete now[key];
          }
          writePending(owner, now);
          qc.setQueryData<ScreenTimeRow[]>(screenTimeKey(owner), old => {
            if (!old) return old;
            const rows = old.map(row => ({ ...row }));
            for (const entry of entries) {
              const row = rows.find(item => item.projectId === entry.projectId && item.day === entry.day);
              if (row) row.seconds += entry.seconds; else rows.push(entry);
            }
            return rows;
          });
        } else if (response.status === 400) {
          writePending(owner, {}); // something in the queue is broken; start clean instead of retrying it forever
        }
      } catch { /* offline: try again next time */ }
      finally { sending = false; }
    };

    let ticks = 0;
    const timer = window.setInterval(() => {
      const onScreen = document.visibilityState === 'visible';
      const awake = Date.now() - lastActive.current < IDLE_MS || busyRef.current;
      if (!onScreen || !awake) return;
      const pending = readPending(owner);
      const key = `${projectId || SCRATCH}|${localDay()}`;
      pending[key] = (pending[key] ?? 0) + TICK_SECONDS;
      writePending(owner, pending);
      setBeat(value => value + 1);
      if (++ticks % SEND_EVERY_TICKS === 0) void send();
    }, TICK_SECONDS * 1000);
    const hidden = () => { if (document.visibilityState === 'hidden') void send(true); };
    const leave = () => void send(true);
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', leave);
    void send();
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', leave);
      void send(true);
    };
  }, [owner, projectId, qc]);

  return beat;
}
