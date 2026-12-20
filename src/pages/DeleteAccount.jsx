import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, LogIn, Mail, Trash2 } from 'lucide-react';
import Input from '../components/Input';
import { SUPPORT_EMAIL } from '../config';
import { useAuth } from '../context/AuthContext';

const MAIL = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Delete my JobNexa24 account')}&body=${encodeURIComponent('Please delete my JobNexa24 account and all my data.\n\nMobile number on the account: ')}`;

function DeleteForm({ user, onDone }) {
  const { deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (user.isAdmin) return <p className="notice">This is an admin account, so it cannot be deleted here.</p>;
  const submit = async (e) => {
    e.preventDefault();
    if (!password) return setError('Enter your password.');
    if (!sure) return setError('Tick the box to confirm.');
    setBusy(true); setError('');
    try { await deleteAccount(password); onDone(); } catch (err) { setError(err.message); setBusy(false); }
    return undefined;
  };
  return (
    <form onSubmit={submit} noValidate>
      <p>You are logged in as <b>{user.email}</b>.</p>
      <Input label="Your password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <label className="nt-check"><input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} /><span>I understand that my account and data will be deleted forever.</span></label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn danger" disabled={busy}><Trash2 size={18} />{busy ? 'Deleting…' : 'Delete my account'}</button>
    </form>
  );
}

// Public page: Google Play needs a link that works without the app and without logging in.
export default function DeleteAccount() {
  const { user, loading } = useAuth();
  const [done, setDone] = useState(false);
  if (done) {
    return (
      <div className="wrap narrow empty" role="status">
        <CircleCheck size={44} className="empty-ic" />
        <h1>Your account is deleted</h1>
        <p>Your profile, resume and applications are removed from JobNexa24.</p>
        <Link className="btn" to="/">Go to home page</Link>
      </div>
    );
  }
  return (
    <>
      <div className="band"><div className="wrap narrow"><h1>Delete your account</h1><p>Remove your JobNexa24 account and data</p></div></div>
      <div className="wrap narrow lift legal">
        <section className="card pad">
          <h2>Delete it now</h2>
          {loading ? <p className="muted" role="status">Loading…</p> : user ? <DeleteForm user={user} onDone={() => setDone(true)} /> : (
            <>
              <p>Log in, enter your password again and tap “Delete my account”. It is deleted at once.</p>
              <Link className="btn" to="/login" state={{ from: '/delete-account' }}><LogIn size={18} />Log in to delete</Link>
            </>
          )}
        </section>
        <section className="card pad">
          <h2>Cannot log in?</h2>
          <p>Write to us from the email address of your account. We delete the account within 30 days.</p>
          <a className="btn ghost" href={MAIL}><Mail size={18} />Email {SUPPORT_EMAIL}</a>
        </section>
        <section className="card pad">
          <h2>What is deleted</h2>
          <ul>
            <li><b>Students:</b> profile, registration number, resume, job applications, saved jobs, interviews, practice progress, review, job reports, notifications and login history.</li>
            <li><b>Companies:</b> company details, all posted jobs and the applications students sent to them.</li>
          </ul>
          <h2>What may remain</h2>
          <ul>
            <li>Emails already sent to a company or to our team, and resumes a company already downloaded.</li>
            <li>Backup copies, for a short time, until they are replaced.</li>
          </ul>
          <p>This cannot be undone. You can register again later with the same email. Read our <Link to="/privacy">Privacy Policy</Link>.</p>
        </section>
      </div>
    </>
  );
}
