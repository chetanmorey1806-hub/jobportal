import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';
import { EMAIL_RE } from '../lib/validate';

// Step 1: ask for the email. Step 2: the emailed link opens this page signed in, so a new password can be set.
export default function ResetPassword() {
  const { user, loading, sendReset, setPassword, notify } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPw] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (e, task) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try { await task(); } catch (err) { setError(err.message); }
    setBusy(false);
  };

  // The emailed link signs the student in and comes back with ?step=new.
  const fromLink = params.get('step') === 'new' && user;
  if (params.get('step') === 'new' && loading) return <p className="empty" role="status">Loading…</p>;

  return (
    <div className="auth">
      {fromLink ? (
        <form className="card auth-card" noValidate onSubmit={(e) => run(e, async () => {
          if (password.length < 6) throw new Error('Use at least 6 characters.');
          await setPassword(password);
          notify('Password changed');
          navigate('/', { replace: true });
        })}>
          <h1>Set a new password</h1>
          <Input label="New password" type="password" autoComplete="new-password" hint="At least 6 characters" value={password} onChange={(e) => setPw(e.target.value)} />
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn block" disabled={busy}>Save password</button>
        </form>
      ) : (
        <form className="card auth-card" noValidate onSubmit={(e) => run(e, async () => {
          if (!EMAIL_RE.test(email.trim())) throw new Error('Enter a valid email.');
          await sendReset(email);
          setSent(true);
        })}>
          <h1>Forgot password</h1>
          {sent ? (
            <p className="sent">If an account uses <b>{email}</b>, we have emailed a link to set a new password. Open it on this device.</p>
          ) : (
            <>
              <p className="muted-dark">We will email you a link to set a new password.</p>
              <Input label="Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              {error && <p className="error" role="alert">{error}</p>}
              <button className="btn block" disabled={busy}>{busy ? 'Sending…' : 'Send link'}</button>
            </>
          )}
          <p className="center"><Link to="/login">Back to log in</Link></p>
        </form>
      )}
    </div>
  );
}
