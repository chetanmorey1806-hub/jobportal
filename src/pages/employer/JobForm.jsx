import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, MapPin, Video } from 'lucide-react';
import Input from '../../components/Input';
import AiFill, { applyAi } from '../../components/AiFill';
import { useAuth } from '../../context/AuthContext';
import { useJobs } from '../../context/JobsContext';
import { cities } from '../../data/jobs';
import { createPostedJob, getPostedJob, updatePostedJob } from '../../lib/api';
import { QUALIFICATIONS } from '../../lib/validate';

export const JOB_CATEGORIES = ['IT & Software', 'Data & Analytics', 'Customer Support', 'Office & Admin', 'Sales', 'Marketing', 'Accounts & Finance',
  'Banking', 'HR', 'Engineering', 'Manufacturing', 'Healthcare', 'Teaching', 'Design', 'Logistics', 'Operations', 'Other'];
const MODES = ['On-site', 'Hybrid', 'Remote'];
const TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];
const EXP = [['0', 'Fresher (0 years)'], ['1', '1+ year'], ['2', '2+ years'], ['3', '3+ years'], ['5', '5+ years']];

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
const inDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const EMPTY = { title: '', city: '', mode: 'On-site', type: 'Full-time', category: '', minExp: '0', salaryMin: '', salaryMax: '', openings: '1', qualification: '', skills: '', description: '', lastDate: '', officeAddress: '',
  walkin: false, interviewMode: 'walkin', walkinDate: '', walkinFrom: '', walkinTo: '', walkinVenue: '' };

const fromJob = (j) => ({
  title: j.title, company: j.company, city: j.city, mode: j.mode, type: j.type, category: j.category, minExp: String(j.minExp),
  salaryMin: j.salaryMin ? String(j.salaryMin) : '', salaryMax: j.salaryMax ? String(j.salaryMax) : '', openings: String(j.openings),
  qualification: j.qualification, skills: j.skills, description: j.description, lastDate: j.lastDate, officeAddress: j.officeAddress || '',
  walkin: Boolean(j.walkinDate), interviewMode: j.interviewMode || 'walkin', walkinDate: j.walkinDate, walkinFrom: j.walkinFrom, walkinTo: j.walkinTo, walkinVenue: j.walkinVenue,
});

function checkJob(f) {
  const e = {};
  if (f.title.trim().length < 2) e.title = 'Enter the job title.';
  if (f.company !== undefined && f.company.trim().length < 2) e.company = 'Enter the company name.';
  if (f.city.trim().length < 2) e.city = 'Enter the city.';
  if (!f.category) e.category = 'Pick a category.';
  if (!(Number(f.openings) >= 1)) e.openings = 'At least 1 opening.';
  if (f.salaryMin && f.salaryMax && Number(f.salaryMax) < Number(f.salaryMin)) e.salaryMax = 'Must be more than the minimum.';
  if (f.description.trim().length < 30) e.description = 'Write at least 30 characters: work, timings, benefits.';
  if (!f.lastDate) e.lastDate = 'Pick the last date to apply.';
  else if (f.lastDate < today()) e.lastDate = 'The last date cannot be in the past.';
  if (f.walkin) {
    if (!f.walkinDate) e.walkinDate = 'Pick the interview date.';
    else if (f.walkinDate < today()) e.walkinDate = 'The interview date cannot be in the past.';
    if (f.walkinFrom && f.walkinTo && f.walkinTo <= f.walkinFrom) e.walkinTo = 'Must be later than the start time.';
  }
  return e;
}

