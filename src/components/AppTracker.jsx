import { useState } from 'react';
import { CalendarClock, Check, NotebookPen, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { daysFromToday, friendlyDate, toKey } from '../lib/dates';

// Where an application stands. 'rejected' is shown apart from the steps.
export const STAGES = [
  ['applied', 'Applied'],
  ['test', 'Test / Round 1'],
  ['interview', 'Interview'],
  ['offer', 'Offer'],
  ['rejected', 'Not selected'],
];
const STEPS = STAGES.filter(([k]) => k !== 'rejected');
// Company jobs on JobNexa24: the company sets the status, so it decides the stage.
const FROM_COMPANY = { applied: 'applied', shortlisted: 'test', interview: 'interview', selected: 'offer', rejected: 'rejected' };

export function stageOf(user, { jobId, companyStatus, interviewDate }) {
  if (companyStatus) return FROM_COMPANY[companyStatus] || 'applied';
  return user?.prep?.apps?.[jobId]?.stage || (interviewDate ? 'interview' : 'applied');
}

function dueText(key) {
  const n = daysFromToday(key);
  if (n < 0) return `${friendlyDate(key)} (passed)`;
  if (n <= 1) return friendlyDate(key);
  return `${friendlyDate(key)} · in ${n} days`;
}

// Steps, stage picker, next date and note under one applied job.
export function TrackPanel({ jobId, job, companyStatus, interviewDate }) {
  const { user, setAppTrack, notify } = useAuth();
  const own = user?.prep?.apps?.[jobId] || {};
  const stage = stageOf(user, { jobId, companyStatus, interviewDate });
  const [edit, setEdit] = useState(false);
  const [note, setNote] = useState(own.note || '');
  const [next, setNext] = useState(own.next || '');

  const save = (patch, text) => {
    try { setAppTrack(jobId, { title: job.title?.slice(0, 120), company: job.company?.slice(0, 80), ...patch }); if (text) notify(text); } catch (e) { notify(e.message); }
  };
  const submit = (e) => {
    e.preventDefault();
    save({ note: note.trim(), next }, 'Saved');
    setEdit(false);
  };
  const at = STEPS.findIndex(([k]) => k === stage);

  return (
    <div className="trk">
      <ol className={`trk-steps${stage === 'rejected' ? ' out' : ''}`} aria-label="Application progress">
        {STEPS.map(([k, label], i) => (
          <li key={k} className={i < at || stage === 'offer' ? 'done' : i === at ? 'now' : ''} aria-current={i === at ? 'step' : undefined}>
            <span>{i < at || (stage === 'offer' && i === at) ? <Check size={12} strokeWidth={3} /> : i + 1}</span>{label}
          </li>
        ))}
      </ol>
      {stage === 'rejected' && <p className="trk-out"><X size={15} />Not selected this time. Every interview is practice for the next one.</p>}

      <div className="trk-row">
        {companyStatus ? (
          <p className="muted trk-by">The company updates this status.</p>
        ) : (
          <label className="trk-stage">Stage
            <select value={stage} onChange={(e) => save({ stage: e.target.value }, 'Stage updated')}>
              {STAGES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
        )}
        {!edit && <button type="button" className="text-link" onClick={() => setEdit(true)}><NotebookPen size={15} />{own.note || own.next ? 'Edit note' : 'Add note or next date'}</button>}
      </div>

      {!edit && own.next && <p className={`trk-next${daysFromToday(own.next) < 0 ? ' past' : ''}`}><CalendarClock size={15} /><b>Next step:</b> {dueText(own.next)}</p>}
      {!edit && own.note && <p className="trk-note">{own.note}</p>}

      {edit && (
        <form className="trk-form" onSubmit={submit}>
          <label>Next step date <small>(test, call back, documents…)</small>
            <input type="date" min={toKey(new Date())} value={next} onChange={(e) => setNext(e.target.value)} />
          </label>
          <label>Note <small>(only you can see this)</small>
            <textarea rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: HR Priya called, aptitude test on Monday, carry 2 photos" />
          </label>
          <div className="actions">
            <button className="btn">Save</button>
            <button type="button" className="btn ghost" onClick={() => { setEdit(false); setNote(own.note || ''); setNext(own.next || ''); }}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
