import { Fragment, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowDown, ArrowUp, Eraser, Keyboard, Lightbulb, LoaderCircle, Play, Plus, Square, Timer, Trash2, TriangleAlert, X } from 'lucide-react';
import { PythonEditor } from '@/components/python-editor';
import { VisualOutput } from '@/components/visual-output';
import { namesIn, type Cell } from '@/lib/cells';
import { answerInBrowser, STOPPED, type RunResult } from '@/lib/python-runner';

/** What a cell last did. `count` is its place in the running order, and null once Python has forgotten it. */
export type CellRun = { state: 'waiting' | 'running' | 'done'; count: number | null; status: string; result: RunResult | null; startedAt?: number; endedAt?: number };
export type CellFocus = { id: string; at: 'start' | 'end' } | null;

type Props = {
  cells: Cell[]; runs: Record<string, CellRun>; activeId: string; focus: CellFocus;
  onActive: (id: string) => void; onFocus: (focus: CellFocus) => void; onChange: (id: string, code: string) => void;
  onRun: (id: string) => void; onStop: () => void; onAdd: (index: number) => void; onMove: (index: number, by: -1 | 1) => void;
  onDelete: (id: string) => void; onClear: (id: string) => void;
};

const took = (ms: number) => ms < 1000 ? `${Math.round(ms)} ms` : ms < 60_000 ? `${(ms / 1000).toFixed(1)} s` : `${Math.floor(ms / 60_000)} min ${Math.round(ms % 60_000 / 1000)} s`;

export function CellNotebook({ cells, runs, activeId, focus, onActive, onFocus, onChange, onRun, onStop, onAdd, onMove, onDelete, onClear }: Props) {
  return <div data-testid="cell-notebook" className="cell-list scrollbar-thin min-h-0 flex-1 overflow-y-auto">
    {cells.map((cell, index) => {
      const run = runs[cell.id];
      const name = `cell ${index + 1}`;
      const go = (to: number) => { const next = cells[to]; if (next) onFocus({ id: next.id, at: to < index ? 'end' : 'start' }); return !!next; };
      return <Fragment key={cell.id}>
        {index > 0 && <div className="cell-gap"><button type="button" aria-label={`Add a cell above ${name}`} onClick={() => onAdd(index)}><Plus size={12} /> Code</button></div>}
        <section aria-label={`Code ${name}`} data-testid={`cell-${index + 1}`} data-active={cell.id === activeId} className="cell" onFocus={() => onActive(cell.id)}>
          <div className="cell-side">
            {run?.state === 'running'
              ? <button type="button" aria-label={`Stop ${name}`} title="Stop" onClick={onStop} className="cell-run"><LoaderCircle size={28} className="absolute animate-spin opacity-60" /><Square size={10} fill="currentColor" /></button>
              : <button type="button" aria-label={`Run ${name}`} title="Run this cell (Ctrl+Enter)" onClick={() => onRun(cell.id)} className="cell-run"><Play size={13} fill="currentColor" /></button>}
            <span data-testid={`cell-count-${index + 1}`} title={run?.state === 'waiting' ? 'Waiting for its turn' : 'Running order'} className="code-text cell-count">[{run?.state === 'waiting' || run?.state === 'running' ? '*' : run?.count ?? ' '}]</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="cell-box">
              {cell.title.trim() && <div className="cell-title">{cell.title.trim()}</div>}
              <PythonEditor value={cell.code} onChange={code => onChange(cell.id, code)} placeholder={`Code in ${name}`} focus={focus?.id === cell.id ? focus : null} cell={{
                run: () => onRun(cell.id),
                runAndNext: () => { onRun(cell.id); if (!go(index + 1)) onAdd(index + 1); },
                runAndInsert: () => { onRun(cell.id); onAdd(index + 1); },
                names: () => namesIn(cells.filter(other => other !== cell)),
                leave: direction => go(index + direction),
              }} />
              <div className="cell-tools">
                <button type="button" aria-label={`Move ${name} up`} title="Move up" disabled={!index} onClick={() => onMove(index, -1)}><ArrowUp size={13} /></button>
                <button type="button" aria-label={`Move ${name} down`} title="Move down" disabled={index === cells.length - 1} onClick={() => onMove(index, 1)}><ArrowDown size={13} /></button>
                {run?.result && run.state === 'done' && <button type="button" aria-label={`Clear output of ${name}`} title="Clear output" onClick={() => onClear(cell.id)}><Eraser size={13} /></button>}
                <button type="button" aria-label={`Delete ${name}`} title="Delete cell" onClick={() => onDelete(cell.id)}><Trash2 size={13} /></button>
              </div>
            </div>
            {run && run.state !== 'waiting' && <CellOutput run={run} name={name} onClear={() => onClear(cell.id)} />}
          </div>
        </section>
      </Fragment>;
    })}
    <div className="cell-end"><button type="button" data-testid="button-add-cell" onClick={() => onAdd(cells.length)} className="button-soft flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[hsl(var(--primary))]"><Plus size={14} /><span className="text-xs font-bold">Code</span></button><span>Ctrl+Enter runs the cell · Shift+Enter runs it and moves on · Ctrl+Shift+Enter runs all</span></div>
  </div>;
}

