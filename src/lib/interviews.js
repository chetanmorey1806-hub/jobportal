import { UPCOMING_DAYS } from '../config';
import { topicFor } from '../data/prep';
import { daysFromToday, fromKey, toKey } from './dates';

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

// Checks an interview date and time: both needed, not in the past, at a sensible hour.
export function checkWhen(date, time) {
  const e = {};
  const today = toKey(new Date());
  if (!date) e.date = 'Choose the interview date.';
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) e.date = 'Enter a valid date.';
  else if (date < today) e.date = 'This date has passed. Choose today or a later date.';
  else if (daysFromToday(date) > 365) e.date = 'Choose a date within the next year.';
  if (!time) e.time = 'Choose the interview time.';
  else if (!/^\d{2}:\d{2}/.test(time)) e.time = 'Enter a valid time.';
  else if (time < '06:00' || time > '22:00') e.time = 'Choose a time between 6:00 AM and 10:00 PM.';
  else if (date === today) {
    const now = new Date();
    const [h, m] = time.split(':').map(Number);
    if (h * 60 + m <= now.getHours() * 60 + now.getMinutes()) e.time = 'This time has already passed today. Choose a later time.';
  }
  return e;
}

// Opens Google Calendar with the interview filled in (works on any phone or computer).
export function googleCalendarUrl(i) {
  const start = startsAt(i);
  const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Interview: ${i.title}, ${i.company}`,
    dates: `${stamp(start)}/${stamp(new Date(+start + 3600000))}`,
    details: `${i.mode ? `${i.mode}. ` : ''}Added from JobNexa24. All the best!`,
    location: i.place || '',
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}
