import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'wouter';
import {
  ArrowDownWideNarrow, ArrowLeft, ArrowRight, Brackets, Calculator, CaseSensitive, Check, CircleCheckBig, CircleDashed, CircleDotDashed, Clock, CodeXml, Eye, EyeOff, Flag,
  Grid3x3, Layers, Lightbulb, LoaderCircle, Network, Play, Repeat, RotateCcw, Search, Send, SlidersHorizontal, Swords, Target, Timer, X,
} from 'lucide-react';
import { PythonEditor } from '@/components/python-editor';
import { useAccount } from '@/lib/account';
import { judge, type JudgeResult } from '@/lib/judge';
import {
  formatDuration, MOCK_MINUTES, mockSize, newMockId, readDraft, readMock, readTime, useAttempts, useSaveAttempt,
  writeDraft, writeMock, writeTime, type Attempt, type Mock,
} from '@/lib/practice';
import { problems, problemTopics, type Difficulty, type Problem } from '@/lib/practice-problems';
import { warmPython } from '@/lib/python-runner';

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  Easy: 'lvl-easy bg-[hsl(var(--lvl)/.14)] text-[hsl(var(--lvl))]',
  Medium: 'lvl-medium bg-[hsl(var(--lvl)/.14)] text-[hsl(var(--lvl))]',
  Hard: 'lvl-hard bg-[hsl(var(--lvl)/.14)] text-[hsl(var(--lvl))]',
};
const Tag = ({ children, className = '' }: { children: React.ReactNode; className?: string }) =>
  <span style={{ fontSize: 10 }} className={`rounded-md px-1.5 py-0.5 font-bold uppercase tracking-wide ${className}`}>{children}</span>;

type Status = 'solved' | 'tried' | 'new';
function statusOf(attempts: Attempt[] | undefined) {
  const map = new Map<string, Status>();
  for (const attempt of attempts ?? []) {
    if (attempt.passed === attempt.total) map.set(attempt.problemId, 'solved');
    else if (!map.has(attempt.problemId)) map.set(attempt.problemId, 'tried');
  }
  return map;
}

const useOwner = () => useAccount().user?.id ?? 'guest';

const LEVEL_CLASS: Record<Difficulty, string> = { Easy: 'lvl-easy', Medium: 'lvl-medium', Hard: 'lvl-hard' };
/** One, two or three dots: how hard a problem is, at a glance. */
const Meter = ({ level }: { level: Difficulty }) => {
  const filled = level === 'Easy' ? 1 : level === 'Medium' ? 2 : 3;
  return <span className={`meter ${LEVEL_CLASS[level]}`} aria-hidden="true">{[1, 2, 3].map(dot => <i key={dot} className={dot <= filled ? 'on' : ''} />)}</span>;
};
const STATUS_TABS = [
  { id: 'all', label: 'All', icon: Layers },
  { id: 'new', label: 'Not tried', icon: CircleDashed },
  { id: 'tried', label: 'Tried', icon: CircleDotDashed },
  { id: 'solved', label: 'Solved', icon: CircleCheckBig },
] as const;
/** Problems in the order the list shows them, grouped by topic. Their numbers and the Next button follow this order. */
const ordered = problemTopics.flatMap(name => problems.filter(problem => problem.topic === name));
const numberOf = new Map(ordered.map((problem, at) => [problem.id, at + 1]));

const TOPIC_ICONS: Record<string, typeof Target> = {
  Math: Calculator, Strings: CaseSensitive, Arrays: Brackets, 'Searching & Sorting': ArrowDownWideNarrow,
  Recursion: Repeat, Matrices: Grid3x3, 'Dynamic Programming': Layers, Graphs: Network, 'Python basics': CodeXml,
};

/** The running mock test, kept in this browser so a refresh does not lose it. */
const mockListeners = new Set<() => void>();
function useMock() {
  const owner = useOwner();
  const [mock, setMockState] = useState<Mock | null>(() => readMock(owner));
  useEffect(() => {
    const reload = () => setMockState(readMock(owner));
    reload();
    mockListeners.add(reload);
    return () => { mockListeners.delete(reload); };
  }, [owner]);
  const setMock = useCallback((next: Mock | null) => { writeMock(owner, next); mockListeners.forEach(reload => reload()); }, [owner]);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!mock || mock.finishedAt) return;
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, [mock]);
  useEffect(() => { if (mock && !mock.finishedAt && now >= mock.endsAt) setMock({ ...mock, finishedAt: mock.endsAt }); }, [mock, now, setMock]);
  const running = Boolean(mock && !mock.finishedAt);
  return { mock, setMock, running, left: mock ? mock.endsAt - now : 0 };
}

