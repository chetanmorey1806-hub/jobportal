import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Flag, OctagonAlert, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { reportJob } from '../lib/api';
import { SAFETY_TIPS, scamSigns } from '../lib/scam';
import Dialog from './Dialog';

export const REASONS = [
  ['money', 'They asked me for money'],
  ['fake', 'The job or company looks fake'],
  ['contact', 'Wrong phone number, address or details'],
  ['closed', 'The job is already filled'],
  ['other', 'Something else'],
];

function ReportDialog({ job, onClose }) {
  const { notify } = useAuth();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!reason) return setError('Choose a reason.');
    if (reason === 'other' && details.trim().length < 5) return setError('Tell us what is wrong with this job.');
    setBusy(true); setError('');
    try {
      await reportJob(job, reason, details.trim());
      notify('Thank you. Our team will check this job.');
      onClose();
    } catch (err) { setError(err.message); setBusy(false); }
    return undefined;
  };
  return (
    <Dialog title="Report this job" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <p className="apply-job"><strong>{job.title}</strong><br />{job.company}</p>
        <fieldset className="rp-set">
          <legend>What is wrong?</legend>
          {REASONS.map(([v, text]) => (
            <label key={v} className={reason === v ? 'on' : ''}>
              <input type="radio" name="report-reason" value={v} checked={reason === v} onChange={() => { setReason(v); setError(''); }} />{text}
            </label>
          ))}
        </fieldset>
        <label className="field">{reason === 'other' ? 'Details' : 'Details (optional)'}
          <textarea rows={3} maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="For example: they asked for ₹500 on this number" />
        </label>
        <p className="hint">Only the JobNexa24 team sees your name. The company does not.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block" disabled={busy}>{busy ? 'Sending…' : 'Send report'}</button>
      </form>
    </Dialog>
  );
}

// Safety note with the report button, shown on every job. `text` is the job description:
// when it has warning signs of a fake job, a red box lists them first.
export default function ReportJob({ job, text = '' }) {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const signs = scamSigns(`${job.title} ${job.salary || ''} ${text}`);
  return (
    <>
    {signs.length > 0 && (
      <div className="scam-box" role="note">
        <OctagonAlert size={22} aria-hidden="true" />
        <div>
          <b>Be careful: this job shows signs of a scam</b>
          <ul>{signs.map((s) => <li key={s}>{s}</li>)}</ul>
          <p>Do not pay any money or share an OTP. If they ask, report the job.</p>
        </div>
      </div>
    )}
    <div className="rp-box">
      <ShieldAlert size={20} aria-hidden="true" />
      <p>Stay safe: never pay anyone to get a job or an interview.</p>
      {loading || user?.role === 'employer' ? null : user
        ? <button type="button" className="linkish danger" onClick={() => setOpen(true)}><Flag size={15} />Report this job</button>
        : <Link className="linkish danger" to="/login" state={{ from: loc.pathname + loc.search }}><Flag size={15} />Log in to report</Link>}
    </div>
    <details className="safe-tips">
      <summary>How to spot a fake job: 6 tips</summary>
      <ol>{SAFETY_TIPS.map((t) => <li key={t}>{t}</li>)}</ol>
    </details>
    {open && <ReportDialog job={job} onClose={() => setOpen(false)} />}
    </>
  );
}
