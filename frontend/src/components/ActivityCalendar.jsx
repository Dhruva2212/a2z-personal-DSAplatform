import { Flame, CheckCircle2 } from 'lucide-react';
import { addDaysISO, formatShortDate, getTodayISO } from '../utils/dateUtils';

export default function ActivityCalendar({ activityMap, onToggleTodayTarget }) {
  const todayISO = getTodayISO();

  // Build 16 weeks (112 days) ending around Feb 2027 or covering Dec 2026 -> Mar 2027
  const startDate = '2026-12-07'; // Monday
  const totalDays = 112;
  const cells = [];
  for (let i = 0; i < totalDays; i++) {
    const iso = addDaysISO(startDate, i);
    const entry = activityMap[iso] || { solved: 0, targetDone: false };
    let level = 0;
    if (entry.targetDone || entry.solved >= 5) level = 4;
    else if (entry.solved >= 3) level = 3;
    else if (entry.solved >= 2) level = 2;
    else if (entry.solved >= 1) level = 1;
    cells.push({ iso, entry, level });
  }

  const activeDays = Object.values(activityMap).filter(
    (v) => v.solved > 0 || v.targetDone
  ).length;

  const targetDaysHit = Object.values(activityMap).filter(
    (v) => v.targetDone
  ).length;

  // Compute current streak ending today (or yesterday)
  let streak = 0;
  let cursor = todayISO;
  const hasToday =
    activityMap[cursor] &&
    (activityMap[cursor].solved > 0 || activityMap[cursor].targetDone);
  if (!hasToday) {
    cursor = addDaysISO(todayISO, -1);
  }
  while (
    activityMap[cursor] &&
    (activityMap[cursor].solved > 0 || activityMap[cursor].targetDone)
  ) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }

  const todayDone = Boolean(activityMap[todayISO]?.targetDone);

  return (
    <div className="dash-card span-12">
      <div className="calendar-header">
        <div>
          <div className="card-label" style={{ marginBottom: 4 }}>
            Activity & Daily Target Calendar (LeetCode Style)
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Solving problems automatically lights up your day — or mark Today&apos;s Target complete.
          </p>
        </div>

        <div className="streak-pills">
          <span className="streak-pill">
            <Flame size={14} style={{ verticalAlign: '-2px', color: '#f97316', marginRight: 4 }} />
            Streak: {streak}d
          </span>
          <span className="streak-pill">Active Days: {activeDays}</span>
          <span className="streak-pill">Targets Hit: {targetDaysHit}</span>
          <button
            className={todayDone ? 'btn-secondary' : 'btn-primary'}
            style={{ padding: '5px 12px', fontSize: '0.8rem' }}
            onClick={() => onToggleTodayTarget(todayISO)}
          >
            <CheckCircle2 size={14} />
            {todayDone ? "Today's Target Marked" : "Mark Today's Target Done"}
          </button>
        </div>
      </div>

      <div className="heatmap-scroll">
        <div className="heatmap-grid">
          {cells.map((c) => (
            <div
              key={c.iso}
              className={`heat-cell ${c.level > 0 ? `lvl-${c.level}` : ''} ${
                c.iso === todayISO ? 'is-today' : ''
              }`}
              title={`${formatShortDate(c.iso)}: ${c.entry.solved} solved${
                c.entry.targetDone ? ' • Target Hit!' : ''
              }`}
              onClick={() => onToggleTodayTarget(c.iso)}
            />
          ))}
        </div>
      </div>

      <div className="heatmap-legend">
        <span>Dec 2026 — Mar 2027 (click any day to toggle target)</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span>Less</span>
          <span className="heat-cell" />
          <span className="heat-cell lvl-1" />
          <span className="heat-cell lvl-2" />
          <span className="heat-cell lvl-3" />
          <span className="heat-cell lvl-4" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
