import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText } from 'lucide-react';
import Input from '../components/Input';
import { FREE_APPLICATIONS } from '../config';
import { useAuth } from '../context/AuthContext';
import { cities } from '../data/jobs';
import { checkResume } from '../lib/api';
import NotSetUp from '../components/NotSetUp';
import { checkAccount, checkEducation, checkPassword, QUALIFICATIONS } from '../lib/validate';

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
    const first = Object.keys(found)[0];
    if (first) return e.currentTarget.elements[first]?.focus();
    if (step === 1) return setStep(2);
    setBusy(true);
    try {
      const { resume, ...form } = f;
      const r = await register(form, resume);
      if (r.needsConfirm) { setConfirmFor(f.email.trim()); return; }
      notify(r.resumeError ? `Account created. Resume not saved: ${r.resumeError}` : `Welcome! You have ${FREE_APPLICATIONS} free applications`);
    } catch (err) { setFail(err.message); }
    setBusy(false);
  };

  return (
    <div className="auth">
      <aside className="auth-side">
        <h2>Start with {FREE_APPLICATIONS} free applications</h2>
        <p>Track your applications and interviews in one place.</p>
      </aside>
      {confirmFor ? (
        <div className="card auth-card">
          <h1>Check your email</h1>
          <p className="sent">We sent a link to <b>{confirmFor}</b>. Open it to confirm your account, then log in.</p>
          {f.resume && <p className="muted">Add your resume from your profile after you log in.</p>}
          <Link className="btn block" to="/login" state={state}>Go to log in</Link>
        </div>
      ) : (
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Create your account</h1>
        {!configured && <NotSetUp />}
        <p className="muted-dark">Step {step} of 2: {step === 1 ? 'your details' : 'your education'}</p>
        <div className="steps" aria-hidden="true"><i className="on" /><i className={step === 2 ? 'on' : ''} /></div>
        {step === 1 ? (
          <>
            <Input label="Full name" autoComplete="name" {...bind('name')} />
            <Input label="Email" type="email" autoComplete="email" {...bind('email')} />
            <Input label="Mobile number" inputMode="numeric" maxLength={10} autoComplete="tel-national" {...bind('mobile', digits)} />
            <Input label="Password" type="password" autoComplete="new-password" hint="At least 6 characters" {...bind('password')} />
            <Input label="Confirm password" type="password" autoComplete="new-password" {...bind('confirm')} />
            <button className="btn block" key="next">Continue</button>
          </>
        ) : (
          <>
            <Input label="Qualification" options={QUALIFICATIONS} {...bind('qualification')} />
            <Input label="College or school (optional)" {...bind('college')} />
            <Input label="Passing year" inputMode="numeric" maxLength={4} {...bind('passoutYear', digits)} />
            <Input label="City" list="reg-cities" {...bind('city')} />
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
        <p className="center">Already registered? <Link to="/login" state={state}>Log in</Link></p>
      </form>
      )}
    </div>
  );
}
