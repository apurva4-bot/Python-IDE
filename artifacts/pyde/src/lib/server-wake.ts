import { useEffect, useState } from 'react';
import { apiOrigin } from '@/lib/api-origin';

// pyDE's API is on Render's free plan: after 15 minutes without visitors it goes to sleep,
// and the next visitor waits about a minute while it starts again. index.html sends the
// first ping before the app has even loaded; this keeps pinging until the server answers,
// so the page can say why it is waiting instead of looking stuck.

type FirstPing = { started: number; ok?: boolean; done: Promise<boolean> };
declare global { interface Window { __pydeWake?: FirstPing } }

const QUIET_MS = 2_500; // an answer within this is an awake server: say nothing
const SLOW_MS = 120_000; // past this, something other than sleep is wrong
const RETRY_MS = 4_000;
const NAP_MS = 14 * 60_000; // a tab hidden this long may come back to a sleeping server

type Wake = { started: number; up: boolean; woken: number };
const first = typeof window === 'undefined' ? undefined : window.__pydeWake;
let state: Wake = { started: first?.started ?? Date.now(), up: first?.ok === true, woken: 0 };
let checking = false;
let watching = false;
const listeners = new Set<(next: Wake) => void>();
const publish = (next: Wake) => { state = next; listeners.forEach(listen => listen(next)); };

const ping = () => fetch(`${apiOrigin}/api/healthz`, { cache: 'no-store' }).then(response => response.ok, () => false);
const pause = (ms: number) => new Promise(done => setTimeout(done, ms));

async function check(earlier?: FirstPing) {
  if (checking) return;
  checking = true;
  publish({ ...state, started: earlier?.started ?? Date.now(), up: false });
  let ok = await (earlier ? earlier.done : ping());
  while (!ok) { await pause(RETRY_MS); ok = await ping(); }
  checking = false;
  publish({ ...state, up: true, woken: state.woken + 1 });
}

function watch() {
  if (watching) return;
  watching = true;
  if (!state.up) void check(first);
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && Date.now() - hiddenAt >= NAP_MS && state.up) void check();
    hiddenAt = 0;
  });
}

/** Whether the API is still waking up, and for how long it has been asked. */
export function useServerWake() {
  const [wake, setWake] = useState(state);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    watch();
    listeners.add(setWake);
    setWake(state);
    return () => { listeners.delete(setWake); };
  }, []);
  useEffect(() => {
    if (wake.up) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [wake.up, wake.started]);
  const waited = Math.max(now - wake.started, 0);
  return {
    waking: !wake.up && waited >= QUIET_MS,
    slow: !wake.up && waited >= SLOW_MS,
    seconds: Math.round(waited / 1000),
    woken: wake.woken,
  };
}