export function PracticePage() {
  const params = useParams<{ id?: string }>();
  const problem = problems.find(item => item.id === params.id);
  useEffect(() => { warmPython([]); }, []); // Python is ready by the time the first answer is checked
  return problem ? <ProblemView key={problem.id} problem={problem} /> : <ProblemList />;
}

function MockBanner() {
  const { mock, setMock, running, left } = useMock();
  const attemptsQ = useAttempts();
  if (!mock) return null;
  const inMock = (attemptsQ.data ?? []).filter(attempt => attempt.mockId === mock.id);
  const best = (id: string) => inMock.filter(attempt => attempt.problemId === id).reduce<Attempt | null>((top, attempt) => !top || attempt.passed / attempt.total > top.passed / top.total ? attempt : top, null);
  const solved = mock.problemIds.filter(id => { const top = best(id); return top && top.passed === top.total; }).length;
  return <div data-testid="mock-banner" className="surface mb-5 rounded-2xl border border-[hsl(var(--primary))]/35 p-4 fade-up">
    <div className="mb-3 flex flex-wrap items-center gap-3">
      <Swords size={17} className="text-[hsl(var(--primary))]" />
      <h2 className="text-sm font-bold">{running ? 'Mock test running' : 'Mock test finished'}</h2>
      {running
        ? <span data-testid="mock-time-left" className={`code-text rounded-lg px-2 py-1 text-xs font-bold ${left < 5 * 60_000 ? 'bg-[hsl(var(--destructive))]/15 text-[hsl(var(--destructive))]' : 'bg-[hsl(var(--primary))]/12 text-[hsl(var(--primary))]'}`}><Timer size={12} className="mr-1 inline" />{formatDuration(left)} left</span>
        : <span data-testid="mock-score" className="rounded-lg bg-[hsl(var(--primary))]/12 px-2 py-1 text-xs font-bold text-[hsl(var(--primary))]">Solved {solved} of {mock.problemIds.length} in {formatDuration((mock.finishedAt ?? Date.now()) - mock.startedAt)}</span>}
      <span className="flex-1" />
      {running
        ? <button data-testid="button-finish-mock" onClick={() => setMock({ ...mock, finishedAt: Date.now() })} className="button-soft flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"><Flag size={13} /> Finish now</button>
        : <button onClick={() => setMock(null)} className="button-soft flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs"><X size={13} /> Close</button>}
    </div>
    <div className="grid gap-2 sm:grid-cols-3">
      {mock.problemIds.map((id, index) => {
        const item = problems.find(problem => problem.id === id);
        const top = best(id);
        if (!item) return null;
        return <Link key={id} href={`/practice/${id}`} className="button-soft flex items-center gap-2 rounded-xl px-3 py-2 text-xs">
          <span className="code-text font-bold text-[hsl(var(--muted-foreground))]">Q{index + 1}</span>
          <span className="min-w-0 flex-1 truncate font-bold">{item.title}</span>
          {top ? <span className={`code-text text-[11px] font-bold ${top.passed === top.total ? 'text-[hsl(var(--accent))]' : 'text-[hsl(var(--destructive))]'}`}>{top.passed}/{top.total}</span> : <span className="text-[11px] text-[hsl(var(--muted-foreground))]">not tried</span>}
        </Link>;
      })}
    </div>
    {!running && <p className="mt-3 text-[11px] text-[hsl(var(--muted-foreground))]">Your score is saved. See how it compares with earlier tests on the Progress page.</p>}
  </div>;
}