function CellOutput({ run, name, onClear }: { run: CellRun; name: string; onClear: () => void }) {
  const { result, state, status } = run;
  const running = state === 'running';
  const asking = running && !!result?.asking;
  const failed = !running && !!result && result.exitCode !== 0;
  const quiet = !!result && !result.stdout && !result.stderr && !result.images.length && !result.pages.length && !result.files.length;
  // After a run: the loop warning stays once it was stopped, and a function nobody called is pointed out when the cell printed nothing.
  const after = running || !result ? undefined : result.exitCode === STOPPED ? result.notes?.endless : result.exitCode === 0 && quiet ? result.notes?.uncalled : undefined;
  return <div data-testid="cell-output" data-failed={failed} aria-live="polite" className="cell-output">
    {result && (result.stdout || result.stderr || asking) && <pre className="code-text scrollbar-thin">{result.stdout}{result.stderr && <span className="text-[hsl(var(--destructive))]">{result.stdout && !result.stdout.endsWith('\n') ? '\n' : ''}{result.stderr}</span>}{asking && <InputLine name={name} />}</pre>}
    {result && <VisualOutput result={result} />}
    {running && !asking && <StillRunning endless={result?.notes?.endless} outputSize={(result?.stdout.length ?? 0) + (result?.stderr.length ?? 0)} />}
    {after && <CellTip kind={result?.exitCode === STOPPED ? 'endless' : 'uncalled'} text={after} />}
    <p className="cell-status">{asking ? <><Keyboard size={11} /> {status}<span className="cell-stdin-hint">Enter sends it · Ctrl+D ends the input</span></>
      : running ? <><LoaderCircle size={11} className="animate-spin" /> {status}{run.startedAt && <RunTimer since={run.startedAt} />}</>
      : result && <>{result.exitCode === 0 ? 'Done' : result.exitCode === STOPPED ? 'Stopped' : 'Error'}<span data-testid="cell-time" className="cell-timer" title={run.startedAt && run.endedAt ? `Python ran for ${took(result.durationMs)}; ${took(run.endedAt - run.startedAt)} in all, with loading` : 'How long Python ran'}><Timer size={11} />{took(result.durationMs)}</span>
        <button type="button" data-testid="button-clear-output" aria-label={`Clear output of ${name}`} title="Clear this output" onClick={onClear} className="cell-clear"><X size={11} strokeWidth={2.5} /> Clear</button></>}</p>
  </div>;
}

/** A tip about the code under its output: a loop that never stops, a function nobody called, or a long quiet run. */
function CellTip({ kind, text }: { kind: 'endless' | 'uncalled' | 'slow'; text: string }) {
  const Icon = kind === 'uncalled' ? Lightbulb : TriangleAlert;
  return <div data-testid="cell-tip" data-kind={kind} role="note" className="cell-tip"><Icon size={13} /><span>{text}</span></div>;
}

/** While a cell keeps running: the warning about a while loop that can never stop shows after a moment; without one,
 *  a gentle note shows after 10 s with no new output. The clock starts again after each typed answer. */
function StillRunning({ endless, outputSize }: { endless?: string; outputSize: number }) {
  const [since] = useState(Date.now());
  const [quietSince, setQuietSince] = useState(since);
  const [now, setNow] = useState(since);
  useEffect(() => setQuietSince(Date.now()), [outputSize]);
  useEffect(() => { const tick = window.setInterval(() => setNow(Date.now()), 500); return () => window.clearInterval(tick); }, []);
  if (endless) return now - since >= 1500 ? <CellTip kind="endless" text={endless} /> : null;
  return now - quietSince >= 10_000 ? <CellTip kind="slow" text="Still running, with no new output for a while. If your code is stuck in a loop that never ends, press Stop." /> : null;
}

/** Where the visitor types an answer when the code waits at input(), right after the prompt, like a terminal. */
function InputLine({ name }: { name: string }) {
  const [value, setValue] = useState('');
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => { box.current?.focus({ preventScroll: true }); box.current?.scrollIntoView({ block: 'nearest' }); }, []);
  return <input ref={box} data-testid="cell-stdin" aria-label={`Input for ${name}. Enter sends it, Ctrl+D ends the input.`} value={value} spellCheck={false} autoComplete="off" autoCapitalize="off" enterKeyHint="send"
    onChange={event => setValue(event.target.value)}
    onKeyDown={event => {
      if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); event.stopPropagation(); answerInBrowser(value); }
      else if (event.ctrlKey && event.key.toLowerCase() === 'd') { event.preventDefault(); event.stopPropagation(); answerInBrowser(null); }
    }}
    className="cell-stdin code-text" />;
}

/** A small clock that counts up while a cell runs. */
function RunTimer({ since }: { since: number }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const tick = window.setInterval(() => setNow(Date.now()), 100); return () => window.clearInterval(tick); }, []);
  const seconds = Math.max(0, now - since) / 1000;
  return <span data-testid="cell-timer" className="cell-timer" aria-label={`Running for ${Math.floor(seconds)} seconds`}><Timer size={11} />{seconds < 60 ? `${seconds.toFixed(1)} s` : `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`}</span>;
}

/** Cells of every file opened in this tab, so outputs are still there after switching files or pages. */
export const openCells = new Map<string, Cell[]>();
type Runs = Record<string, CellRun>;
let runsInTab: Runs = {};
const watching = new Set<() => void>();
const watch = (update: () => void) => { watching.add(update); return () => { watching.delete(update); }; };
export const currentRuns = () => runsInTab;
export const changeRuns = (next: (runs: Runs) => Runs) => { runsInTab = next(runsInTab); watching.forEach(update => update()); };
export const useCellRuns = () => useSyncExternalStore(watch, currentRuns);
