import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, FileText, LogOut } from 'lucide-react';
import Input from '../components/Input';
import { FREE_APPLICATIONS } from '../config';
import { useAuth } from '../context/AuthContext';
import { readResume } from '../lib/resume';
import { checkAccount, checkEducation, QUALIFICATIONS } from '../lib/validate';

const FIELDS = ['name', 'email', 'mobile', 'qualification', 'college', 'passoutYear', 'city', 'skills'];

export default function Profile() {
  const { user, premium, freeLeft, updateProfile, logout, notify } = useAuth();
  const [f, setF] = useState(() => Object.fromEntries(FIELDS.map((k) => [k, user[k] || ''])));
  const [errors, setErrors] = useState({});
  const [fail, setFail] = useState('');

  const bind = (name) => ({ name, value: f[name], error: errors[name], onChange: (e) => setF({ ...f, [name]: e.target.value }) });

  const save = (e) => {
    e.preventDefault();
    const found = { ...checkAccount(f), ...checkEducation(f) };
    setErrors(found);
    setFail('');
    if (Object.keys(found).length) return;
    try { updateProfile(f); notify('Profile saved'); } catch (err) { setFail(err.message); }
  };

  const pick = async (e) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    try {
      const resume = await readResume(file);
      updateProfile({ email: user.email, mobile: user.mobile, resume });
      notify('Resume saved');
    } catch (err) { notify(err.message); }
    input.value = '';
  };

  return (
    <>
    <div className="band"><div className="wrap narrow"><h1>My profile</h1><p>Your details and resume</p></div></div>
    <div className="wrap narrow lift">
      <div className="card plan-row">
        <Crown size={22} />
        <p><b>{premium ? 'Premium plan' : 'Free plan'}</b><span>{premium ? 'Unlimited applications' : `${freeLeft} of ${FREE_APPLICATIONS} free applications left`}</span></p>
        <Link to="/subscription">{premium ? 'View' : 'Upgrade'}</Link>
      </div>

      <div className="card pad">
        <h2>Resume</h2>
        <label className="file-pick">
          <FileText size={20} /><span>{user.resume ? user.resume.name : 'Upload PDF or Word file'}</span><b>{user.resume ? 'Change' : 'Choose'}</b>
          <input type="file" accept=".pdf,.doc,.docx" onChange={pick} className="sr" />
        </label>
        {user.resume && <a className="dl" href={user.resume.data} download={user.resume.name}>Download resume</a>}
      </div>

      <form className="card pad" onSubmit={save} noValidate>
        <h2>Details</h2>
        <div className="form-grid">
          <Input label="Full name" {...bind('name')} />
          <Input label="Email" type="email" {...bind('email')} />
          <Input label="Mobile number" inputMode="numeric" maxLength={10} {...bind('mobile')} />
          <Input label="City" {...bind('city')} />
          <Input label="Qualification" options={QUALIFICATIONS} {...bind('qualification')} />
          <Input label="Passing year" inputMode="numeric" maxLength={4} {...bind('passoutYear')} />
          <Input label="College or school" {...bind('college')} />
          <Input label="Skills" {...bind('skills')} />
        </div>
        {fail && <p className="error" role="alert">{fail}</p>}
        <button className="btn">Save changes</button>
      </form>
      <button type="button" className="btn ghost logout" onClick={() => { logout(); window.location.assign('/'); }}><LogOut size={18} />Log out</button>
    </div>
    </>
  );
}
