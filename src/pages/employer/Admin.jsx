import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, Building2, Check, CirclePlus, ClipboardCheck, Globe, GraduationCap, Hourglass, Mail, MapPin, Phone, Radio, Trash2, UsersRound, X } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { useAuth } from '../../context/AuthContext';
import { useJobs } from '../../context/JobsContext';
import { adminCompanies, adminExperienceCount, adminJobs, adminReportCount, adminStats, deletePostedJob, setCompanyStatus, setPostedStatus } from '../../lib/api';
import { expText, interviewName, isOnline, shortDate, walkinDay, walkinTime } from '../../components/PostedJobDetail';
import { jobState } from './EmployerHome';
import AdminStudents from './AdminStudents';
import AdminApplications from './AdminApplications';
import AdminReviews from './AdminReviews';
import AdminReports from './AdminReports';
import AdminExperiences from './AdminExperiences';
import AdminInsights from './AdminInsights';

const TABS = [['pending', 'Waiting for approval'], ['insights', 'Insights'], ['reports', 'Reports'], ['students', 'Students'], ['applications', 'Applications'], ['approved', 'Approved'], ['rejected', 'Not approved'], ['closed', 'Closed'], ['companies', 'Companies'], ['reviews', 'Reviews'], ['experiences', 'Experiences']];

function JobRow({ job, onDone }) {
  const { notify } = useAuth();
  const [more, setMore] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [key, label] = jobState(job);

  const act = async (fn, msg) => {
    setBusy(true);
    try { await fn(); notify(msg); onDone(); } catch (e) { notify(e.message); setBusy(false); }
  };
  const approve = () => act(() => setPostedStatus(job.dbId, 'approved'), 'Approved. The job is live for students.');
  const reject = () => {
    if (reason.trim().length < 5) return notify('Write a short reason for the company.');
    act(() => setPostedStatus(job.dbId, 'rejected', reason.trim()), 'Job not approved. The company will see the reason.');
  };
  const close = () => act(() => setPostedStatus(job.dbId, 'closed'), 'Job closed');
  const remove = () => window.confirm(`Delete "${job.title}" and all its applications? This cannot be undone.`)
    && act(() => deletePostedJob(job.dbId), 'Job deleted');

  return (
    <article className={`card emp-job admin-job accent-${key}`}>
      <div className="emp-job-main">
        <span className={`st st-${key}`}>{label}</span>
        <h3>{job.title}</h3>
        <p className="muted-dark"><b>{job.company}</b> · {job.city} · {job.type} · {job.mode}</p>
        <p className="muted">{[job.salary, expText(job.minExp), `${job.openings} ${job.openings === 1 ? 'opening' : 'openings'}`, `last date ${shortDate(job.lastDate)}`].filter(Boolean).join(' · ')}</p>
        {job.walkinDate && <p className="muted walkin-line">{interviewName(job, true)} {walkinDay(job.walkinDate)}{walkinTime(job) ? `, ${walkinTime(job)}` : ''} · {job.walkinVenue || (isOnline(job) ? 'Online' : job.city)}</p>}
        <p className="muted">Sent {shortDate(job.createdAt)}{job.updatedAt !== job.createdAt ? ' (edited)' : ''}</p>
        {job.status === 'rejected' && job.rejectReason && <p className="error">Reason: {job.rejectReason}</p>}
        <button type="button" className="linkish" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Hide details' : 'Read full job'}</button>
        {more && (
          <div className="admin-more">
            {job.qualification && <p><b>Qualification:</b> {job.qualification}</p>}
            {job.skills && <p><b>Skills:</b> {job.skills}</p>}
            <p className="pj-desc">{job.description}</p>
          </div>
        )}
      </div>
      <div className="emp-job-side">
        {job.status !== 'approved' && <button type="button" className="btn" disabled={busy} onClick={approve}><Check size={17} />Approve</button>}
        {job.status !== 'rejected' && !rejecting && <button type="button" className="btn ghost" disabled={busy} onClick={() => setRejecting(true)}><X size={17} />Reject</button>}
        {rejecting && (
          <div className="admin-reject">
            <label className="field">Reason for the company
              <textarea rows={2} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="For example: salary missing, looks like a fee-based job" />
            </label>
            <div className="actions two">
              <button type="button" className="btn ghost" onClick={() => setRejecting(false)}>Cancel</button>
              <button type="button" className="btn danger" disabled={busy} onClick={reject}>Reject</button>
            </div>
          </div>
        )}
        <div className="emp-job-links">
          <Link to={`/employer/jobs/${job.dbId}`}><UsersRound size={15} />Applicants</Link>
          {key === 'live' && <Link to={`/jobs/${job.id}`}>View</Link>}
          {job.status === 'approved' && <button type="button" className="linkish" disabled={busy} onClick={close}>Close</button>}
          <button type="button" className="linkish danger" disabled={busy} onClick={remove}><Trash2 size={15} />Delete</button>
        </div>
      </div>
    </article>
  );
}

