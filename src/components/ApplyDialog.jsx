import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import { FREE_APPLICATIONS, SUBSCRIPTION_DAYS, SUBSCRIPTION_PRICE } from '../config';
import { useAuth } from '../context/AuthContext';
import { formatTime, friendlyDate } from '../lib/dates';
import { readResume } from '../lib/resume';
import { MOBILE_RE } from '../lib/validate';
import Dialog from './Dialog';

export default function ApplyDialog({ job, onClose }) {
  const { user, premium, freeLeft, apply, updateProfile, notify } = useAuth();
  const [mobile, setMobile] = useState(user.mobile);
  const [note, setNote] = useState('');
  const [resume, setResume] = useState(user.resume);
  const [error, setError] = useState('');
  const locked = !premium && freeLeft === 0;

  if (locked) {
    return (
      <Dialog title="Your free applications are used" onClose={onClose}>
        <p>You have used all {FREE_APPLICATIONS} free applications. Subscribe for ₹{SUBSCRIPTION_PRICE} to apply without a limit for {SUBSCRIPTION_DAYS} days.</p>
        <div className="actions">
          <Link className="btn" to="/subscription" state={{ from: `/jobs/${job.id}` }}>Get subscription, ₹{SUBSCRIPTION_PRICE}</Link>
          <button type="button" className="btn ghost" onClick={onClose}>Not now</button>
        </div>
      </Dialog>
    );
  }

  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { setResume(await readResume(file)); setError(''); } catch (err) { setError(err.message); }
    e.target.value = '';
  };

  const submit = (e) => {
    e.preventDefault();
    if (!MOBILE_RE.test(mobile)) return setError('Enter a valid 10-digit mobile number.');
    if (!resume) return setError('Add your resume to apply.');
    try {
      if (resume !== user.resume) updateProfile({ email: user.email, mobile: user.mobile, resume });
      apply(job.id, { mobile, note: note.trim() });
      notify('Application sent');
      onClose();
    } catch (err) { setError(err.message); }
  };

  return (
    <Dialog title="Apply for this job" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <p className="apply-job"><strong>{job.title}</strong><br />{job.company}, {job.city}</p>
        <label className="field">Name<input value={user.name} readOnly /></label>
        <label className="field">Mobile number
          <input inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))} />
        </label>
        <div className="field">Resume
          <label className="file-pick">
            <FileText size={20} /><span>{resume ? resume.name : 'Upload PDF or Word file'}</span><b>{resume ? 'Change' : 'Choose'}</b>
            <input type="file" accept=".pdf,.doc,.docx" onChange={pick} className="sr" />
          </label>
        </div>
        <label className="field">Message to employer (optional)
          <textarea rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <p className="hint">Interview: {friendlyDate(job.interview.date)}, {formatTime(job.interview.time)}.{' '}
          {premium ? 'Premium: unlimited applications.' : `This uses 1 of your ${freeLeft} remaining free applications.`}</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block">Submit application</button>
      </form>
    </Dialog>
  );
}
