import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, ClipboardCheck, Globe, Lock, Mail, MailCheck, MapPin, Megaphone, Phone, ShieldCheck, UserRound, UsersRound } from 'lucide-react';
import AuthShell from '../../components/AuthShell';
import Input from '../../components/Input';
import NotSetUp from '../../components/NotSetUp';
import { useAuth } from '../../context/AuthContext';
import { emailRegistered } from '../../lib/api';
import { EMAIL_RE, MOBILE_RE } from '../../lib/validate';

export const EMPLOYER_POINTS = [
  [Megaphone, 'Post vacancies and reach active job seekers'],
  [UsersRound, 'See every applicant with registration number and resume'],
  [ClipboardCheck, 'Shortlist, call for interview and select in one place'],
  [ShieldCheck, 'Every job is checked by JobNexa24 before it goes live'],
];

const EMPTY = { company: '', contactName: '', email: '', phone: '', city: '', website: '', password: '', confirm: '' };

function checkForm(f) {
  const e = {};
  if (f.company.trim().length < 2) e.company = 'Enter the company name.';
  if (f.contactName.trim().length < 2) e.contactName = 'Enter the name of the person we can contact.';
  if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email.';
  if (!MOBILE_RE.test(f.phone)) e.phone = 'Enter a valid 10-digit mobile number.';
  if (f.city.trim().length < 2) e.city = 'Enter the city.';
  if (f.website.trim() && !/^https?:\/\/\S+\.\S+/.test(f.website.trim())) e.website = 'Start with https://, for example https://yourcompany.com';
  if (f.password.length < 6) e.password = 'Use at least 6 characters.';
  else if (f.confirm !== f.password) e.confirm = 'Passwords do not match.';
  return e;
}

export default function EmployerRegister() {
  const { registerEmployer, notify, configured } = useAuth();
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [fail, setFail] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmFor, setConfirmFor] = useState('');

  const bind = (name, clean = (v) => v) => ({
    name, value: f[name], error: errors[name],
    onChange: (e) => {
      setF({ ...f, [name]: clean(e.target.value) });
      if (errors[name]) setErrors({ ...errors, [name]: '' });
    },
  });

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const found = checkForm(f);
    setErrors(found);
    setFail('');
    const first = Object.keys(found)[0];
    if (first) return form.elements[first]?.focus();
    setBusy(true);
    if (await emailRegistered(f.email)) {
      setBusy(false);
      setErrors({ email: 'This email is already registered. Log in instead, or use a different email for the company.' });
      return form.elements.email?.focus();
    }
    try {
      const r = await registerEmployer(f);
      if (r.needsConfirm) setConfirmFor(f.email.trim());
      else notify('Company account created. Post your first job.');
    } catch (err) { setFail(err.message); }
    setBusy(false);
  };

  return (
    <AuthShell
      icon={confirmFor ? MailCheck : Building2}
      title={confirmFor ? 'Check your email' : 'Register your company'}
      subtitle={confirmFor ? 'One last step before you post jobs.' : 'Post jobs and hire students.'}
      heading="Hire freshers and students from across Maharashtra"
      points={EMPLOYER_POINTS}
    >
      {confirmFor ? (
        <div className="auth2-form auth2-done">
          <p className="sent">We sent a link to <b>{confirmFor}</b>. Open it to confirm the account, then log in.</p>
          <Link className="btn block" to="/login" state={{ from: '/employer' }}>Go to log in</Link>
        </div>
      ) : (
        <form className="auth2-form" onSubmit={submit} noValidate>
          {!configured && <NotSetUp />}
          <Input label="Company name" icon={Building2} autoComplete="organization" placeholder="As it should appear on jobs" {...bind('company')} />
          <Input label="Contact person" icon={UserRound} autoComplete="name" placeholder="HR or owner name" {...bind('contactName')} />
          <Input label="Work email" icon={Mail} type="email" inputMode="email" autoComplete="email" placeholder="hr@yourcompany.com" hint="Applications are emailed here." {...bind('email')} />
          <Input label="Mobile number" icon={Phone} inputMode="numeric" maxLength={10} autoComplete="tel-national" placeholder="10-digit number" {...bind('phone', (v) => v.replace(/\D/g, ''))} />
          <Input label="City" icon={MapPin} placeholder="For example Pune" {...bind('city')} />
          <Input label="Website (optional)" icon={Globe} type="url" placeholder="https://yourcompany.com" {...bind('website')} />
          <Input label="Password" icon={Lock} type="password" autoComplete="new-password" hint="At least 6 characters" {...bind('password')} />
          <Input label="Confirm password" icon={Lock} type="password" autoComplete="new-password" {...bind('confirm')} />
          {fail && <p className="error" role="alert">{fail}</p>}
          <button className="btn block" disabled={busy}>{busy ? 'Creating…' : 'Create company account'}</button>
          {errors.email?.startsWith('This email is already registered') && (
            <Link className="btn ghost block taken-login" to="/login" state={{ from: '/employer' }}>Log in instead</Link>
          )}
          <p className="auth2-or">Already registered?</p>
          <Link className="btn ghost auth2-alt" to="/login" state={{ from: '/employer' }}>Company log in</Link>
        </form>
      )}
      <p className="auth2-legal">By creating an account you agree to our <Link to="/privacy" target="_blank">Privacy Policy</Link>.</p>
      <p className="auth2-safe"><ShieldCheck size={16} />Looking for a job? <Link to="/register">Create a student account</Link></p>
    </AuthShell>
  );
}
