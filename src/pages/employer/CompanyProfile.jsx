import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Input from '../../components/Input';
import { useAuth } from '../../context/AuthContext';
import { MOBILE_RE } from '../../lib/validate';

// /employer/profile — company name and contact details.
export default function CompanyProfile() {
  const { user, updateEmployer, notify } = useAuth();
  const [f, setF] = useState({ company: user.company, contactName: user.contactName, phone: user.phone, city: user.city, website: user.website, about: user.about });
  const [errors, setErrors] = useState({});
  const [fail, setFail] = useState('');
  const [busy, setBusy] = useState(false);

  const bind = (name, clean = (v) => v) => ({
    name, value: f[name], error: errors[name],
    onChange: (e) => { setF({ ...f, [name]: clean(e.target.value) }); if (errors[name]) setErrors({ ...errors, [name]: '' }); },
  });

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    if (f.company.trim().length < 2) found.company = 'Enter the company name.';
    if (f.contactName.trim().length < 2) found.contactName = 'Enter the contact person.';
    if (!MOBILE_RE.test(f.phone)) found.phone = 'Enter a valid 10-digit mobile number.';
    if (f.website.trim() && !/^https?:\/\/\S+\.\S+/.test(f.website.trim())) found.website = 'Start with https://';
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setFail('');
    try { await updateEmployer(f); notify('Company details saved'); } catch (err) { setFail(err.message); }
    setBusy(false);
  };

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div>
            <Link className="band-back" to="/employer"><ArrowLeft size={17} />Dashboard</Link>
            <h1>Company details</h1>
            <p>{user.email}</p>
          </div>
        </div>
      </div>
      <div className="wrap lift narrow">
        <form className="card pj-form" onSubmit={submit} noValidate>
          <Input label="Company name" maxLength={120} hint="Shown on your jobs. New jobs and edits use the new name." {...bind('company')} />
          <Input label="Contact person" maxLength={80} {...bind('contactName')} />
          <Input label="Mobile number" inputMode="numeric" maxLength={10} {...bind('phone', (v) => v.replace(/\D/g, ''))} />
          <Input label="City" maxLength={60} {...bind('city')} />
          <Input label="Website (optional)" type="url" maxLength={200} {...bind('website')} />
          <div className="field">
            <label htmlFor="cp-about">About the company (optional)</label>
            <textarea id="cp-about" rows={4} maxLength={1000} {...bind('about')} />
          </div>
          {fail && <p className="error" role="alert">{fail}</p>}
          <button className="btn block" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </form>
        <p className="legal-links"><Link to="/privacy">Privacy Policy</Link><Link to="/delete-account">Delete account</Link></p>
      </div>
    </>
  );
}
