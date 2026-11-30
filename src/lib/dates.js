const DAY = 86400000;

export function startOfDay(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(date, n) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

// Local-time YYYY-MM-DD (toISOString would shift the day in IST).
export function toKey(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function fromKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function daysFromToday(key) {
  return Math.round((fromKey(key) - startOfDay()) / DAY);
}

// Timezone-independent day counter.
export function dayNumber(d) {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
}

export function longDate(key) {
  return fromKey(key).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function friendlyDate(key) {
  const n = daysFromToday(key);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  return longDate(key);
}

export function formatTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

export function isPast(key, hhmm) {
  const d = fromKey(key);
  const [h, m] = hhmm.split(':').map(Number);
  d.setHours(h, m);
  return d < new Date();
}

export function postedLabel(n) {
  if (n === 0) return 'Posted today';
  return n === 1 ? 'Posted 1 day ago' : `Posted ${n} days ago`;
}