// /employer/post and /employer/jobs/:id/edit
export default function JobForm() {
  const { id } = useParams();
  const { user, notify } = useAuth();
  const { reloadPosted } = useJobs();
  const navigate = useNavigate();
  const [f, setF] = useState(id ? null : { ...EMPTY, ...(user.isAdmin && { company: user.company || '' }), city: user.city || '', lastDate: inDays(30) });
  const [errors, setErrors] = useState({});
  const [fail, setFail] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    getPostedJob(id).then((j) => (j ? setF(fromJob(j)) : setFail('This job was not found.'))).catch((e) => setFail(e.message));
  }, [id]);

  if (!f) return <div className="wrap narrow">{fail ? <p className="error">{fail}</p> : <p className="empty" role="status">Loading…</p>}</div>;

  const bind = (name, clean = (v) => v) => ({
    name, value: f[name], error: errors[name],
    onChange: (e) => {
      setF({ ...f, [name]: clean(e.target.value) });
      if (errors[name]) setErrors({ ...errors, [name]: '' });
    },
  });
  const num = (v) => v.replace(/\D/g, '').slice(0, 8);

  const submit = async (e) => {
    e.preventDefault();
    const found = checkJob(f);
    setErrors(found);
    setFail('');
    const first = Object.keys(found)[0];
    if (first) return e.currentTarget.elements[first]?.focus();
    setBusy(true);
    try {
      const data = f.walkin ? f : { ...f, walkinDate: '' };
      const saved = id ? await updatePostedJob(id, data) : await createPostedJob(user.id, data);
      reloadPosted();
      notify(saved.status === 'approved' ? 'Job is live for students' : 'Job sent for review. It goes live once approved.');
      navigate('/employer', { replace: true });
    } catch (err) { setFail(err.message); setBusy(false); }
  };

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div>
            <Link className="band-back" to="/employer"><ArrowLeft size={17} />Dashboard</Link>
            <h1>{id ? 'Edit job' : 'Post a job'}</h1>
            <p>{user.isAdmin ? 'Admin: your jobs go live at once.' : 'Our team checks every job before students see it, usually within a day.'}</p>
          </div>
        </div>
      </div>
      <div className="wrap lift narrow">
        <form className="card pj-form" onSubmit={submit} noValidate>
          {user.isAdmin && <AiFill onFill={(a) => { setF((now) => applyAi(now, a)); setErrors({}); }} />}
          <h2>Job details</h2>
          {user.isAdmin && <Input label="Company name" maxLength={120} hint="Admin only: post the job under the company that is hiring." {...bind('company')} />}
          <Input label="Job title" placeholder="For example: Customer Support Executive" maxLength={100} {...bind('title')} />
          <div className="pj-row">
            <Input label="City" list="pj-cities" placeholder="For example Pune" maxLength={60} {...bind('city')} />
            <datalist id="pj-cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
            <Input label="Category" options={JOB_CATEGORIES} {...bind('category')} />
          </div>
          <Input label="Office address (optional)" placeholder="Building, street, area, landmark" maxLength={300}
            hint="Students see it on Google Maps and can get directions to your office." {...bind('officeAddress')} />
          <div className="pj-row">
            <div className="field"><label htmlFor="pj-mode">Work mode</label>
              <select id="pj-mode" {...bind('mode')}>{MODES.map((m) => <option key={m}>{m}</option>)}</select></div>
            <div className="field"><label htmlFor="pj-type">Job type</label>
              <select id="pj-type" {...bind('type')}>{TYPES.map((m) => <option key={m}>{m}</option>)}</select></div>
          </div>
          <div className="pj-row">
            <div className="field"><label htmlFor="pj-exp">Experience</label>
              <select id="pj-exp" {...bind('minExp')}>{EXP.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
            <Input label="Openings" inputMode="numeric" {...bind('openings', (v) => v.replace(/\D/g, '').slice(0, 5))} />
          </div>
          <div className="pj-row">
            <Input label="Salary from (₹ a month, optional)" inputMode="numeric" placeholder="15000" {...bind('salaryMin', num)} />
            <Input label="Salary up to (₹ a month, optional)" inputMode="numeric" placeholder="25000" {...bind('salaryMax', num)} />
          </div>
          <Input label="Qualification (optional)" list="pj-qual" placeholder="For example: Any graduate" maxLength={120} {...bind('qualification')} />
          <datalist id="pj-qual">{QUALIFICATIONS.map((q) => <option key={q} value={q} />)}</datalist>
          <Input label="Skills (optional)" placeholder="Separate with commas: MS Excel, English, Tally" maxLength={300} {...bind('skills')} />
          <div className="field">
            <label htmlFor="pj-desc">Job description</label>
            <textarea id="pj-desc" rows={8} maxLength={5000} aria-invalid={Boolean(errors.description)}
              placeholder={'What the person will do, work timings, location details, benefits and the interview process.'}
              {...bind('description')} />
            <small className={errors.description ? 'error' : 'hint'}>{errors.description || `${f.description.length} / 5000`}</small>
          </div>
          <Input label="Last date to apply" type="date" min={today()} {...bind('lastDate')} />
          <div className={`pj-walkin${f.walkin ? ' on' : ''}`}>
            <label className="pj-switch">
              <input type="checkbox" checked={f.walkin} onChange={(e) => setF({ ...f, walkin: e.target.checked, walkinDate: f.walkinDate || (e.target.checked ? f.lastDate : '') })} />
              <span className="pj-switch-ui" aria-hidden="true" />
              <span className="pj-switch-text"><CalendarDays size={18} /><span><b>Interview date</b><small>Set a walk-in or online interview date for students</small></span></span>
            </label>
            {f.walkin && (
              <div className="pj-walkin-fields">
                <div className="pj-imode" role="radiogroup" aria-label="Interview type">
                  {[['walkin', MapPin, 'Walk-in', 'At your office'], ['online', Video, 'Online', 'Video or phone call']].map(([v, Icon, title, sub]) => (
                    <label key={v} className={f.interviewMode === v ? 'on' : ''}>
                      <input type="radio" name="interviewMode" value={v} checked={f.interviewMode === v} onChange={() => setF({ ...f, interviewMode: v })} />
                      <Icon size={20} /><span><b>{title}</b><small>{sub}</small></span>
                    </label>
                  ))}
                </div>
                <Input label={f.interviewMode === 'online' ? 'Online interview date' : 'Walk-in interview date'} type="date" min={today()} {...bind('walkinDate')} />
                <div className="pj-row">
                  <Input label="From (optional)" type="time" {...bind('walkinFrom')} />
                  <Input label="To (optional)" type="time" {...bind('walkinTo')} />
                </div>
                {f.interviewMode === 'online'
                  ? <Input label="How to join (optional)" placeholder="For example: Google Meet, link sent to shortlisted students" maxLength={300} hint="Students see this on the job page." {...bind('walkinVenue')} />
                  : <Input label="Venue address (optional)" placeholder="Office address, floor, landmark" maxLength={300} hint="Leave empty if the interview is at the office address above." {...bind('walkinVenue')} />}
              </div>
            )}
          </div>
          {fail && <p className="error" role="alert">{fail}</p>}
          <div className="actions two">
            <Link className="btn ghost" to="/employer">Cancel</Link>
            <button className="btn" disabled={busy}>{busy ? 'Saving…' : id ? 'Save and send for review' : 'Post job'}</button>
          </div>
          {id && !user.isAdmin && <p className="hint">Any change sends the job for review again. It stays hidden from students until it is approved.</p>}
        </form>
      </div>
    </>
  );
}
