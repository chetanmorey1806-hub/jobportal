import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, CalendarClock, CalendarPlus, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { daysFromToday, longDate, toKey } from '../lib/dates';
import Dialog from './Dialog';

export const DATE_KINDS = [
  ['form', 'Last date to fill the form'],
  ['admit', 'Admit card download'],
  ['exam', 'Exam date'],
];
const SHORT = { form: 'Form last date', admit: 'Admit card', exam: 'Exam' };

// Student copies the dates from the official notice; we remind them 3 days before, 1 day before and on the day.
export function ExamDatesDialog({ exam, onClose }) {
  const { user, saveExamDates, notify } = useAuth();
  const custom = !exam;
  const mine = (user?.prep?.exams || []).filter((x) => x.exam === exam?.id);
  const [name, setName] = useState(exam?.name || '');
  const [dates, setDates] = useState(() => Object.fromEntries(DATE_KINDS.map(([k]) => [k, mine.find((x) => x.kind === k)?.date || ''])));
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (custom && name.trim().length < 3) return setError('Write the exam name.');
    if (!Object.values(dates).some(Boolean)) return setError('Add at least one date.');
    const id = exam?.id || `own-${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`;
    try {
      saveExamDates(id, name.trim(), DATE_KINDS.map(([k]) => ({ kind: k, date: dates[k] })));
      notify('Dates saved. We will remind you.');
      onClose();
    } catch (err) { setError(err.message); }
    return undefined;
  };

  return (
    <Dialog title="My exam dates" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {custom
          ? <label className="field">Exam name<input value={name} maxLength={80} onChange={(e) => { setName(e.target.value); setError(''); }} placeholder="For example: ZP Bharti 2026" /></label>
          : <p className="apply-job"><strong>{exam.name}</strong><br />{exam.body}</p>}
        <p className="hint">Copy the dates from the official notification{exam?.site ? <> on <a href={exam.site} target="_blank" rel="noopener noreferrer">{exam.site.replace(/^https?:\/\//, '')}</a></> : ''}. Leave a date empty if it is not out yet.</p>
        {DATE_KINDS.map(([k, label]) => (
          <label className="field" key={k}>{label}
            <input type="date" min={toKey(new Date())} value={dates[k]} onChange={(e) => { setDates({ ...dates, [k]: e.target.value }); setError(''); }} />
          </label>
        ))}
        <p className="hint"><BellRing size={14} /> We remind you 3 days before, 1 day before and on the day. <Link to="/notifications">Turn on phone notifications</Link> to get them.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block">Save dates</button>
      </form>
    </Dialog>
  );
}

function leftText(key) {
  const n = daysFromToday(key);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  return `${n} days left`;
}

// Upcoming dates the student saved, soonest first.
export function MyExamDates() {
  const { user, removeExamDate, notify } = useAuth();
  const [adding, setAdding] = useState(false);
  if (user?.role !== 'student') return null;
  const today = toKey(new Date());
  const list = (user.prep?.exams || []).filter((x) => x.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const remove = (id) => { try { removeExamDate(id); } catch (e) { notify(e.message); } };

  return (
    <section className="card ed-box" aria-labelledby="ed-title">
      <div className="ed-head">
        <h2 id="ed-title"><CalendarClock size={20} />My exam dates</h2>
        <button type="button" className="btn ghost" onClick={() => setAdding(true)}><CalendarPlus size={17} />Add exam</button>
      </div>
      {list.length ? (
        <ul className="ed-list">
          {list.map((x) => {
            const n = daysFromToday(x.date);
            return (
              <li key={x.id} className={n <= 3 ? 'soon' : ''}>
                <span className="ed-left">{leftText(x.date)}</span>
                <span className="ed-what"><b>{x.name}</b>{SHORT[x.kind]} · {longDate(x.date)}</span>
                <button type="button" className="icon-btn" aria-label={`Remove ${SHORT[x.kind]} of ${x.name}`} onClick={() => remove(x.id)}><Trash2 size={17} /></button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="muted">Never miss a form last date or exam. Tap <b>Add my dates</b> on any exam below, and we will remind you before each date.</p>
      )}
      {adding && <ExamDatesDialog onClose={() => setAdding(false)} />}
    </section>
  );
}
