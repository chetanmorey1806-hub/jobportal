import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, Building2, CalendarClock, CirclePlus, Hourglass, LogIn, MapPin, Pencil, Radio, ShieldCheck, UsersRound } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useJobs } from '../../context/JobsContext';
import { myPostedJobs, setPostedStatus } from '../../lib/api';
import { shortDate } from '../../components/PostedJobDetail';
import { EMPLOYER_POINTS } from './EmployerRegister';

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
function Landing({ student }) {
  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div>
            <h1>Hire on JobNexa24</h1>
            <p>Post vacancies free. Students apply with their registration number and resume.</p>
          </div>
        </div>
      </div>
      <div className="wrap lift narrow">
        <div className="card emp-land">
          <ul className="auth2-points emp-points">
            {EMPLOYER_POINTS.map(([Icon, text]) => <li key={text}><span><Icon size={18} /></span>{text}</li>)}
          </ul>
          {student ? (
            <p className="notice">You are logged in with a student account. Log out first, then register or log in with your company email.</p>
          ) : (
            <div className="actions two">
              <Link className="btn" to="/employer/register"><Building2 size={18} />Register your company</Link>
              <Link className="btn ghost" to="/login" state={{ from: '/employer' }}><LogIn size={18} />Company log in</Link>
            </div>
          )}
        </div>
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
          <Link className="btn gold-btn" to="/employer/post"><CirclePlus size={18} />Post a job</Link>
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
        {!jobs && !error && <p className="empty" role="status">Loading your jobs…</p>}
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
