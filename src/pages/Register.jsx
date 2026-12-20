import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BriefcaseBusiness, CalendarCheck2, Check, FileText, Lock, Mail, MailCheck, MapPin, Phone, ShieldCheck, BookOpen, UserRound, UserRoundPlus } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import Input from '../components/Input';
import { FREE_APPLICATIONS, SUBSCRIPTION_ENABLED } from '../config';
import { useAuth } from '../context/AuthContext';
import { cities } from '../data/jobs';
import { checkResume, emailRegistered } from '../lib/api';
import NotSetUp from '../components/NotSetUp';
import { checkAccount, checkEducation, checkPassword, PASSING_YEARS, QUALIFICATIONS } from '../lib/validate';

// 0 to 3: length plus a mix of letters, numbers and symbols.
function strength(pw) {
  if (!pw) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(pw)).length;
  if (pw.length < 6) return 1;
  return pw.length >= 10 && kinds >= 3 ? 3 : kinds >= 2 ? 2 : 1;
}
const STRENGTH = ['', 'Weak', 'Okay', 'Strong'];

const EMPTY = { name: '', email: '', mobile: '', password: '', confirm: '', qualification: '', college: '', passoutYear: '', city: '', skills: '', resume: null };

export default function Register() {
  const { register, notify, configured } = useAuth();
  const [busy, setBusy] = useState(false);
  const [confirmFor, setConfirmFor] = useState('');
  const { state } = useLocation();
  const [step, setStep] = useState(1);
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [fail, setFail] = useState('');

  const bind = (name, clean = (v) => v) => ({
    name, value: f[name], error: errors[name],
    onChange: (e) => {
      setF({ ...f, [name]: clean(e.target.value) });
      if (errors[name]) setErrors({ ...errors, [name]: '' });
    },
  });
  const pickResume = (e) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    try {
      setF((old) => ({ ...old, resume: checkResume(file) }));
      setErrors((old) => ({ ...old, resume: '' }));
    } catch (err) { setErrors((old) => ({ ...old, resume: err.message })); }
    input.value = '';
  };
  const digits = (v) => v.replace(/\D/g, '');

  const submit = async (e) => {
    e.preventDefault();
    const found = step === 1 ? { ...checkAccount(f), ...checkPassword(f) } : checkEducation(f);
    setErrors(found);
    setFail('');
    const form = e.currentTarget;
    const first = Object.keys(found)[0];
    if (first) return form.elements[first]?.focus();
    if (step === 1) {
      // Stop here if the email already has an account, instead of failing at the very end.
      setBusy(true);
      const taken = await emailRegistered(f.email);
      setBusy(false);
      if (taken) {
        setErrors({ email: 'This email is already registered. Please log in, or use “Forgot password” if you do not remember it.' });
        return form.elements.email?.focus();
      }
      return setStep(2);
    }
    setBusy(true);
    try {
      const { resume, ...form } = f;
      const r = await register(form, resume);
      if (r.needsConfirm) { setConfirmFor(f.email.trim()); return; }
      notify(r.resumeError ? `Account created. Resume not saved: ${r.resumeError}` : (SUBSCRIPTION_ENABLED ? `Welcome! You have ${FREE_APPLICATIONS} free applications` : 'Welcome! Apply to as many jobs as you like'));
    } catch (err) { setFail(err.message); }
    setBusy(false);
  };

  return (
    <AuthShell
      icon={confirmFor ? MailCheck : UserRoundPlus}
      title={confirmFor ? 'Check your email' : 'Create your account'}
      subtitle={confirmFor ? 'One last step to start applying.' : 'It takes 2 minutes. No fees for live jobs.'}
    >
      {!confirmFor && (
        <p className="auth2-perks">
          <span><BriefcaseBusiness size={14} />{SUBSCRIPTION_ENABLED ? `${FREE_APPLICATIONS} free applications` : 'Unlimited applications'}</span>
          <span><CalendarCheck2 size={14} />Interview tracker</span>
          <span><BookOpen size={14} />Interview practice</span>
        </p>
      )}
      {confirmFor ? (
        <div className="auth2-form auth2-done">
          <p className="sent">We sent a link to <b>{confirmFor}</b>. Open it to confirm your account, then log in.</p>
          {f.resume && <p className="muted">Add your resume from your profile after you log in.</p>}
          <Link className="btn block" to="/login" state={state}>Go to log in</Link>
        </div>
      ) : (
      <form className="auth2-form" onSubmit={submit} noValidate style={{ marginTop: 14 }}>
        {!configured && <NotSetUp />}
        <ol className="auth2-steps" aria-label={`Step ${step} of 2`}>
          <li className={step === 1 ? 'on' : 'done'} aria-current={step === 1 ? 'step' : undefined}><b>{step === 1 ? 1 : <Check size={15} />}</b><span>Your details</span></li>
          <li className={step === 2 ? 'on' : ''} aria-current={step === 2 ? 'step' : undefined}><b>2</b><span>Education</span></li>
        </ol>
        {step === 1 ? (
          <>
            <Input label="Full name" icon={UserRound} autoComplete="name" placeholder="As on your marksheet" {...bind('name')} />
            <Input label="Email" icon={Mail} type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" {...bind('email')} />
            <Input label="Mobile number" icon={Phone} inputMode="numeric" maxLength={10} autoComplete="tel-national" placeholder="10-digit number" {...bind('mobile', digits)} />
            <Input label="Password" icon={Lock} type="password" autoComplete="new-password" hint="At least 6 characters" {...bind('password')}>
              {f.password && (
                <>
                  <div className={`pw-meter s${strength(f.password)}`} aria-hidden="true"><i /><i /><i /></div>
                  <span className="pw-label" aria-live="polite">Password strength: {STRENGTH[strength(f.password)]}</span>
                </>
              )}
            </Input>
            <Input label="Confirm password" icon={Lock} type="password" autoComplete="new-password" {...bind('confirm')} />
            <button className="btn block" key="next" disabled={busy}>{busy ? 'Checking…' : 'Continue'}</button>
            {errors.email?.startsWith('This email is already registered') && (
              <Link className="btn ghost block taken-login" to="/login" state={state}>Log in instead</Link>
            )}
          </>
        ) : (
          <>
            <Input label="Qualification" options={QUALIFICATIONS} {...bind('qualification')} />
            <Input label="College or school (optional)" {...bind('college')} />
            <Input label="Passing year" options={PASSING_YEARS} {...bind('passoutYear')} />
            <Input label="City" icon={MapPin} list="reg-cities" placeholder="For example Pune" {...bind('city')} />
            <datalist id="reg-cities">{cities.filter((c) => c !== 'Remote').map((c) => <option key={c} value={c} />)}</datalist>
            <Input label="Skills (optional)" hint="Separate with commas, for example: Excel, Java" {...bind('skills')} />
            <div className="field">Resume
              <label className={`file-pick ${f.resume ? 'has-file' : ''}`}>
                <FileText size={20} /><span>{f.resume ? f.resume.name : 'Upload PDF or Word file'}</span><b>{f.resume ? 'Change' : 'Choose'}</b>
                <input type="file" accept=".pdf,.doc,.docx" onChange={pickResume} className="sr" aria-describedby="resume-hint" />
              </label>
              <small id="resume-hint" className={errors.resume ? 'error' : 'hint'}>{errors.resume || 'Add it once and apply to jobs in one tap. You can also add it later.'}</small>
            </div>
            {fail && <p className="error" role="alert">{fail}</p>}
            <div className="actions two">
              <button type="button" className="btn ghost" onClick={() => { setStep(1); setFail(''); }}>Back</button>
              <button className="btn" key="create" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
            </div>
          </>
        )}
        {/*<p className="auth2-or">Already have an account?</p>
        <Link className="btn ghost auth2-alt" to="/login" state={state}>Log in</Link> */}
      </form>
      )}
      <p className="auth2-legal">By creating an account you agree to our <Link to="/privacy" target="_blank">Privacy Policy</Link>.</p>
      <p className="auth2-safe"><ShieldCheck size={16} />Your resume and details stay private.</p>
    </AuthShell>
  );
}