function ProblemList() {
  const attemptsQ = useAttempts();
  const status = useMemo(() => statusOf(attemptsQ.data), [attemptsQ.data]);
  const { running, setMock } = useMock();
  const [, navigate] = useLocation();
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('all');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [show, setShow] = useState<Status | 'all'>('all');
  const found = problems.filter(problem => (topic === 'all' || problem.topic === topic)
    && (difficulty === 'all' || problem.difficulty === difficulty)
    && (show === 'all' || (status.get(problem.id) ?? 'new') === show)
    && (!search.trim() || `${problem.title} ${problem.statement}`.toLowerCase().includes(search.trim().toLowerCase())));
  const solvedCount = problems.filter(problem => status.get(problem.id) === 'solved').length;
  // Counts for the status tabs follow the other filters, so each tab says how many it would show.
  const beforeStatus = problems.filter(problem => (topic === 'all' || problem.topic === topic)
    && (difficulty === 'all' || problem.difficulty === difficulty)
    && (!search.trim() || `${problem.title} ${problem.statement}`.toLowerCase().includes(search.trim().toLowerCase())));
  const counts: Record<Status | 'all', number> = { all: beforeStatus.length, new: 0, tried: 0, solved: 0 };
  for (const problem of beforeStatus) counts[status.get(problem.id) ?? 'new']++;
  const groups = problemTopics.map(name => [name, found.filter(problem => problem.topic === name)] as const).filter(([, list]) => list.length);

  const startMock = () => {
    // One easy, one medium, and one medium or hard, preferring ones not solved yet.
    const pick = (levels: Difficulty[], taken: string[]) => {
      const pool = problems.filter(problem => levels.includes(problem.difficulty) && !taken.includes(problem.id));
      const fresh = pool.filter(problem => status.get(problem.id) !== 'solved');
      const from = fresh.length ? fresh : pool;
      return from[Math.floor(Math.random() * from.length)].id;
    };
    const first = pick(['Easy'], []);
    const second = pick(['Medium'], [first]);
    const third = pick(['Medium', 'Hard'], [first, second]);
    const startedAt = Date.now();
    setMock({ id: newMockId(3), problemIds: [first, second, third], startedAt, endsAt: startedAt + MOCK_MINUTES * 60_000 });
    navigate(`/practice/${first}`);
  };

  return <div className="mx-auto max-w-6xl p-4 md:p-8">
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 fade-up">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]"><Target size={14} className="text-[hsl(var(--primary))]" /> placement practice with hidden tests</div>
        <h1 className="studio-title text-4xl font-bold">Practice<span className="text-[hsl(var(--primary))]">.</span></h1>
        <p className="mt-2 max-w-2xl text-sm text-[hsl(var(--muted-foreground))]">Write a function, check it on the examples, then submit it against hidden tests, like the coding round of a placement test. {problems.length} problems. You have solved <b data-testid="text-solved-count" className="text-[hsl(var(--primary))]">{solvedCount}</b>.</p>
      </div>
      <button data-testid="button-start-mock" disabled={running} onClick={startMock} title={running ? 'A mock test is already running' : undefined} className="button-primary flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-50"><Swords size={16} /> Mock test · 3 questions · {MOCK_MINUTES} min</button>
    </div>
    <MockBanner />
    <div className="mb-4 flex flex-wrap gap-2">
      <div className="relative min-w-[220px] flex-1">
        <Search size={15} className="absolute left-3.5 top-2.5 text-[hsl(var(--muted-foreground))]" />
        <input data-testid="input-search-practice" value={search} onChange={event => setSearch(event.target.value)} placeholder="Find a problem…" className="practice-search button-soft w-full py-2 pl-10 pr-3 text-xs outline-none" />
      </div>
      <select aria-label="Topic" value={topic} onChange={event => setTopic(event.target.value)} style={{ fontSize: 12 }} className="practice-search button-soft px-4 py-2 text-[hsl(var(--foreground))] outline-none">
        <option value="all" className="bg-[color:var(--pd-bg-3a241b,#3a241b)]">All topics</option>
        {problemTopics.map(name => <option key={name} value={name} className="bg-[color:var(--pd-bg-3a241b,#3a241b)]">{name}</option>)}
      </select>
    </div>
    <div className="mb-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div role="group" aria-label="Level" className="lvl-switch">
        {(['all', 'Easy', 'Medium', 'Hard'] as const).map(level => <button key={level} type="button" data-testid={`button-difficulty-${level}`} aria-pressed={difficulty === level} onClick={() => setDifficulty(level)} className={`lvl-option ${level === 'all' ? 'lvl-any' : LEVEL_CLASS[level]}`}>
          {level === 'all' ? <><SlidersHorizontal size={13} /><span>Any<span className="lvl-word"> level</span></span></> : <><Meter level={level} />{level}</>}
        </button>)}
      </div>
      <div role="tablist" aria-label="Show" className="status-tabs">
        {STATUS_TABS.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" data-testid={`tab-status-${id}`} aria-selected={show === id} onClick={() => setShow(id)} className="status-tab">
          <Icon size={14} />{label}<span className="count">{counts[id]}</span>
        </button>)}
      </div>
    </div>
    {attemptsQ.isError && <p role="alert" className="mb-3 text-xs text-[hsl(var(--destructive))]">Could not load what you solved before. Practice still works.</p>}
    {groups.map(([name, list]) => {
      const TopicIcon = TOPIC_ICONS[name] ?? Target;
      const inTopic = problems.filter(problem => problem.topic === name);
      const done = inTopic.filter(problem => status.get(problem.id) === 'solved').length;
      return <section key={name} aria-label={name}>
        <div className="topic-head">
          <span className="topic-icon"><TopicIcon size={15} /></span>
          <h2 className="studio-title text-lg font-bold">{name}</h2>
          <span className="text-[11px] text-[hsl(var(--muted-foreground))]" style={{ fontVariantNumeric: 'tabular-nums' }}>{done} / {inTopic.length} solved</span>
          <span className="topic-bar" aria-hidden="true"><span style={{ width: `${done / inTopic.length * 100}%` }} /></span>
        </div>
        <div className="grid gap-2.5 md:grid-cols-2">
          {list.map(problem => {
            const state = status.get(problem.id) ?? 'new';
            const StateIcon = state === 'solved' ? CircleCheckBig : state === 'tried' ? CircleDotDashed : CircleDashed;
            return <Link key={problem.id} href={`/practice/${problem.id}`} data-testid="practice-problem" className={`surface prob-card ${LEVEL_CLASS[problem.difficulty]}`}>
              <span className="prob-num code-text">{String(numberOf.get(problem.id)).padStart(2, '0')}</span>
              <span className="prob-state" data-state={state} title={state === 'solved' ? 'Solved' : state === 'tried' ? 'Tried, not solved yet' : 'Not tried yet'}><StateIcon size={17} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-bold">{problem.title}</span>
                <span className="block truncate text-[11px] text-[hsl(var(--muted-foreground))]">{problem.examples.length + problem.hidden.length} tests · {problem.limitMs / 1000} s limit{state === 'tried' ? ' · not solved yet' : ''}</span>
              </span>
              <span className="prob-level"><Meter level={problem.difficulty} />{problem.difficulty}</span>
              <ArrowRight size={15} className="prob-go" />
            </Link>;
          })}
        </div>
      </section>;
    })}
    {!found.length && <div className="surface rounded-2xl p-12 text-center"><h2 className="studio-title text-xl font-bold">No problem matches.</h2><p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Clear the search or pick another filter.</p></div>}
  </div>;
}

