import { APP_NAME } from '../config';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Lock, LogIn, Mail, ShieldCheck } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import Input from '../components/Input';
import NotSetUp from '../components/NotSetUp';
import { useAuth } from '../context/AuthContext';
import { EMAIL_RE } from '../lib/validate';

export default function Login() {
  const { login, notify, configured } = useAuth();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim()) || !password) return setError('Enter your email and password.');
    setBusy(true);
    setError('');
    try { await login(email, password); notify('You are logged in'); } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <AuthShell icon={LogIn} title="Welcome back" subtitle="Log in to apply for jobs and track your interviews.">
      <form className="auth2-form" onSubmit={submit} noValidate>
        {!configured && <NotSetUp />}
        <Input label="Email" icon={Mail} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" icon={Lock} type="password" autoComplete="current-password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="auth2-row">
          <span />
          <Link to="/reset-password">Forgot password?</Link>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="auth2-or">New to {APP_NAME}?</p>
        <Link className="btn ghost auth2-alt" to="/register" state={state}>Create a free account</Link>
      </form>
      <p className="auth2-safe"><ShieldCheck size={16} />Your resume and details stay private.</p>
    </AuthShell>
  );
}
