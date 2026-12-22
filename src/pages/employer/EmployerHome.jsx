import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, BriefcaseBusiness, Building2, CalendarClock, CalendarDays, CirclePlus, ClipboardCheck, GraduationCap, Hourglass, LogIn, MapPin, Megaphone, Pencil, Phone, Radio, ShieldCheck, Sparkles, UsersRound, Video, UserRoundSearch } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useJobs } from '../../context/JobsContext';
import { myPostedJobs, setPostedStatus } from '../../lib/api';
import { interviewName, isOnline, shortDate, walkinDay, walkinTime } from '../../components/PostedJobDetail';
import Skeleton from '../../components/Skeleton';

const todayKey = () => new Date().toLocaleDateString('en-CA');
// What the company sees for each job.
export function jobState(j) {
  if (j.status === 'approved' && j.lastDate < todayKey()) return ['expired', 'Expired'];
  return {
    pending: ['pending', 'Waiting for approval'],
    approved: ['live', 'Live'],
    rejected: ['rejected', 'Not approved'],
    closed: ['closed', 'Closed'],
  }[j.status] || ['pending', j.status];
}

// Shown at /employer when nobody (or a student) is logged in.
const FEATURES = [
  [Megaphone, 'blue', 'Post vacancies', 'Reach active students and freshers looking for their first job.'],
  [UsersRound, 'violet', 'See every applicant', 'Registration number, contact details and resume in one list.'],
  [ClipboardCheck, 'green', 'Shortlist and select', 'Move people to interview or selected with one tap.'],
  [ShieldCheck, 'gold', 'Checked before it goes live', 'Our team reviews every job, so students trust what they see.'],
];
const STEPS = [
  ['Register your company', 'Takes about 2 minutes'],
  ['Post a vacancy', 'Role, salary, city and last date'],
  ['Get applicants', 'Students apply after a quick review'],
];

function Landing({ student }) {
  return (
    <>
      <div className="band el-band">
        <div className="wrap narrow el-hero">
          <p className="el-badge"><Sparkles size={15} />Hire freshers and interns</p>
          <h1>Hire on <em>JobNexa24</em></h1>
          <p className="el-sub">Post vacancies and get applications with registration number and resume.</p>
          {!student && (
            <div className="el-cta">
              <Link className="btn gold-btn" to="/employer/register"><Building2 size={18} />Register your company</Link>
              <Link className="btn el-ghost" to="/login" state={{ from: '/employer' }}><LogIn size={18} />Company log in</Link>
            </div>
          )}
          <ul className="el-trust">
            <li><BadgeCheck size={16} />Verified jobs</li>
            <li><GraduationCap size={16} />Ready students</li>
            <li><Phone size={16} />Direct contact</li>
          </ul>
        </div>
      </div>
      <div className="wrap lift narrow el-body">
        {student && <p className="notice">You are logged in with a student account. Log out first, then register or log in with your company email.</p>}
        <section className="card el-steps" aria-labelledby="el-steps-h">
          <h2 id="el-steps-h">Start hiring in 3 steps</h2>
          <ol>
            {STEPS.map(([title, text], k) => (
              <li key={title}><span className="el-num">{k + 1}</span><div><b>{title}</b><small>{text}</small></div></li>
            ))}
          </ol>
        </section>
        <h2 className="el-h">Why companies use JobNexa24</h2>
        <div className="el-grid">
          {FEATURES.map(([Icon, tone, title, text]) => (
            <div className={`card el-feat tone-${tone}`} key={title}>
              <span className="el-ic"><Icon size={22} /></span>
              <div><b>{title}</b><p>{text}</p></div>
            </div>
          ))}
        </div>
        {!student && (
          <div className="card el-end">
            <div><b>Ready to post your first vacancy?</b><p>Post in a few minutes and start getting applications.</p></div>
            <Link className="btn" to="/employer/register">Get started<ArrowRight size={18} /></Link>
          </div>
        )}
      </div>
    </>
  );
}

