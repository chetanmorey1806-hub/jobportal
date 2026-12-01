import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Input from '../components/Input';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, notify } = useAuth();
  const { state } = useLocation();
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!id.trim() || !password) return setError('Enter your email or mobile, and your password.');
    try { login(id, password); notify('You are logged in'); } catch (err) { setError(err.message); }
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
        <Input label="Email or mobile number" autoComplete="username" value={id} onChange={(e) => setId(e.target.value)} />
        <Input label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block">Log in</button>
        <p className="center">New here? <Link to="/register" state={state}>Create an account</Link></p>
      </form>
    </div>
  );
}
