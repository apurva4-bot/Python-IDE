import { useEffect, useMemo, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'wouter';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  CalendarDays, ChartNoAxesColumn, Check, Clock, CodeXml, Compass, Flame, FolderOpen, Gauge, Hourglass, Layers, Lightbulb, ListChecks,
  Rocket, Send, Sun, Target, Timer, TrendingUp, Trophy, X, Zap, type LucideIcon,
} from 'lucide-react';
import { getListProjectsQueryKey, useListProjects } from '@workspace/api-client-react';
import { useAccount } from '@/lib/account';
import { formatScreenTime, localDay, SCRATCH, useScreenTime, withPending, type ScreenTimeRow } from '@/lib/screen-time';
import { formatDuration, MOCK_MINUTES, mockSize, useAttempts, type Attempt } from '@/lib/practice';
import { problems, problemTopics, type Difficulty } from '@/lib/practice-problems';

const INK = 'hsl(var(--primary))';
const GRID = 'hsl(var(--border))';
const MUTED = 'hsl(var(--muted-foreground))';
const DAY = 86_400_000;
const dayKey = (time: number) => { const date = new Date(time); return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`; };
const median = (values: number[]) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};
const minutes = (ms: number) => Math.round(ms / 6000) / 10;
const full = (attempt: Attempt) => attempt.passed === attempt.total;

function analyse(all: Attempt[]) {
  const attempts = [...all].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
  const byProblem = new Map<string, Attempt[]>();
  for (const attempt of attempts) byProblem.set(attempt.problemId, [...(byProblem.get(attempt.problemId) ?? []), attempt]);

  const firstSolve = new Map<string, Attempt>();
  for (const [id, list] of byProblem) { const won = list.find(full); if (won) firstSolve.set(id, won); }
  const firstTry = [...byProblem.values()].filter(list => full(list[0])).length;
  const practiceMs = [...byProblem.values()].reduce((sum, list) => sum + Math.max(...list.map(attempt => attempt.timeSpentMs)), 0);

  // Days run from 29 days ago to today, so empty days show as gaps.
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 30 }, (_, i) => {
    const start = today.getTime() - (29 - i) * DAY;
    return { key: dayKey(start), label: new Date(start).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), solved: 0, submits: 0, other: 0 };
  });
  const dayIndex = new Map(days.map((day, i) => [day.key, i]));
  for (const attempt of attempts) { const i = dayIndex.get(dayKey(Date.parse(attempt.createdAt))); if (i !== undefined) days[i].submits++; }
  for (const won of firstSolve.values()) { const i = dayIndex.get(dayKey(Date.parse(won.createdAt))); if (i !== undefined) days[i].solved++; }
  // A solve is one of that day's submits, so the bar is all the submits with the solves as its solid base.
  for (const day of days) day.other = Math.max(day.submits - day.solved, 0);

  const active = new Set(attempts.map(attempt => dayKey(Date.parse(attempt.createdAt))));
  let streak = 0;
  for (let day = active.has(dayKey(today.getTime())) ? today.getTime() : today.getTime() - DAY; active.has(dayKey(day)); day -= DAY) streak++;

  const topics = problemTopics.map(topic => {
    const inTopic = problems.filter(problem => problem.topic === topic);
    const solved = inTopic.filter(problem => firstSolve.has(problem.id)).length;
    const tried = inTopic.filter(problem => byProblem.has(problem.id)).length;
    return { topic, total: inTopic.length, solved, tried };
  });

  const levels = (['Easy', 'Medium', 'Hard'] as Difficulty[]).map(level => {
    const times = [...firstSolve.values()].filter(attempt => attempt.difficulty === level).map(attempt => attempt.timeSpentMs);
    return { level, solved: times.length, total: problems.filter(problem => problem.difficulty === level).length, minutes: minutes(median(times)) };
  });

  const mockMap = new Map<string, Attempt[]>();
  for (const attempt of attempts) if (attempt.mockId) mockMap.set(attempt.mockId, [...(mockMap.get(attempt.mockId) ?? []), attempt]);
  const mocks = [...mockMap].map(([id, list], i) => {
    const size = mockSize(id) || new Set(list.map(attempt => attempt.problemId)).size;
    const best = new Map<string, number>();
    for (const attempt of list) best.set(attempt.problemId, Math.max(best.get(attempt.problemId) ?? 0, attempt.passed / attempt.total));
    const solved = [...best.values()].filter(score => score === 1).length;
    return { name: `Test ${i + 1}`, date: new Date(Date.parse(list[0].createdAt)).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), size, solved, score: Math.round([...best.values()].reduce((a, b) => a + b, 0) / size * 100) };
  });

  const stuck = [...byProblem].filter(([id]) => !firstSolve.has(id)).map(([id, list]) => ({ problem: problems.find(problem => problem.id === id), tries: list.length, best: Math.max(...list.map(attempt => attempt.passed / attempt.total)) }))
    .filter(item => item.problem).sort((a, b) => b.tries - a.tries).slice(0, 6);
  const weakTopics = topics.filter(topic => topic.tried > 0 && topic.solved < topic.total).sort((a, b) => a.solved / a.total - b.solved / b.total).slice(0, 3);
  const untouched = topics.filter(topic => topic.tried === 0);

  return {
    attempts, solved: firstSolve.size, triedCount: byProblem.size, firstTry, practiceMs, days, streak, topics, levels, mocks, stuck, weakTopics, untouched,
    medianSolve: median([...firstSolve.values()].map(attempt => attempt.timeSpentMs)),
  };
}

export function ProgressPage() {
  const attemptsQ = useAttempts();
  const data = useMemo(() => analyse(attemptsQ.data ?? []), [attemptsQ.data]);

  return <div className="mx-auto max-w-6xl p-4 md:p-8">
    <div className="mb-6 fade-up">
      <div className="mb-2 flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]"><ChartNoAxesColumn size={14} className="text-[hsl(var(--primary))]" /> from every answer you submit on Practice</div>
      <h1 className="studio-title text-4xl font-bold">Progress<span className="text-[hsl(var(--primary))]">.</span></h1>
      <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">What you have solved, how long it takes you, where to practise next, and your screen time in the Studio.</p>
    </div>
    {attemptsQ.isLoading ? <div className="grid gap-3 sm:grid-cols-3">{[1, 2, 3].map(i => <div key={i} className="surface h-24 animate-pulse rounded-2xl" />)}</div>
      : attemptsQ.isError ? <div className="surface rounded-2xl p-10 text-center"><h2 className="studio-title text-xl font-bold">Could not load your progress.</h2><button onClick={() => attemptsQ.refetch()} className="button-soft mt-4 rounded-xl px-4 py-2 text-sm">Try again</button></div>
      : !data.attempts.length ? <div data-testid="progress-empty" className="surface rounded-2xl p-12 text-center"><Target size={26} className="mx-auto mb-3 text-[hsl(var(--primary))]" /><h2 className="studio-title text-xl font-bold">Nothing to show yet.</h2><p className="mx-auto mt-2 max-w-md text-sm text-[hsl(var(--muted-foreground))]">Submit an answer on the Practice page and your charts start here.</p><Link href="/practice" className="button-primary mt-5 inline-block rounded-xl px-4 py-2 text-sm font-bold">Start practising</Link></div>
      : <Dashboard data={data} />}
    <ScreenTimeSection ready={!attemptsQ.isLoading} />
  </div>;
}

/** Each tile has its own colour from the theme: --k1 to --k6 in index.css. */
const tint = (k: number, extra?: CSSProperties) => ({ '--c': `var(--k${k})`, ...extra }) as CSSProperties;

function Tile({ label, value, note, icon: Icon, k, ring, index = 0 }: { label: string; value: string; note?: string; icon: LucideIcon; k: number; ring?: number; index?: number }) {
  return <div data-testid="stat-tile" className="surface prog-tile fade-up rounded-2xl p-4" style={tint(k, { animationDelay: `${index * 45}ms` })}>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="prog-label">{label}</div>
        <div className="prog-value studio-title">{value}</div>
        {note && <div className="prog-note">{note}</div>}
      </div>
      <div className="prog-chip" data-ring={ring !== undefined || undefined}>
        {ring !== undefined && <svg className="prog-ring" viewBox="0 0 46 46" aria-hidden="true">
          <circle cx="23" cy="23" r="20" />
          {ring > 0 && <circle cx="23" cy="23" r="20" pathLength={100} strokeDasharray={`${Math.min(ring, 100)} 100`} data-fill="" />}
        </svg>}
        <Icon size={18} strokeWidth={2.2} />
      </div>
    </div>
  </div>;
}

function Card({ title, subtitle, icon: Icon, aside, children, table }: { title: string; subtitle?: string; icon: LucideIcon; aside?: ReactNode; children: ReactNode; table?: ReactNode }) {
  return <section className="surface prog-card flex flex-col rounded-2xl p-5 fade-up">
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 items-start gap-3">
        <span className="prog-card-icon"><Icon size={16} strokeWidth={2.2} /></span>
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold leading-tight">{title}</h2>
          {subtitle && <p className="mt-1 text-[11.5px] text-[hsl(var(--muted-foreground))]">{subtitle}</p>}
        </div>
      </div>
      {aside}
    </div>
    <div className="mt-4 flex flex-1 flex-col">{children}</div>
    {table && <details className="prog-details mt-3 text-[11px]"><summary>See the numbers</summary><div className="mt-2 overflow-x-auto">{table}</div></details>}
  </section>;
}

function NumberTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return <table className="prog-table w-full text-left text-[11.5px]" style={{ fontVariantNumeric: 'tabular-nums' }}>
    <thead><tr>{head.map(cell => <th key={cell}>{cell}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
  </table>;
}

function Tip({ active, payload, render }: { active?: boolean; payload?: { payload: Record<string, unknown> }[]; render: (row: never) => ReactNode }) {
  if (!active || !payload?.length) return null;
  return <div className="prog-tip">{render(payload[0].payload as never)}</div>;
}

/** A legend swatch for charts with two kinds of bar. */
const Key = ({ label, fill }: { label: string; fill: string }) => <span className="prog-key"><i style={{ background: fill }} />{label}</span>;

/** A bar with rounded top corners. `gap` lifts its bottom 2px off the bar under it, so stacked parts stay apart. */
type ColumnProps = { x?: number; y?: number; width?: number; height?: number; fill?: string; gap?: boolean; round?: boolean };
function Column({ x = 0, y = 0, width = 0, height = 0, fill, gap = false, round = true }: ColumnProps) {
  const h = height - (gap ? 2 : 0);
  if (h <= 0 || width <= 0) return <g />;
  const r = round ? Math.min(5, width / 2, h) : 0;
  return <path d={`M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + h}Z`} fill={fill} />;
}

/** A top-to-bottom fade of the theme's main colour, for bars and areas. Call it as a function: charts skip unknown components. */
const fade = (id: string, from = 1, to = 0.55) => <defs>
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" style={{ stopColor: INK, stopOpacity: from }} />
    <stop offset="100%" style={{ stopColor: INK, stopOpacity: to }} />
  </linearGradient>
</defs>;

const axis = { stroke: GRID, tick: { fill: MUTED, fontSize: 11 }, tickLine: false };
const grid = { stroke: GRID, strokeDasharray: '3 5', strokeOpacity: 0.8 };
const LEVEL_TINT: Record<Difficulty, string> = { Easy: 'var(--lvl-easy)', Medium: 'var(--lvl-medium)', Hard: 'var(--lvl-hard)' };

function Advice({ icon: Icon, k, children }: { icon: LucideIcon; k: number; children: ReactNode }) {
  return <li className="prog-advice" style={tint(k)}><Icon size={15} strokeWidth={2.2} /><span>{children}</span></li>;
}

function Dashboard({ data }: { data: ReturnType<typeof analyse> }) {
  const firstTryRate = data.triedCount ? Math.round(data.firstTry / data.triedCount * 100) : 0;
  return <div className="space-y-4">
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      <Tile index={0} k={1} icon={Trophy} label="Problems solved" value={`${data.solved}`} note={`of ${problems.length}`} ring={data.solved / problems.length * 100} />
      <Tile index={1} k={2} icon={Send} label="Submits" value={`${data.attempts.length}`} note={`on ${data.triedCount} ${data.triedCount === 1 ? 'problem' : 'problems'}`} />
      <Tile index={2} k={3} icon={Zap} label="Solved on first submit" value={`${firstTryRate}%`} note={`${data.firstTry} of ${data.triedCount}`} ring={firstTryRate} />
      <Tile index={3} k={4} icon={Timer} label="Typical time to solve" value={data.solved ? formatDuration(data.medianSolve) : '—'} note="median, min:sec" />
      <Tile index={4} k={5} icon={Clock} label="Time practising" value={formatDuration(data.practiceMs)} note="on submitted problems" />
      <Tile index={5} k={6} icon={Flame} label="Day streak" value={`${data.streak}`} note={data.streak ? (data.streak === 1 ? 'day so far' : 'days in a row') : 'submit today to start one'} />
    </div>

    <Card icon={CalendarDays} title="Your practice each day" subtitle="Submits in the last 30 days. The solid part is new problems solved. Hover a day for its numbers."
      aside={<div className="flex items-center gap-3"><Key label="Solved" fill={INK} /><Key label="Other submits" fill="hsl(var(--primary) / .3)" /></div>}
      table={<NumberTable head={['Day', 'Solved', 'Submits']} rows={data.days.filter(day => day.submits).map(day => [day.label, day.solved, day.submits])} />}>
      <div className="prog-chart h-52" data-testid="chart-daily">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data.days} margin={{ top: 6, right: 4, bottom: 0, left: -22 }}>
            {fade('prog-fade-daily')}
            <CartesianGrid vertical={false} {...grid} />
            <XAxis dataKey="label" {...axis} interval={4} />
            <YAxis allowDecimals={false} {...axis} axisLine={false} />
            <Tooltip cursor={{ fill: 'hsl(var(--primary) / 0.08)', radius: 6 } as object} content={<Tip render={(row: { label: string; solved: number; submits: number }) => <><b>{row.label}</b><br />{row.solved} solved · {row.submits} {row.submits === 1 ? 'submit' : 'submits'}</>} />} />
            <Bar dataKey="solved" stackId="day" fill="url(#prog-fade-daily)" maxBarSize={22}
              shape={(props: ColumnProps & { payload: { other: number } }) => <Column {...props} round={props.payload.other === 0} />} />
            <Bar dataKey="other" stackId="day" fill="hsl(var(--primary) / .3)" maxBarSize={22}
              shape={(props: ColumnProps & { payload: { solved: number } }) => <Column {...props} gap={props.payload.solved > 0} />} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>

    <div className="grid gap-4 lg:grid-cols-2">
      <Card icon={Layers} title="Topics" subtitle="Solved out of the problems in each topic"
        table={<NumberTable head={['Topic', 'Solved', 'Tried', 'Problems']} rows={data.topics.map(topic => [topic.topic, topic.solved, topic.tried, topic.total])} />}>
        <div className="space-y-3" data-testid="chart-topics">
          {data.topics.map(topic => <div key={topic.topic} title={`${topic.topic}: ${topic.solved} solved, ${topic.tried} tried, ${topic.total} problems`}>
            <div className="mb-1.5 flex justify-between gap-3 text-[12px]"><span className="font-semibold">{topic.topic}</span><span className="text-[hsl(var(--muted-foreground))]" style={{ fontVariantNumeric: 'tabular-nums' }}><b className="text-[hsl(var(--foreground))]">{topic.solved}</b>/{topic.total}</span></div>
            <div className="prog-meter"><i style={{ width: `${topic.solved / topic.total * 100}%` }} /></div>
          </div>)}
        </div>
      </Card>

      <Card icon={Gauge} title="Typical time to solve, by level" subtitle="Median minutes from opening a problem to its first full pass"
        table={<NumberTable head={['Level', 'Median minutes', 'Solved', 'Problems']} rows={data.levels.map(level => [level.level, level.solved ? level.minutes : '—', level.solved, level.total])} />}>
        <div className="prog-chart min-h-48 flex-1" data-testid="chart-levels">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.levels} layout="vertical" margin={{ top: 4, right: 44, bottom: 0, left: 4 }}>
              <CartesianGrid horizontal={false} {...grid} />
              <XAxis type="number" {...axis} unit=" min" />
              <YAxis type="category" dataKey="level" {...axis} axisLine={false} width={60} tick={{ fill: 'hsl(var(--foreground))', fontSize: 12, fontWeight: 600 }} />
              <Tooltip cursor={{ fill: 'hsl(var(--primary) / 0.06)' }} content={<Tip render={(row: { level: string; minutes: number; solved: number; total: number }) => <><b>{row.level}</b><br />{row.solved ? `${row.minutes} min median` : 'none solved yet'} · {row.solved}/{row.total} solved</>} />} />
              <Bar dataKey="minutes" radius={[0, 8, 8, 0]} maxBarSize={22} background={{ fill: 'hsl(var(--foreground) / .05)', radius: 8 } as object}
                label={{ position: 'right', fill: 'hsl(var(--foreground))', fontSize: 11, fontWeight: 700, formatter: (value: number) => value ? `${value} min` : '' }}>
                {data.levels.map(level => <Cell key={level.level} fill={`hsl(${LEVEL_TINT[level.level]})`} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {data.levels.map(level => <div key={level.level} className="prog-level" style={{ '--c': LEVEL_TINT[level.level] } as CSSProperties}>
            <div className="prog-level-name">{level.level}</div>
            <div className="mt-1 text-[12px] text-[hsl(var(--muted-foreground))]" style={{ fontVariantNumeric: 'tabular-nums' }}><b className="text-[15px] text-[hsl(var(--foreground))]">{level.solved}</b>/{level.total} solved</div>
            <div className="prog-meter prog-meter-level mt-2"><i style={{ width: `${level.solved / level.total * 100}%` }} /></div>
          </div>)}
        </div>
      </Card>
    </div>

    <div className="grid gap-4 lg:grid-cols-2">
      <Card icon={TrendingUp} title="Mock tests" subtitle="Score of each timed test: the share of tests passed on its questions"
        table={data.mocks.length ? <NumberTable head={['Test', 'Date', 'Solved', 'Score']} rows={data.mocks.map(mock => [mock.name, mock.date, `${mock.solved}/${mock.size}`, `${mock.score}%`])} /> : undefined}>
        {data.mocks.length >= 2 ? <div className="prog-chart h-52" data-testid="chart-mocks">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.mocks} margin={{ top: 8, right: 12, bottom: 0, left: -22 }}>
              {fade('prog-fade-mocks', 0.38, 0.02)}
              <CartesianGrid vertical={false} {...grid} />
              <XAxis dataKey="name" {...axis} />
              <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} {...axis} axisLine={false} unit="%" />
              <Tooltip cursor={{ stroke: GRID }} content={<Tip render={(row: { name: string; date: string; solved: number; size: number; score: number }) => <><b>{row.name}</b> · {row.date}<br />{row.score}% · solved {row.solved}/{row.size}</>} />} />
              <Area type="monotone" dataKey="score" stroke={INK} strokeWidth={2.5} fill="url(#prog-fade-mocks)" dot={{ r: 4.5, fill: INK, stroke: 'hsl(var(--card))', strokeWidth: 2 }} activeDot={{ r: 6.5, stroke: 'hsl(var(--card))', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
          : data.mocks.length === 1 ? <div className="prog-callout"><span className="prog-callout-big studio-title">{data.mocks[0].score}%</span><p className="text-[12.5px]">Your one mock test solved {data.mocks[0].solved} of {data.mocks[0].size}. Take another to see a trend.</p></div>
            : <div className="prog-callout"><span className="prog-card-icon"><Timer size={16} /></span><p className="text-[12.5px] text-[hsl(var(--muted-foreground))]">No mock test yet. On Practice, “Mock test” gives you 3 questions and {MOCK_MINUTES} minutes, like a real coding round.</p></div>}
      </Card>

      <Card icon={Compass} title="Practise next" subtitle="Picked from your results">
        <ul className="space-y-2 text-[12.5px]">
          {data.weakTopics.map(topic => <Advice key={topic.topic} icon={Target} k={6}><b>{topic.topic}</b>: {topic.solved} of {topic.total} solved. Go back to it.</Advice>)}
          {data.untouched.length > 0 && <Advice icon={Compass} k={4}>Not started yet: {data.untouched.map(topic => topic.topic).join(', ')}.</Advice>}
          {data.levels[1].solved === 0 && data.levels[0].solved >= 3 && <Advice icon={Rocket} k={1}>You are ready for Medium problems.</Advice>}
          {data.stuck.map(item => <Advice key={item.problem!.id} icon={Lightbulb} k={3}><Link href={`/practice/${item.problem!.id}`} className="font-bold text-[hsl(var(--primary))] underline-offset-2 hover:underline">{item.problem!.title}</Link>: {item.tries} {item.tries === 1 ? 'try' : 'tries'}, best {Math.round(item.best * 100)}% of tests. Read the hint.</Advice>)}
          {!data.weakTopics.length && !data.stuck.length && !data.untouched.length && <Advice icon={Trophy} k={1}>Everything you tried is solved. Try a mock test.</Advice>}
        </ul>
      </Card>
    </div>

    <Card icon={ListChecks} title="Recent submits" subtitle="Your last 8 answers on Practice">
      <div className="overflow-x-auto">
        <NumberTable head={['When', 'Problem', 'Level', 'Tests passed', 'Time on it']} rows={data.attempts.slice(-8).reverse().map(attempt => [
          new Date(attempt.createdAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
          <span className="font-semibold">{problems.find(problem => problem.id === attempt.problemId)?.title ?? attempt.problemId}{attempt.mockId ? ' (mock)' : ''}</span>,
          <span className="prog-pill" style={{ '--c': LEVEL_TINT[attempt.difficulty] } as CSSProperties}>{attempt.difficulty}</span>,
          <span className="prog-pill" style={{ '--c': full(attempt) ? 'var(--lvl-easy)' : 'var(--lvl-hard)' } as CSSProperties}>{full(attempt) ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}{attempt.passed}/{attempt.total}</span>,
          formatDuration(attempt.timeSpentMs),
        ])} />
      </div>
    </Card>
  </div>;
}

/** Studio screen time: the days, and the folders it went into. */
function analyseTime(rows: ScreenTimeRow[], names: Map<string, string>) {
  const dayAt = (back: number) => { const date = new Date(); date.setHours(12, 0, 0, 0); date.setDate(date.getDate() - back); return date; };
  const perDay = new Map<string, number>();
  for (const row of rows) perDay.set(row.day, (perDay.get(row.day) ?? 0) + row.seconds);
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = dayAt(13 - i);
    const seconds = perDay.get(localDay(date.getTime())) ?? 0;
    return { label: date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), seconds, minutes: Math.round(seconds / 6) / 10 };
  });
  const week = Array.from({ length: 7 }, (_, i) => perDay.get(localDay(dayAt(i).getTime())) ?? 0).reduce((sum, seconds) => sum + seconds, 0);
  const total = rows.reduce((sum, row) => sum + row.seconds, 0);
  const usedDays = [...perDay.values()].filter(seconds => seconds > 0).length;
  const longest = [...perDay.entries()].sort((a, b) => b[1] - a[1])[0];

  const perFolder = new Map<string, { name: string; seconds: number; days: Set<string> }>();
  for (const row of rows) {
    const name = row.projectId === SCRATCH ? 'Scratch files' : names.get(row.projectId) ?? 'Deleted folders';
    const folder = perFolder.get(name) ?? { name, seconds: 0, days: new Set<string>() };
    folder.seconds += row.seconds; folder.days.add(row.day);
    perFolder.set(name, folder);
  }
  const folders = [...perFolder.values()].sort((a, b) => b.seconds - a.seconds);
  return { days, today: perDay.get(localDay()) ?? 0, week, total, usedDays, average: usedDays ? total / usedDays : 0, longest, folders };
}

function ScreenTimeSection({ ready }: { ready: boolean }) {
  const timeQ = useScreenTime();
  const projectsQ = useListProjects({ query: { queryKey: getListProjectsQueryKey() } });
  const { user } = useAccount();
  const names = useMemo(() => new Map((projectsQ.data ?? []).map(project => [project.id, project.name])), [projectsQ.data]);
  const data = useMemo(() => analyseTime(withPending(timeQ.data ?? [], user?.id ?? 'guest'), names), [timeQ.data, names, user?.id]);
  // The Studio's screen time pill links here. Wait until the practice charts above have their size, then scroll.
  useEffect(() => {
    if (window.location.hash !== '#screen-time' || !ready || timeQ.isLoading) return;
    const frame = requestAnimationFrame(() => document.getElementById('screen-time')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [ready, timeQ.isLoading]);
  const tallest = Math.max(...data.folders.map(folder => folder.seconds), 1);

  return <section id="screen-time" aria-labelledby="screen-time-title" className="mt-10 scroll-mt-6 space-y-4">
    <div className="fade-up">
      <div className="mb-1 flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]"><Hourglass size={14} className="text-[hsl(var(--primary))]" /> counted while the Studio is on your screen and you are working</div>
      <h2 id="screen-time-title" className="studio-title text-2xl font-bold">Screen time<span className="text-[hsl(var(--primary))]">.</span></h2>
    </div>
    {timeQ.isLoading ? <div className="surface h-24 animate-pulse rounded-2xl" />
      : timeQ.isError ? <div className="surface rounded-2xl p-6 text-sm">Could not load your screen time. <button onClick={() => timeQ.refetch()} className="button-soft ml-2 rounded-xl px-3 py-1.5 text-xs">Try again</button></div>
      : !data.total ? <div data-testid="screen-time-empty" className="surface rounded-2xl p-8 text-center text-sm text-[hsl(var(--muted-foreground))]">No Studio time yet. Open the <Link href="/" className="font-bold text-[hsl(var(--primary))]">Studio</Link> and it starts counting.</div>
      : <>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Tile index={0} k={2} icon={Sun} label="Today" value={formatScreenTime(data.today)} note="in the Studio" />
          <Tile index={1} k={4} icon={CalendarDays} label="Last 7 days" value={formatScreenTime(data.week)} note={`about ${formatScreenTime(data.week / 7)} a day`} />
          <Tile index={2} k={1} icon={Hourglass} label="All time" value={formatScreenTime(data.total)} note={`over ${data.usedDays} ${data.usedDays === 1 ? 'day' : 'days'}`} />
          <Tile index={3} k={3} icon={CodeXml} label="On a day you code" value={formatScreenTime(data.average)} note={data.longest ? `longest ${formatScreenTime(data.longest[1])}` : undefined} />
        </div>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Card icon={ChartNoAxesColumn} title="Time each day" subtitle="Minutes in the Studio, last 14 days. Hover a day for its time."
            table={<NumberTable head={['Day', 'Time']} rows={data.days.filter(day => day.seconds).map(day => [day.label, formatScreenTime(day.seconds)])} />}>
            <div className="prog-chart h-52" data-testid="chart-screen-time">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.days} margin={{ top: 6, right: 4, bottom: 0, left: -16 }}>
                  {fade('prog-fade-time')}
                  <CartesianGrid vertical={false} {...grid} />
                  <XAxis dataKey="label" {...axis} interval={1} />
                  <YAxis allowDecimals={false} {...axis} axisLine={false} unit="m" />
                  <Tooltip cursor={{ fill: 'hsl(var(--primary) / 0.08)', radius: 6 } as object} content={<Tip render={(row: { label: string; seconds: number }) => <><b>{row.label}</b><br />{formatScreenTime(row.seconds)} in the Studio</>} />} />
                  <Bar dataKey="minutes" fill="url(#prog-fade-time)" maxBarSize={26} shape={(props: ColumnProps) => <Column {...props} />} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <Card icon={FolderOpen} title="Where the time went" subtitle="Each folder, all time"
            table={<NumberTable head={['Folder', 'Time', 'Share', 'Days']} rows={data.folders.map(folder => [folder.name, formatScreenTime(folder.seconds), `${Math.round(folder.seconds / data.total * 100)}%`, folder.days.size])} />}>
            <div className="space-y-3" data-testid="chart-folders">
              {data.folders.slice(0, 7).map(folder => <div key={folder.name} title={`${folder.name}: ${formatScreenTime(folder.seconds)}, ${Math.round(folder.seconds / data.total * 100)}% of your Studio time`}>
                <div className="mb-1.5 flex justify-between gap-3 text-[12px]"><span className="truncate font-semibold">{folder.name}</span><span className="shrink-0 text-[hsl(var(--muted-foreground))]" style={{ fontVariantNumeric: 'tabular-nums' }}><b className="text-[hsl(var(--foreground))]">{formatScreenTime(folder.seconds)}</b> · {Math.round(folder.seconds / data.total * 100)}%</span></div>
                <div className="prog-meter"><i style={{ width: `${folder.seconds / tallest * 100}%` }} /></div>
              </div>)}
              {data.folders.length > 7 && <p className="text-[11px] text-[hsl(var(--muted-foreground))]">and {data.folders.length - 7} more in the numbers below</p>}
            </div>
          </Card>
        </div>
      </>}
  </section>;
}
