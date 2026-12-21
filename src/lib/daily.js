// Daily practice: the same 5 quiz questions for everyone on a given day, and the student's streak.
// Saved in prep_progress.data.daily: { last: 'YYYY-MM-DD', streak, best, days: [...recent days], scores: { day: n } }.
import { TOPICS } from '../data/prep';
import { addDays, dayNumber, toKey } from './dates';

export const DAILY_COUNT = 5;

const ALL = TOPICS.flatMap((t) => (t.quiz || []).map((q, i) => ({ topic: t.id, topicName: t.name, key: `${t.id}-${i}`, q })));

// Small seeded shuffle, so every student gets the same set today and a new set tomorrow.
function seeded(seed) {
  let s = seed % 2147483647 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

export function todaysQuestions(date = new Date()) {
  const rand = seeded(dayNumber(date) * 7919);
  const pool = [...ALL];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, DAILY_COUNT);
}

export const todayKey = () => toKey(new Date());
const yesterdayKey = () => toKey(addDays(new Date(), -1));

// The streak still counts until the end of the day after the last practice.
export function currentStreak(daily) {
  if (!daily?.last) return 0;
  return daily.last === todayKey() || daily.last === yesterdayKey() ? daily.streak || 0 : 0;
}

export const doneToday = (daily) => daily?.last === todayKey();

// New daily state after finishing today's set with `score` right answers.
export function finishDay(daily = {}, score) {
  const today = todayKey();
  if (daily.last === today) {
    return { ...daily, scores: { ...daily.scores, [today]: Math.max(score, daily.scores?.[today] ?? 0) } };
  }
  const streak = daily.last === yesterdayKey() ? (daily.streak || 0) + 1 : 1;
  const days = [today, ...(daily.days || [])].slice(0, 60);
  const scores = Object.fromEntries(Object.entries({ ...daily.scores, [today]: score }).filter(([d]) => days.includes(d)));
  return { last: today, streak, best: Math.max(streak, daily.best || 0), days, scores };
}

// The last 7 days, oldest first, with whether the student practised on each.
export function lastWeek(daily) {
  const done = new Set(daily?.days || []);
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(new Date(), i - 6);
    return { key: toKey(d), label: d.toLocaleDateString('en-IN', { weekday: 'narrow' }), done: done.has(toKey(d)) };
  });
}
