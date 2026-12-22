export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function diffDaysISO(startISO, endISO) {
  const [sy, sm, sd] = startISO.split('-').map(Number);
  const [ey, em, ed] = endISO.split('-').map(Number);
  const s = Date.UTC(sy, sm - 1, sd);
  const e = Date.UTC(ey, em - 1, ed);
  return Math.max(1, Math.round((e - s) / 86400000) + 1);
}

export function formatShortDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  });
}

export function getTopicStatus(topic, solvedCount, totalCount, todayISO) {
  if (totalCount > 0 && solvedCount === totalCount) {
    return { label: 'Completed', cls: 'badge-completed' };
  }
  if (todayISO >= topic.startDate && todayISO <= topic.endDate) {
    return { label: 'Today', cls: 'badge-today' };
  }
  if (todayISO > topic.endDate) {
    return { label: 'Overdue', cls: 'badge-overdue' };
  }
  return { label: 'Upcoming', cls: 'badge-upcoming' };
}