/** Time on this problem, counted only while the page is open and visible. */
function useProblemClock(owner: string, problemId: string) {
  const [spent, setSpent] = useState(() => readTime(owner, problemId));
  const spentRef = useRef(spent);
  useEffect(() => {
    let last = Date.now();
    const tick = window.setInterval(() => {
      const now = Date.now();
      if (document.visibilityState === 'visible') { spentRef.current += now - last; setSpent(spentRef.current); }
      last = now;
    }, 1000);
    const save = () => writeTime(owner, problemId, spentRef.current);
    const autosave = window.setInterval(save, 5000);
    return () => { window.clearInterval(tick); window.clearInterval(autosave); save(); };
  }, [owner, problemId]);
  return { spent, now: () => spentRef.current };
}

function ProblemView({ problem }: { problem: Problem }) {
  const owner = useOwner();
  const { mock, running: mockRunning, left } = useMock();
  const inMock = Boolean(mockRunning && mock?.problemIds.includes(problem.id));
  const attemptsQ = useAttempts();
  const saveAttempt = useSaveAttempt();
  const mine = (attemptsQ.data ?? []).filter(attempt => attempt.problemId === problem.id);
  const solvedBefore = mine.some(attempt => attempt.passed === attempt.total);
  const [code, setCode] = useState(() => readDraft(owner, problem.id) ?? problem.starter);
  const [busy, setBusy] = useState<'run' | 'submit' | null>(null);
  const [result, setResult] = useState<(JudgeResult & { mode: 'run' | 'submit' }) | null>(null);
  const [hint, setHint] = useState(false);
  const [saveNote, setSaveNote] = useState('');
  const clock = useProblemClock(owner, problem.id);

  useEffect(() => {
    const save = window.setTimeout(() => writeDraft(owner, problem.id, code === problem.starter ? null : code), 400);
    return () => window.clearTimeout(save);
  }, [owner, problem, code]);

  const check = async (mode: 'run' | 'submit') => {
    if (busy) return;
    setBusy(mode); setSaveNote('');
    const outcome = await judge(problem, code, mode);
    setResult({ ...outcome, mode });
    setBusy(null);
    if (mode !== 'submit') return;
    const total = problem.examples.length + problem.hidden.length;
    const saved = await saveAttempt({
      problemId: problem.id, topic: problem.topic, difficulty: problem.difficulty,
      passed: outcome.verdict === 'Accepted' ? total : Math.min(outcome.passed, total - 1), total,
      timeSpentMs: Math.round(clock.now()), mockId: inMock && mock ? mock.id : null, code: code.slice(0, 20_000),
    });
    if (!saved) setSaveNote('This result could not be saved to your progress. Check your connection.');
  };
  const keys = (event: React.KeyboardEvent) => {
    if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) return;
    event.preventDefault(); event.stopPropagation();
    void check(event.shiftKey ? 'submit' : 'run');
  };

  const next = ordered[ordered.indexOf(problem) + 1];
  return <div className="mx-auto max-w-7xl p-4 md:p-6">
    <div className="mb-4 flex flex-wrap items-center gap-3 fade-up">
      <Link href="/practice" className="button-soft flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs"><ArrowLeft size={13} /> All problems</Link>
      {inMock && <span className="flex items-center gap-1.5 rounded-lg bg-[hsl(var(--primary))]/12 px-2.5 py-1.5 text-xs font-bold text-[hsl(var(--primary))]"><Swords size={13} /> Mock test · <span data-testid="mock-time-left" className="code-text">{formatDuration(left)}</span> left</span>}
      <span className="flex-1" />
      <span data-testid="text-time-spent" title="Time you have spent on this problem" className="code-text flex items-center gap-1.5 text-xs text-[hsl(var(--muted-foreground))]"><Clock size={13} /> {formatDuration(clock.spent)}</span>
      {solvedBefore && <span className="flex items-center gap-1 text-xs font-bold text-[hsl(var(--accent))]"><Check size={13} /> solved before</span>}
    </div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section className="surface min-w-0 rounded-2xl p-5 fade-up">
        <div className="mb-2 flex flex-wrap items-center gap-2"><Tag className={`inline-flex items-center gap-1.5 ${DIFFICULTY_STYLE[problem.difficulty]}`}><Meter level={problem.difficulty} />{problem.difficulty}</Tag><Tag className="bg-[color:var(--pd-overlay,#fff)]/[.06] text-[hsl(var(--muted-foreground))]">{problem.topic}</Tag></div>
        <h1 className="studio-title mb-3 text-2xl font-bold">{problem.title}</h1>
        <p className="text-[14px] leading-relaxed">{problem.statement}</p>
        <p className="mt-3 text-[12px] text-[hsl(var(--muted-foreground))]">Write the function <code className="code-text rounded bg-[hsl(var(--primary))]/10 px-1 text-[hsl(var(--primary))]">{problem.fn}</code> and <b>return</b> the answer. Printing it is not enough.</p>
        <h2 className="mb-2 mt-5 text-xs font-bold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">Examples</h2>
        {problem.examples.map((example, i) => <div key={i} className="mb-2 rounded-xl bg-[color:var(--pd-bg-17101e,#17101e)] p-3 text-[12.5px] text-[color:var(--pd-text-d7d0c5,#d7d0c5)]">
          <div className="code-text"><span className="opacity-60">call </span>{problem.fn}({example.args.map(pythonText).join(', ')})</div>
          <div className="code-text"><span className="opacity-60">gives </span>{pythonText(example.expected)}</div>
          {example.explain && <div className="mt-1 text-[11.5px] opacity-70">{example.explain}</div>}
        </div>)}
        <p className="mt-3 text-[11.5px] text-[hsl(var(--muted-foreground))]">Submit also runs {problem.hidden.length} hidden tests with edge cases{problem.hidden.some(test => test.make) ? ' and big inputs' : ''}. All tests together get {problem.limitMs / 1000} seconds.</p>
        {problem.hint && !inMock && <div className="mt-4">
          <button onClick={() => setHint(!hint)} className="flex items-center gap-1.5 text-xs font-bold text-[hsl(var(--primary))]"><Lightbulb size={13} /> {hint ? 'Hide the hint' : 'Show a hint'}{hint ? <EyeOff size={12} /> : <Eye size={12} />}</button>
          {hint && <p className="mt-2 rounded-xl border border-[hsl(var(--primary))]/25 p-3 text-[12.5px] leading-relaxed">{problem.hint}</p>}
        </div>}
        {inMock && <p className="mt-4 text-[11.5px] text-[hsl(var(--muted-foreground))]">Hints are off during a mock test.</p>}
      </section>
      <section className="flex min-w-0 flex-col gap-3 fade-up">
        <div className="surface overflow-hidden rounded-2xl" onKeyDownCapture={keys}>
          <div className="flex items-center gap-2 border-b border-[hsl(var(--border))] px-3 py-2 text-xs">
            <span className="code-text font-bold">solution.py</span><span className="flex-1" />
            <button onClick={() => { if (window.confirm('Start again from the empty function? Your code here will be replaced.')) setCode(problem.starter); }} className="flex items-center gap-1 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]"><RotateCcw size={12} /> Reset</button>
          </div>
          <div className="h-[340px] lg:h-[380px]"><PythonEditor value={code} onChange={setCode} placeholder="Your solution" /></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button data-testid="button-run-examples" disabled={Boolean(busy)} onClick={() => void check('run')} className="button-soft flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold disabled:opacity-60">{busy === 'run' ? <LoaderCircle size={15} className="animate-spin" /> : <Play size={15} />} Run examples</button>
          <button data-testid="button-submit" disabled={Boolean(busy)} onClick={() => void check('submit')} className="button-primary flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold disabled:opacity-60">{busy === 'submit' ? <LoaderCircle size={15} className="animate-spin" /> : <Send size={15} />} Submit</button>
          <span className="text-[11px] text-[hsl(var(--muted-foreground))]">Ctrl+Enter runs examples · Ctrl+Shift+Enter submits</span>
        </div>
        {busy && <p className="text-xs text-[hsl(var(--muted-foreground))]">Checking… the very first check also starts Python, which takes a few seconds.</p>}
        {result && !busy && <Results result={result} problem={problem} />}
        {saveNote && <p role="alert" className="text-xs text-[hsl(var(--destructive))]">{saveNote}</p>}
        {result?.verdict === 'Accepted' && result.mode === 'submit' && !busy && <div className="flex flex-wrap gap-2">
          {inMock && mock ? (() => { const nextInMock = mock.problemIds.find(id => id !== problem.id && !statusOf(attemptsQ.data?.filter(attempt => attempt.mockId === mock.id)).has(id)); return nextInMock ? <Link href={`/practice/${nextInMock}`} className="button-soft rounded-xl px-3 py-2 text-xs font-bold">Next mock question →</Link> : null; })()
            : next && <Link href={`/practice/${next.id}`} className="button-soft rounded-xl px-3 py-2 text-xs font-bold">Next problem: {next.title} →</Link>}
          <Link href="/progress" className="button-soft rounded-xl px-3 py-2 text-xs">See your progress</Link>
        </div>}
        {mine.length > 0 && <details className="surface rounded-2xl p-3 text-xs">
          <summary className="cursor-pointer font-bold">Your submits here ({mine.length})</summary>
          <div className="mt-2 space-y-1">{mine.slice(0, 10).map(attempt => <div key={attempt.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5">
            <span className={`code-text font-bold ${attempt.passed === attempt.total ? 'text-[hsl(var(--accent))]' : 'text-[hsl(var(--destructive))]'}`}>{attempt.passed}/{attempt.total}</span>
            <span className="text-[hsl(var(--muted-foreground))]">{new Date(attempt.createdAt).toLocaleString()}</span>
            <span className="flex-1" />
            {attempt.mockId && <Tag className="bg-[hsl(var(--primary))]/12 text-[hsl(var(--primary))]">mock</Tag>}
            <button onClick={() => setCode(attempt.code)} className="text-[hsl(var(--primary))]">Load this code</button>
          </div>)}</div>
        </details>}
      </section>
    </div>
  </div>;
}

