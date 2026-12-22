import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Profile switch: companies on JobNexa24 may find this student and invite them to apply.
export default function OpenToCompanies() {
  const { user, setOpenToCompanies, notify } = useAuth();
  const [busy, setBusy] = useState(false);
  const toggle = async (e) => {
    const on = e.target.checked;
    setBusy(true);
    try {
      await setOpenToCompanies(on);
      notify(on ? 'Companies can now find you and invite you to apply.' : 'Companies can no longer find you.');
    } catch (err) {
      notify(/open_to_companies/.test(err.message) ? 'This is not set up yet. Please try later.' : err.message);
    }
    setBusy(false);
  };
  return (
    <div className="card open-card">
      <span className="reg-ic"><Building2 size={22} /></span>
      <div>
        <b>Let companies find me</b>
        <small>Companies see your first name, education, city and skills, and can invite you to apply. Your phone, email and resume go to a company only when you apply.</small>
      </div>
      <label className="pj-switch" aria-label="Let companies find me">
        <input type="checkbox" checked={Boolean(user.openToCompanies)} disabled={busy} onChange={toggle} />
        <span className="pj-switch-ui" aria-hidden="true" />
      </label>
    </div>
  );
}
