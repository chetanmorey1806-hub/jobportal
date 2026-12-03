import { UPCOMING_DAYS } from '../config';
import { topicFor } from '../data/prep';
import { daysFromToday, fromKey } from './dates';

// Every interview the student entered: added directly, or on a live job they applied to.
export function myInterviews(user) {
  if (!user) return [];
  const fromJobs = (user.tracked || []).filter((t) => t.interviewDate).map((t) => ({
    id: `job-${t.job.id}`, jobId: t.job.id, title: t.job.title, company: t.job.company, place: t.job.place,
    date: t.interviewDate, time: t.interviewTime, mode: '', topic: topicFor(t.job.title, t.job.category),
  }));
  return [...(user.interviews || []), ...fromJobs].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

export const isToday = (i) => daysFromToday(i.date) === 0;
export const isUpcoming = (i) => { const n = daysFromToday(i.date); return n > 0 && n <= UPCOMING_DAYS; };
export const startsAt = (i) => { const d = fromKey(i.date); const [h, m] = i.time.split(':').map(Number); d.setHours(h, m); return d; };

export function countdown(i) {
  const n = daysFromToday(i.date);
  if (n > 1) return `In ${n} days`;
  if (n === 1) return 'Tomorrow';
  if (n < 0) return 'Completed';
  const mins = Math.round((startsAt(i) - Date.now()) / 60000);
  if (mins <= 0) return 'Started';
  return mins >= 60 ? `In ${Math.floor(mins / 60)} hr ${mins % 60} min` : `In ${mins} min`;
}

// Calendar file with reminders one day and one hour before.
export function downloadIcs(i) {
  const start = startsAt(i);
  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const esc = (s) => String(s || '').replace(/([\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const alarm = (t) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Interview reminder', `TRIGGER:-${t}`, 'END:VALARM'];
  const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//JobNexa24//EN', 'BEGIN:VEVENT', `UID:${i.id}@jobnexa24`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(+start + 3600000))}`, `SUMMARY:${esc(`Interview: ${i.title}, ${i.company}`)}`, `LOCATION:${esc(i.place)}`,
    ...alarm('P1D'), ...alarm('PT1H'), 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'interview.ics' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
