import { Link } from 'wouter';
import { Hourglass } from 'lucide-react';
import { useAccount } from '@/lib/account';
import { formatScreenTime, localDay, SCRATCH, useScreenTime, useScreenTimeTracker, withPending } from '@/lib/screen-time';

const DAY = 86_400_000;

/** Studio time for the open folder: today in big letters, the whole folder after it, and the last 7 days as tiny bars. */
export function ScreenTimePill({ projectId, projectName, busy }: { projectId: string; projectName: string; busy: boolean }) {
  useScreenTimeTracker(projectId, busy);
  const { user } = useAccount();
  const timeQ = useScreenTime();
  const key = projectId || SCRATCH;
  const rows = withPending(timeQ.data ?? [], user?.id ?? 'guest').filter(row => row.projectId === key);
  const byDay = new Map(rows.map(row => [row.day, row.seconds]));
  const week = Array.from({ length: 7 }, (_, i) => byDay.get(localDay(Date.now() - (6 - i) * DAY)) ?? 0);
  const today = week[6];
  const weekTotal = week.reduce((sum, seconds) => sum + seconds, 0);
  const total = rows.reduce((sum, row) => sum + row.seconds, 0);
  const tallest = Math.max(...week, 1);
  const summary = `Screen time in ${projectName}: ${formatScreenTime(today)} today, ${formatScreenTime(weekTotal)} in the last 7 days, ${formatScreenTime(total)} in all. Open Progress for the full picture.`;

  return <Link href="/progress#screen-time" data-testid="screen-time-pill" title={summary} aria-label={summary} className="screen-pill">
    <Hourglass size={14} className="screen-pill-icon" />
    <span className="screen-pill-today" data-testid="screen-time-today">{formatScreenTime(today)}</span>
    <span className="screen-pill-label">today</span>
    <span className="screen-pill-bars" aria-hidden="true">
      {week.map((seconds, i) => <i key={i} data-today={i === 6} style={{ height: `${Math.max(seconds / tallest * 100, 12)}%` }} />)}
    </span>
    <span className="screen-pill-total" data-testid="screen-time-total">{formatScreenTime(total)} in all</span>
  </Link>;
}
