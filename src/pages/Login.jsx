import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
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
    <div className="auth">
      <aside className="auth-side">
        <h2>Your next interview is waiting</h2>
        <p>Track every application and interview in one place.</p>
      </aside>
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Log in</h1>
        <p className="muted-dark">Log in to apply for jobs and track interviews.</p>
        {!configured && <NotSetUp />}
        <Input label="Email" type="email" autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <p className="forgot"><Link to="/reset-password">Forgot password?</Link></p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="center">New here? <Link to="/register" state={state}>Create an account</Link></p>
      </form>
    </div>
  );
}
