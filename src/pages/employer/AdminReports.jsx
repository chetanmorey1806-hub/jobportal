import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, Check, ExternalLink, Flag, Mail, Phone } from 'lucide-react';
import { REASONS } from '../../components/ReportJob';
import { useAuth } from '../../context/AuthContext';
import { adminReports, closeReports, setPostedStatus } from '../../lib/api';
import { dateTime } from './AdminStudents';

const TEXT = Object.fromEntries(REASONS);
const JOB_STATUS = { approved: 'Live', pending: 'Waiting for approval', rejected: 'Taken down', closed: 'Closed' };
const COMPANY_NOTE = 'Students reported a problem with this job. Please contact JobNexa24 support.';

function ReportCard({ r, open, onDone }) {
  const { notify } = useAuth();
  const [busy, setBusy] = useState(false);
  const run = async (fn, msg) => {
    setBusy(true);
    try { await fn(); notify(msg); onDone(); } catch (e) { notify(e.message); setBusy(false); }
  };
  const takeDown = () => window.confirm(`Take down "${r.title}"? Students will no longer see it.`) && run(async () => {
    await setPostedStatus(r.posted_job, 'rejected', COMPANY_NOTE);
    await closeReports(r.job_ref, 'handled');
  }, 'Job taken down');
  const onSite = r.job_ref.startsWith('jn-');
  const live = r.job_status === 'approved';
  const n = r.reports.length;
  return (
    <article className="card emp-job admin-job rp-card">
      <div className="emp-job-main">
        <span className={`st ${open ? 'st-rejected' : 'st-closed'}`}><Flag size={13} /> {n} {n === 1 ? 'report' : 'reports'}</span>
        <h3>{r.title}</h3>
        <p className="muted-dark"><b>{r.company}</b> · {onSite ? (JOB_STATUS[r.job_status] || 'Deleted') : 'Job from another website'}</p>
        <ul className="rp-list">
          {r.reports.map((x) => (
            <li key={x.id}>
              <b>{TEXT[x.reason] || x.reason}</b>{!open && <span className="muted"> · {x.status === 'dismissed' ? 'No problem found' : 'Handled'}</span>}
              {x.details && <p>“{x.details}”</p>}
              <small>{x.name}{x.reg_no ? ` (${x.reg_no})` : ''} · {dateTime(x.created_at)}
                <a href={`tel:+91${x.mobile}`}><Phone size={13} />{x.mobile}</a>
                <a href={`mailto:${x.email}`}><Mail size={13} />{x.email}</a>
              </small>
            </li>
          ))}
        </ul>
      </div>
      <div className="emp-job-side">
        {open && live && <button type="button" className="btn danger" disabled={busy} onClick={takeDown}><Ban size={17} />Take down job</button>}
        {open && !live && <button type="button" className="btn" disabled={busy} onClick={() => run(() => closeReports(r.job_ref, 'handled'), 'Marked as handled')}><Check size={17} />Mark as handled</button>}
        {open && <button type="button" className="btn ghost" disabled={busy} onClick={() => run(() => closeReports(r.job_ref, 'dismissed'), 'Report closed')}>No problem found</button>}
        {(live || !onSite) && <div className="emp-job-links"><Link to={`/jobs/${encodeURIComponent(r.job_ref)}`}><ExternalLink size={15} />View job</Link></div>}
      </div>
    </article>
  );
}

// Admin panel → Reports
export default function AdminReports({ onChange }) {
  const { notify } = useAuth();
  const [open, setOpen] = useState(true);
  const [list, setList] = useState(null);
  const load = useCallback(() => adminReports(open).then(setList).catch((e) => { notify(e.message); setList([]); }), [open, notify]);
  useEffect(() => {
    let alive = true;
    setList(null);
    adminReports(open).then((x) => alive && setList(x)).catch((e) => { if (alive) { notify(e.message); setList([]); } });
    return () => { alive = false; };
  }, [open, notify]);
  return (
    <>
      <div className="tabs ar-filter" role="group" aria-label="Filter reports">
        {[[true, 'To check'], [false, 'Closed']].map(([v, t]) => <button key={t} type="button" aria-pressed={open === v} onClick={() => setOpen(v)}>{t}</button>)}
      </div>
      {!list ? <p className="empty" role="status">Loading reports…</p>
        : list.length === 0 ? <p className="muted">{open ? 'No reports to check.' : 'No closed reports yet.'}</p>
          : list.map((r) => <ReportCard key={r.job_ref} r={r} open={open} onDone={() => { load(); onChange(); }} />)}
    </>
  );
}
