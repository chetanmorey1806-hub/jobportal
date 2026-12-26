import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BadgeCheck, CalendarClock, CalendarDays, CircleCheck, Clock, FileText, GraduationCap, MapPin, UsersRound, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getPostedJob } from '../lib/api';
import { postedLabel } from '../lib/dates';
import CompanyLogo from './CompanyLogo';
import Dialog from './Dialog';
import SaveButton from './SaveButton';
import ShareJob from './ShareJob';
import ReportJob from './ReportJob';
import ExperienceLink from './ExperienceLink';
import SkillGap from './SkillGap';
import CoverLetter from './CoverLetter';
import CompanyMap from './CompanyMap';
import WalkinRsvp from './WalkinRsvp';
import { celebrate } from '../lib/celebrate';
import Skeleton from './Skeleton';
import { rememberJob } from '../lib/recent';
import { companyPath } from '../lib/related';

export const shortDate = (d) => new Date(d.length === 10 ? `${d}T00:00:00` : d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const expText = (n) => (n ? `${n}+ ${n === 1 ? 'year' : 'years'} experience` : 'Freshers can apply');
const clock = (t) => new Date(`2000-01-01T${t}`).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
export const walkinDay = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
// "10:00 AM – 1:00 PM", "From 10:00 AM", or '' when no time was given.
export function walkinTime(job) {
  if (job.walkinFrom && job.walkinTo) return `${clock(job.walkinFrom)} – ${clock(job.walkinTo)}`;
  if (job.walkinFrom) return `From ${clock(job.walkinFrom)}`;
  if (job.walkinTo) return `Till ${clock(job.walkinTo)}`;
  return '';
}
// Walk-in that has not happened yet (today counts).
export const upcomingWalkin = (job) => Boolean(job.walkinDate) && job.walkinDate >= new Date().toLocaleDateString('en-CA');
export const isOnline = (job) => job.interviewMode === 'online';
// 'Online interview' or 'Walk-in interview'; short form for chips and list lines.
export const interviewName = (job, short) => (isOnline(job) ? 'Online interview' : short ? 'Walk-in' : 'Walk-in interview');
export const STATUS_TEXT = { applied: 'Applied', shortlisted: 'Shortlisted', interview: 'Interview', selected: 'Selected', rejected: 'Not selected' };

function ApplyPosted({ job, onClose }) {
  const { user, applyPosted, uploadResume, notify } = useAuth();
  const [note, setNote] = useState('');
  const [resume, setResume] = useState(user.resume);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    setBusy(true);
    setError('');
    try { setResume(await uploadResume(file)); } catch (err) { setError(err.message); }
    setBusy(false);
  };
  const submit = async (e) => {
    e.preventDefault();
    if (!resume) return setError('Add your resume to apply. The company will see it.');
    setBusy(true);
    setError('');
    try {
      await applyPosted(job, note.trim());
      notify('Application sent to the company');
      celebrate();
      onClose();
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <Dialog title="Apply for this job" onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <p className="apply-job"><strong>{job.title}</strong><br />{job.company}, {job.place}</p>
        <p className="hint">The company will see your name{user.regNo ? `, registration number ${user.regNo}` : ''}, mobile number, email, education and resume.</p>
        <div className="field">Resume
          <label className="file-pick">
            <FileText size={20} /><span>{busy && !resume ? 'Uploading…' : resume ? resume.name : 'Upload PDF or Word file'}</span><b>{resume ? 'Change' : 'Choose'}</b>
            <input type="file" accept=".pdf,.doc,.docx" onChange={pick} className="sr" />
          </label>
        </div>
        <label className="field">Message to the company (optional)
          <textarea rows={3} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: I can join immediately." />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block" disabled={busy}>{busy ? 'Please wait…' : 'Send application'}</button>
      </form>
    </Dialog>
  );
}

// A job that a company posted on JobNexa24. Students apply right here.
export default function PostedJobDetail({ id, summary, as: Heading = 'h1', remember = false }) {
  const { user, loading } = useAuth();
  const [full, setFull] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    if (summary) return undefined;
    let alive = true;
    getPostedJob(id.slice(3))
      .then((j) => alive && (j ? setFull(j) : setError('This job is closed or no longer available.')))
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [id, summary]);

  const job = summary || full;
  useEffect(() => { if (remember && job) rememberJob(job); }, [remember, job?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!job) return error
    ? <div className="empty"><h1>{error}</h1><Link className="btn" to="/jobs">See all jobs</Link></div>
    : <Skeleton kind="detail" label="Loading job…" />;

  const mine = user?.postedApps?.find((a) => a.jobId === job.id);
  const open4students = job.status === 'approved' && job.lastDate >= new Date().toLocaleDateString('en-CA');
  const skills = job.skills ? job.skills.split(',').map((x) => x.trim()).filter(Boolean) : [];

  let action;
  if (loading) action = null;
  else if (mine) action = <p className="green job-line"><CircleCheck size={18} />You applied on {shortDate(mine.appliedAt)}. Status: <b>{STATUS_TEXT[mine.status] || 'Applied'}</b></p>;
  else if (!open4students) action = <p className="muted">Applications for this job are closed.</p>;
  else if (!user) {
    action = (
      <div className="apply-wrap">
        <Link className="btn" to="/login" state={{ from: loc.pathname + loc.search }}>Apply now</Link>
        <small className="muted">Log in or register to apply</small>
      </div>
    );
  } else if (user.role === 'employer') {
    // Companies and admin see the same button students get, switched off.
    action = (
      <div className="apply-wrap">
        <button type="button" className="btn" disabled title="Students apply with this button">Apply now</button>
        <small className="muted">Preview: students see this Apply button. You are logged in as {user.isAdmin ? 'admin' : 'a company'}.</small>
      </div>
    );
  }
  else action = <button type="button" className="btn" onClick={() => setOpen(true)}>Apply now</button>;

  return (
    <section className="detail" aria-label="Job details">
      <div className="detail-head">
        <div className="detail-id">
          <CompanyLogo name={job.company} large />
          <div>
            <Heading className="detail-title">{job.title}</Heading>
            <p className="detail-company"><Link to={companyPath(job.company)}>{job.company}</Link></p>
            <span className="verified"><BadgeCheck size={14} />JobNexa24 Verified</span>
          </div>
        </div>
        <p className="job-line"><MapPin size={17} />{job.place}{job.mode !== 'On-site' ? ` · ${job.mode}` : ''}</p>
        <div className="chips">
          {job.salary && <span className="chip strong">{job.salary}</span>}
          {[job.type, job.category, expText(job.minExp)].filter(Boolean).map((x) => <span className="chip" key={x}>{x}</span>)}
        </div>
        <div className="actions apply-bar">
          {action}
          <SaveButton job={job} />
        </div>
        {open4students && <ShareJob job={job} />}
      </div>
      <div className="detail-body">
        {job.walkinDate && (
          <div className={`walkin-box${isOnline(job) ? ' online' : ''}${upcomingWalkin(job) ? '' : ' past'}`}>
            <span className="walkin-ic">{isOnline(job) ? <Video size={22} /> : <CalendarDays size={22} />}</span>
            <div>
              <p className="walkin-tag">{interviewName(job)}{upcomingWalkin(job) ? '' : ' (date passed)'}</p>
              <b>{walkinDay(job.walkinDate)}</b>
              {walkinTime(job) && <span><Clock size={15} />{walkinTime(job)}</span>}
              {isOnline(job)
                ? <span><Video size={15} />{job.walkinVenue || 'Online. The company shares the joining details with applicants.'}</span>
                : <span><MapPin size={15} />{job.walkinVenue || job.officeAddress || `${job.company}, ${job.city}`}</span>}
              {upcomingWalkin(job) && <small>{isOnline(job)
                ? 'Apply here first so the company can send you the joining details. Keep your resume ready and join from a quiet place.'
                : 'Carry your resume and a photo ID. You can apply here first so the company knows you are coming.'}</small>}
              {upcomingWalkin(job) && job.status === 'approved' && <WalkinRsvp job={job} />}
            </div>
          </div>
        )}
        <CompanyMap job={job} />
        <ul className="pj-facts">
          <li><UsersRound size={18} /><span>Openings</span><b>{job.openings}</b></li>
          <li><CalendarClock size={18} /><span>Last date to apply</span><b>{shortDate(job.lastDate)}</b></li>
          {job.qualification && <li><GraduationCap size={18} /><span>Qualification</span><b>{job.qualification}</b></li>}
        </ul>
        {user?.role === 'employer'
          ? skills.length > 0 && <><h3>Skills</h3><div className="chips">{skills.map((x) => <span className="chip" key={x}>{x}</span>)}</div></>
          : <SkillGap job={job} text={job.description} />}
        {!loading && open4students && !mine && <CoverLetter job={job} text={job.description} />}
        <h3>Job description</h3>
        <p className="pj-desc">{job.description}</p>
        <ExperienceLink company={job.company} />
        <ReportJob job={job} text={job.description} />
        <p className="muted src">{job.postedAt && <>{postedLabel(job.postedDaysAgo)}. </>}Posted by {job.company} on JobNexa24.</p>
      </div>
      {open && <ApplyPosted job={job} onClose={() => setOpen(false)} />}
    </section>
  );
}