function Dashboard() {
  const { user, notify } = useAuth();
  const { reloadPosted } = useJobs();
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => myPostedJobs(user.id).then(setJobs).catch((e) => setError(e.message)), [user.id]);
  useEffect(() => { load(); }, [load]);

  const change = async (job, status, msg) => {
    try { await setPostedStatus(job.dbId, status); notify(msg); load(); reloadPosted(); } catch (e) { notify(e.message); }
  };

  const live = jobs?.filter((j) => jobState(j)[0] === 'live').length || 0;
  const pending = jobs?.filter((j) => j.status === 'pending').length || 0;
  const applicants = jobs?.reduce((n, j) => n + j.applicants, 0) || 0;

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div>
            <h1>{user.company}</h1>
            <p>Company dashboard{user.isAdmin && <> · <Link className="band-link" to="/admin">Open admin panel</Link></>}</p>
          </div>
          <div className="band-btns">
            <Link className="btn band-ghost" to="/employer/candidates"><UserRoundSearch size={18} />Find students</Link>
            <Link className="btn gold-btn" to="/employer/post"><CirclePlus size={18} />Post a job</Link>
          </div>
        </div>
      </div>
      <div className="wrap lift">
        {user.status === 'blocked' && <p className="notice error" role="alert">This company account is blocked. Your jobs are hidden. Please contact support.</p>}
        <div className="emp-stats">
          <StatCard icon={Radio} value={live} label="Live jobs" tone="green" />
          <StatCard icon={Hourglass} value={pending} label="Waiting for approval" tone="gold" />
          <StatCard icon={UsersRound} value={applicants} label="Applicants" tone="blue" />
        </div>

        <div className="sec-head"><h2>Your jobs</h2><Link to="/employer/profile">Company details</Link></div>
        {error && <p className="error" role="alert">{error}</p>}
        {!jobs && !error && <Skeleton label="Loading your jobs" count={3} />}
        {jobs?.length === 0 && (
          <div className="empty">
            <BriefcaseBusiness size={40} className="empty-ic" />
            <h2>No jobs posted yet</h2>
            <p>Post your first vacancy. It goes live for students after a quick check.</p>
            <Link className="btn" to="/employer/post"><CirclePlus size={18} />Post a job</Link>
          </div>
        )}
        {jobs?.map((j) => {
          const [key, label] = jobState(j);
          return (
            <article className={`card emp-job accent-${key}`} key={j.dbId}>
              <div className="emp-job-main">
                <span className={`st st-${key}`}>{label}</span>
                <h3>{j.title}</h3>
                <p className="muted-dark"><MapPin size={15} /> {j.city} · {j.type} · {j.mode}</p>
                <p className="muted"><CalendarClock size={15} /> Last date {shortDate(j.lastDate)} · Posted {shortDate(j.createdAt)}</p>
                {j.walkinDate && <p className="muted walkin-line">{isOnline(j) ? <Video size={15} /> : <CalendarDays size={15} />} {interviewName(j, true)} {walkinDay(j.walkinDate)}{walkinTime(j) ? `, ${walkinTime(j)}` : ''}</p>}
                {j.status === 'rejected' && j.rejectReason && <p className="error">Reason: {j.rejectReason}. Edit the job and save to send it again.</p>}
              </div>
              <div className="emp-job-side">
                <Link className="btn" to={`/employer/jobs/${j.dbId}`}><UsersRound size={17} />{j.applicants} {j.applicants === 1 ? 'applicant' : 'applicants'}</Link>
                <div className="emp-job-links">
                  <Link to={`/employer/jobs/${j.dbId}/edit`}><Pencil size={15} />Edit</Link>
                  {key === 'live' && <Link to={`/jobs/${j.id}`}>View as student</Link>}
                  {j.status === 'approved' && <button type="button" className="linkish" onClick={() => change(j, 'closed', 'Job closed. Students can no longer apply.')}>Close job</button>}
                  {j.status === 'closed' && <button type="button" className="linkish" onClick={() => change(j, 'pending', 'Job sent for review again')}>Reopen</button>}
                </div>
              </div>
            </article>
          );
        })}
        <p className="muted safe"><ShieldCheck size={15} /> Never ask students for money. Jobs that charge fees are removed and the account is blocked.</p>
      </div>
    </>
  );
}

// /employer
export default function EmployerHome() {
  const { user, loading } = useAuth();
  if (loading) return <p className="empty" role="status">Loading…</p>;
  if (user?.role === 'employer') return <Dashboard />;
  return <Landing student={Boolean(user)} />;
}
