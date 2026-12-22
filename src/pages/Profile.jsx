import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Crown, FileText, LogOut, WandSparkles } from 'lucide-react';
import Input from '../components/Input';
import ProfileProgress from '../components/ProfileProgress';
import InviteCard from '../components/InviteCard';
import OpenToCompanies from '../components/OpenToCompanies';
import { useLang } from '../i18n';
import { FREE_APPLICATIONS, SUBSCRIPTION_ENABLED } from '../config';
import { useAuth } from '../context/AuthContext';
import { checkAccount, checkEducation, PASSING_YEARS, QUALIFICATIONS } from '../lib/validate';

const FIELDS = ['name', 'email', 'mobile', 'qualification', 'college', 'passoutYear', 'city', 'skills'];

export default function Profile() {
  const { user, premium, freeLeft, updateProfile, uploadResume, resumeLink, logout, notify } = useAuth();
  const { t } = useLang();
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [f, setF] = useState(() => Object.fromEntries(FIELDS.map((k) => [k, user[k] || ''])));
  const [errors, setErrors] = useState({});
  const [fail, setFail] = useState('');

  const bind = (name) => ({ name, value: f[name], error: errors[name], onChange: (e) => setF({ ...f, [name]: e.target.value }) });

  const save = async (e) => {
    e.preventDefault();
    const found = { ...checkAccount(f), ...checkEducation(f) };
    setErrors(found);
    setFail('');
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const emailSent = await updateProfile(f);
      notify(emailSent ? t('prof.emailSent') : t('prof.saved'));
    } catch (err) { setFail(err.message); }
    setBusy(false);
  };

  // Signed link valid for 5 minutes. The tab opens first so phone browsers do not block it.
  const openResume = async (path) => {
    const tab = window.open('', '_blank');
    try { const url = await resumeLink(path); if (tab) tab.location.href = url; else window.location.href = url; } catch (err) { tab?.close(); notify(err.message); }
  };

  const pick = async (e) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    setUploading(true);
    try { await uploadResume(file); notify(t('prof.resumeSaved')); } catch (err) { notify(err.message); }
    setUploading(false);
    input.value = '';
  };

  return (
    <>
    <div className="band"><div className="wrap narrow"><h1>{t('prof.title')}</h1><p>{t('prof.sub')}</p></div></div>
    <div className="wrap narrow lift">
      <ProfileProgress user={user} />
      {user.regNo && (
        <div className="card reg-card">
          <span className="reg-ic"><BadgeCheck size={22} /></span>
          <p>
            <span>Registration number</span>
            <b>{user.regNo}</b>
          </p>
          <span className="reg-free">Unlimited applications</span>
        </div>
      )}

      <OpenToCompanies />
      <InviteCard />

      {SUBSCRIPTION_ENABLED && (
        <div className="card plan-row">
          <Crown size={22} color="#FFD700" fill="#FFD700" strokeWidth={2} />
          <p>
            <b>{premium ? t('plan.premiumPlan') : t('prof.freePlan')}</b>
            <span>{premium ? t('prof.unlimited') : t('prof.freeLeft', { n: freeLeft, total: FREE_APPLICATIONS })}</span>
          </p>
          <Link to="/subscription">{premium ? t('prof.view') : t('prof.upgrade')}</Link>
        </div>
      )}

      <div className="card pad">
        <h2>{t('prof.resume')}</h2>
        <label className="file-pick">
          <FileText size={20} /><span>{uploading ? t('prof.uploading') : user.resume ? user.resume.name : t('prof.uploadPdf')}</span><b>{user.resume ? t('prof.change') : t('prof.choose')}</b>
          <input type="file" accept=".pdf,.doc,.docx" onChange={pick} className="sr" disabled={uploading} />
        </label>
        {user.resume && <button type="button" className="text-link dl" onClick={() => openResume(user.resume.path)}>{t('prof.viewResume')}</button>}
        <Link to="/resume" className="text-link rb-link"><WandSparkles size={16} />{t('prof.build')}</Link>
      </div>

      <form className="card pad" onSubmit={save} noValidate>
        <h2>{t('prof.details')}</h2>
        <div className="form-grid">
          <Input label={t('pp.f.name')} {...bind('name')} />
          <Input label={t('pp.f.email')} type="email" {...bind('email')} />
          <Input label={t('pp.f.mobile')} inputMode="numeric" maxLength={10} {...bind('mobile')} />
          <Input label={t('pp.f.city')} {...bind('city')} />
          <Input label={t('pp.f.qualification')} options={QUALIFICATIONS} {...bind('qualification')} />
          <Input label={t('pp.f.passoutYear')} options={PASSING_YEARS} {...bind('passoutYear')} />
          <Input label={t('pp.f.college')} {...bind('college')} />
          <Input label={t('pp.f.skills')} {...bind('skills')} />
        </div>
        {fail && <p className="error" role="alert">{fail}</p>}
        <button className="btn" disabled={busy}>{busy ? t('prof.saving') : t('prof.save')}</button>
      </form>
      <button type="button" className="btn ghost logout" onClick={async () => { await logout(); window.location.assign('/'); }}><LogOut size={18} />{t('auth.logout')}</button>
      <p className="legal-links"><Link to="/privacy">Privacy Policy</Link><Link to="/delete-account">Delete account</Link></p>
    </div>
    </>
  );
}