function Companies() {
  const { notify } = useAuth();
  const [list, setList] = useState(null);
  const load = useCallback(() => adminCompanies().then(setList).catch((e) => notify(e.message)), [notify]);
  useEffect(() => { load(); }, [load]);
  const toggle = async (c) => {
    const next = c.status === 'blocked' ? 'active' : 'blocked';
    if (next === 'blocked' && !window.confirm(`Block ${c.company}? Their jobs stay hidden and they cannot post.`)) return;
    try { await setCompanyStatus(c.id, next); notify(next === 'blocked' ? 'Company blocked' : 'Company unblocked'); load(); } catch (e) { notify(e.message); }
  };
  if (!list) return <p className="empty" role="status">Loading companies…</p>;
  if (!list.length) return <p className="muted">No companies have registered yet.</p>;
  return list.map((c) => (
    <article className="card emp-job" key={c.id}>
      <div className="emp-job-main">
        {c.status === 'blocked' && <span className="st st-rejected">Blocked</span>}
        <h3>{c.company}</h3>
        <p className="muted-dark">{c.contact_name} · {c.jobs} {Number(c.jobs) === 1 ? 'job' : 'jobs'} · joined {shortDate(c.created_at)}</p>
        <p className="admin-contact">
          <a href={`mailto:${c.email}`}><Mail size={15} />{c.email}</a>
          <a href={`tel:+91${c.phone}`}><Phone size={15} />{c.phone}</a>
          {c.city && <span><MapPin size={15} />{c.city}</span>}
          {c.website && <a href={c.website} target="_blank" rel="noopener noreferrer"><Globe size={15} />Website</a>}
        </p>
      </div>
      <div className="emp-job-side">
        <button type="button" className={`btn ${c.status === 'blocked' ? '' : 'ghost'}`} onClick={() => toggle(c)}>
          <Ban size={17} />{c.status === 'blocked' ? 'Unblock' : 'Block'}
        </button>
      </div>
    </article>
  ));
}

// /admin — approve company jobs and manage companies.
export default function Admin() {
  const { notify } = useAuth();
  const { reloadPosted } = useJobs();
  const [tab, setTab] = useState('pending');
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [reports, setReports] = useState(0);
  const [experiences, setExperiences] = useState(0);

  const load = useCallback(() => {
    adminStats().then(setStats).catch((e) => notify(e.message));
    adminReportCount().then(setReports).catch(() => {});
    adminExperienceCount().then(setExperiences).catch(() => {});
    if (!['companies', 'students', 'applications', 'reviews', 'reports', 'experiences', 'insights'].includes(tab)) { setJobs(null); adminJobs(tab).then(setJobs).catch((e) => notify(e.message)); }
  }, [tab, notify]);
  useEffect(() => { load(); }, [load]);
  const done = () => { load(); reloadPosted(); };

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div><h1>Admin panel</h1><p>Check company jobs before students see them.</p></div>
          <div className="band-btns">
            <Link className="btn band-ghost" to="/employer/candidates">Find students</Link>
            <Link className="btn gold-btn" to="/employer/post"><CirclePlus size={18} />Post a job</Link>
          </div>
        </div>
      </div>
      <div className="wrap lift">
        {stats && !['students', 'applications', 'reviews', 'reports', 'experiences', 'insights'].includes(tab) && (
          <div className="emp-stats five">
            <StatCard icon={GraduationCap} value={stats.students} label="Students" tone="blue" />
            <StatCard icon={Building2} value={stats.companies} label="Companies" tone="violet" />
            <StatCard icon={Hourglass} value={stats.pending} label="Waiting" tone="gold" />
            <StatCard icon={Radio} value={stats.live} label="Live jobs" tone="green" />
            <StatCard icon={ClipboardCheck} value={stats.applications} label="Applications" tone="rose" />
          </div>
        )}
        <div className="tabs admin-tabs" role="group" aria-label="Show">
          {TABS.map(([v, t]) => (
            <button key={v} type="button" aria-pressed={tab === v} onClick={() => setTab(v)}>
              {t}{v === 'pending' && stats?.pending > 0 && <span className="count">{stats.pending}</span>}
              {v === 'reports' && reports > 0 && <span className="count">{reports}</span>}
              {v === 'experiences' && experiences > 0 && <span className="count">{experiences}</span>}
            </button>
          ))}
        </div>
        {tab === 'students' ? <AdminStudents /> : tab === 'applications' ? <AdminApplications /> : tab === 'reviews' ? <AdminReviews /> : tab === 'reports' ? <AdminReports onChange={done} /> : tab === 'experiences' ? <AdminExperiences onChange={load} /> : tab === 'insights' ? <AdminInsights /> : tab === 'companies' ? <Companies /> : !jobs ? <p className="empty" role="status">Loading jobs…</p>
          : jobs.length === 0 ? <p className="muted">{tab === 'pending' ? 'Nothing to check. All caught up.' : 'No jobs here.'}</p>
            : jobs.map((j) => <JobRow key={j.dbId} job={j} onDone={done} />)}
      </div>
    </>
  );
}
