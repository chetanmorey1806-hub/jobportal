import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatTime, friendlyDate, isPast, toKey } from '../lib/dates';
import { checkWhen } from '../lib/interviews';
import CompanyLogo from './CompanyLogo';
import { TrackPanel } from './AppTracker';

// A real job the student applied to; the student enters the date the company gave them.
export default function TrackedCard({ item }) {
  const { setInterview, untrackJob, notify } = useAuth();
  const { job, interviewDate, interviewTime } = item;
  const [edit, setEdit] = useState(false);
  const [date, setDate] = useState(interviewDate || '');
  const [time, setTime] = useState(interviewTime || '');
  const [errors, setErrors] = useState({});

  const run = (fn, text) => { try { fn(); setEdit(false); notify(text); } catch (e) { notify(e.message); } };
  const save = (e) => {
    e.preventDefault();
    const found = checkWhen(date, time);
    setErrors(found);
    if (!Object.keys(found).length) run(() => setInterview(job.id, date, time), 'Interview saved');
  };

  return (
    <article className="card tracked">
      <CompanyLogo name={job.company} />
      <div className="tracked-main">
        <h3>{job.title}</h3>
        <p className="muted-dark">{job.company}, {job.place}</p>
        <p className="muted">Applied on {new Date(item.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
        {interviewDate && !edit && <p><b>{isPast(interviewDate, interviewTime) ? 'Interview was' : 'Interview'}:</b> {friendlyDate(interviewDate)}, {formatTime(interviewTime)}</p>}
        {edit ? (
          <form className="int-form" onSubmit={save} noValidate>
            <label>Date<input type="date" min={toKey(new Date())} value={date} aria-invalid={Boolean(errors.date)} onChange={(e) => { setDate(e.target.value); setErrors({}); }} /></label>
            <label>Time<input type="time" min="06:00" max="22:00" value={time} aria-invalid={Boolean(errors.time)} onChange={(e) => { setTime(e.target.value); setErrors({}); }} /></label>
            {(errors.date || errors.time) && <p className="error int-err" role="alert">{errors.date || errors.time}</p>}
            <div className="actions"><button className="btn">Save</button><button type="button" className="btn ghost" onClick={() => setEdit(false)}>Cancel</button></div>
          </form>
        ) : (
          <div className="actions">
            <button type="button" className="btn ghost" onClick={() => setEdit(true)}>{interviewDate ? 'Change interview' : 'Add interview date'}</button>
            <a className="text-link" href={job.applyUrl} target="_blank" rel="noopener">Open listing<ExternalLink size={15} /></a>
            <button type="button" className="text-link" onClick={() => run(() => untrackJob(job.id), 'Removed')}>Remove</button>
          </div>
        )}
        <TrackPanel jobId={job.id} job={job} interviewDate={interviewDate} />
      </div>
    </article>
  );
}