/** Shows a value the way Python prints it, so the examples look like Python. */
function pythonText(value: unknown): string {
  if (value === true) return 'True';
  if (value === false) return 'False';
  if (value === null) return 'None';
  if (typeof value === 'string') return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  if (Array.isArray(value)) return `[${value.map(pythonText).join(', ')}]`;
  return String(value);
}

function Results({ result, problem }: { result: JudgeResult & { mode: 'run' | 'submit' }; problem: Problem }) {
  const good = result.verdict === 'Accepted';
  const shown = result.results.filter(row => !row.hidden);
  return <div data-testid="judge-result" className={`surface rounded-2xl border p-4 ${good ? 'border-[hsl(var(--accent))]/40' : 'border-[hsl(var(--destructive))]/40'}`}>
    <div className="mb-1 flex flex-wrap items-center gap-2">
      <h2 data-testid="text-verdict" className={`text-lg font-bold ${good ? 'text-[hsl(var(--accent))]' : 'text-[hsl(var(--destructive))]'}`}>{good && result.mode === 'run' ? 'Examples pass' : result.verdict}</h2>
      {result.results.length > 0 && <span className="code-text text-xs text-[hsl(var(--muted-foreground))]">{result.passed}/{result.total} tests · {result.ms} ms</span>}
    </div>
    <p className="whitespace-pre-wrap text-[12.5px] leading-relaxed">{result.message}</p>
    {result.results.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">
      {result.results.map((row, i) => <span key={i} title={row.error ?? `${row.ms} ms`} className={`code-text flex items-center gap-1 rounded-md px-1.5 py-1 text-[10.5px] font-bold ${row.ok ? 'bg-[hsl(var(--accent))]/12 text-[hsl(var(--accent))]' : 'bg-[hsl(var(--destructive))]/12 text-[hsl(var(--destructive))]'}`}>
        {row.ok ? <Check size={11} /> : <X size={11} />}{row.hidden ? `#${i + 1 - problem.examples.length}` : `Ex ${i + 1}`}
      </span>)}
      {result.results.length < result.total && Array.from({ length: result.total - result.results.length }, (_, i) => <span key={`skip-${i}`} className="code-text rounded-md px-1.5 py-1 text-[10.5px] text-[hsl(var(--muted-foreground))] opacity-60">—</span>)}
    </div>}
    {shown.filter(row => !row.ok || result.mode === 'run').map((row, i) => <div key={i} className="mt-3 rounded-xl bg-[color:var(--pd-bg-17101e,#17101e)] p-3 text-[12px] text-[color:var(--pd-text-d7d0c5,#d7d0c5)]">
      <div className="mb-1 font-bold">{row.ok ? '✓' : '✗'} Example {result.results.indexOf(row) + 1}</div>
      <div className="code-text break-all"><span className="opacity-60">input    </span>{row.args}</div>
      <div className="code-text break-all"><span className="opacity-60">expected </span>{row.expected}</div>
      {row.error ? <div className="code-text break-all text-[hsl(var(--destructive))]"><span className="opacity-60">error    </span>{row.error}</div> : <div className="code-text break-all"><span className="opacity-60">yours    </span>{row.got}</div>}
      {row.printed && <div className="code-text mt-1 whitespace-pre-wrap break-all opacity-80"><span className="opacity-60">printed  </span>{row.printed}</div>}
    </div>)}
    {result.results.filter(row => row.hidden && !row.ok).slice(0, 3).map((row, i) => <p key={i} className="mt-2 text-[12px] text-[hsl(var(--muted-foreground))]">
      Hidden test #{result.results.indexOf(row) + 1 - problem.examples.length} failed{row.error ? `: ${row.error}` : '. Think about edge cases: empty input, one item, negatives, repeats, very big values.'}
    </p>)}
  </div>;
}
