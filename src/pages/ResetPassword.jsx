import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, Mail, MailCheck } from 'lucide-react';
import AuthShell from '../components/AuthShell';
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

  if (fromLink) {
    return (
      <AuthShell icon={Lock} title="Set a new password" subtitle="Choose a password you have not used before.">
        <form className="auth2-form" noValidate onSubmit={(e) => run(e, async () => {
          if (password.length < 6) throw new Error('Use at least 6 characters.');
          await setPassword(password);
          notify('Password changed');
          navigate('/', { replace: true });
        })}>
          <Input label="New password" icon={Lock} type="password" autoComplete="new-password" hint="At least 6 characters" value={password} onChange={(e) => setPw(e.target.value)} />
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn block" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
        </form>
      </AuthShell>
    );
  }

  if (sent) {
    return (
      <AuthShell icon={MailCheck} title="Check your email" subtitle="The link to set a new password is on its way.">
        <div className="auth2-form auth2-done">
          <p className="sent">We have sent a link to <b>{email.trim().toLowerCase()}</b>. Open it on this device. It can take a minute, and may land in Spam.</p>
          <button type="button" className="btn ghost block" onClick={() => setSent(false)}>Use a different email</button>
          <Link className="text-link back-login" to="/login"><ArrowLeft size={16} />Back to log in</Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell icon={KeyRound} title="Forgot your password?" subtitle="Enter the email you registered with. We will send you a link to set a new password.">
      <form className="auth2-form" noValidate onSubmit={(e) => run(e, async () => {
        if (!EMAIL_RE.test(email.trim())) throw new Error('Enter a valid email, for example name@gmail.com.');
        await sendReset(email);
        setSent(true);
      })}>
        <Input label="Email" icon={Mail} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com"
          value={email} error={error || undefined} onChange={(e) => { setEmail(e.target.value); setError(''); }} />
        <button className="btn block" disabled={busy}>{busy ? 'Checking…' : 'Send reset link'}</button>
        <Link className="text-link back-login" to="/login"><ArrowLeft size={16} />Back to log in</Link>
      </form>
      {error.startsWith('This email is not registered') && (
        <p className="auth2-safe">New here? <Link to="/register">Create a free account</Link></p>
      )}
    </AuthShell>
  );
}
