import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BriefcaseBusiness, Building2, CalendarClock, CalendarPlus, ClipboardCheck, Download, FileText, Mail, MessageSquareText, Phone, Search, Star, TrendingUp, UsersRound,
} from 'lucide-react';
import StatCard from '../../components/StatCard';
import WhatsAppIcon from '../../components/WhatsAppIcon';
import { STATUS_TEXT, shortDate } from '../../components/PostedJobDetail';
import { useAuth } from '../../context/AuthContext';
import { adminApplications, adminApplicationSummary, salaryText, setApplicantStatus } from '../../lib/api';
import { dateTime } from './AdminStudents';

const PAGE = 50;
const STATUSES = ['applied', 'shortlisted', 'interview', 'selected', 'rejected'];

const waLink = (a) => `https://wa.me/91${a.mobile}?text=${encodeURIComponent(
  `Hello *${a.name}*,\n\nThis is the JobNexa24 team about your application for *${a.job_title}* at *${a.company}* (${a.job_city}).\n`
  + `Your registration number: *${a.reg_no || '-'}*\n\n— *Team JobNexa24*`,
)}`;
const mailLink = (a) => `mailto:${a.email}?subject=${encodeURIComponent(`Your application: ${a.job_title} at ${a.company}`)}&body=${encodeURIComponent(
  `Hello ${a.name},\n\nThis is the JobNexa24 team about your application for ${a.job_title} at ${a.company} (${a.job_city}).\nYour registration number: ${a.reg_no || '-'}\n\nTeam JobNexa24`,
)}`;

function ApplicationCard({ a, onStatus }) {
  const { resumeLink, notify } = useAuth();
  const [busy, setBusy] = useState(false);

  const openResume = async () => {
    const tab = window.open('', '_blank');
    try { const url = await resumeLink(a.resume_path); if (tab) tab.location = url; else window.location.assign(url); } catch (e) { tab?.close(); notify(e.message); }
  };
  const change = async (status) => {
    setBusy(true);
    try { await setApplicantStatus(a.job_id, a.student_id, status); onStatus(status); notify(`Status: ${STATUS_TEXT[status]}`); } catch (e) { notify(e.message); }
    setBusy(false);
  };
  const salary = salaryText(a.salary_min, a.salary_max);

  return (
    <article className={`card ap-card ap-${a.status}`}>
      <header className="ap-top">
        <span className={`st st-${a.status}`}>{STATUS_TEXT[a.status] || a.status}</span>
        <span className="ap-when"><CalendarClock size={15} />Applied {dateTime(a.applied_at)}</span>
      </header>

      <div className="ap-job">
        <span className="ap-job-ic"><BriefcaseBusiness size={20} /></span>
        <div>
          <p className="ap-label">Applied for</p>
          <h3><Link to={`/jobs/jn-${a.job_id}`}>{a.job_title}</Link></h3>
          <p className="ap-co"><Building2 size={15} /><b>{a.company}</b> · {a.job_city} · {a.job_type} · {a.job_mode}</p>
          {(salary || a.job_category) && <p className="ap-meta">{[salary, a.job_category, `last date ${shortDate(a.last_date)}`].filter(Boolean).join(' · ')}</p>}
        </div>
      </div>

      <div className="ap-student">
        <div className="ap-who">
          <span className="ap-avatar" aria-hidden="true">{a.name.trim().charAt(0).toUpperCase()}</span>
          <div>
            <h4>{a.name} {a.reg_no && <span className="reg-pill">{a.reg_no}</span>}</h4>
            <p className="muted">Student since {dateTime(a.registered_at).split(',')[0]}</p>
          </div>
        </div>
        <div className="st-actions">
          <a className="st-icon wa" href={waLink(a)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${a.name}`} title="Message on WhatsApp"><WhatsAppIcon size={22} /></a>
          <a className="st-icon mail" href={mailLink(a)} aria-label={`Email ${a.name}`} title="Send email"><Mail size={20} /></a>
          <a className="st-icon call" href={`tel:+91${a.mobile}`} aria-label={`Call ${a.name}`} title="Call"><Phone size={19} /></a>
        </div>
      </div>

      <dl className="ap-grid">
        <div><dt>Mobile</dt><dd>{a.mobile}</dd></div>
        <div><dt>Email</dt><dd>{a.email}</dd></div>
        <div><dt>Qualification</dt><dd>{a.qualification || '—'}</dd></div>
        <div><dt>College</dt><dd>{a.college || '—'}</dd></div>
        <div><dt>Passing year</dt><dd>{a.passout_year || '—'}</dd></div>
        <div><dt>City</dt><dd>{a.city || '—'}</dd></div>
        <div className="wide"><dt>Skills</dt><dd>{a.skills || '—'}</dd></div>
      </dl>

      <div className="ap-note">
        <p><MessageSquareText size={15} />Message from the student</p>
        <blockquote>{a.note?.trim() || <span className="muted">No message added.</span>}</blockquote>
      </div>

      <footer className="ap-foot">
        {a.resume_path
          ? <button type="button" className="btn" onClick={openResume}><FileText size={17} />Resume{a.resume_name ? `: ${a.resume_name}` : ''}</button>
          : <span className="muted">No resume</span>}
        <label className="ap-status">
          <span>Status</span>
          <select value={a.status} disabled={busy} onChange={(e) => change(e.target.value)}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_TEXT[s]}</option>)}
          </select>
        </label>
        {a.updated_at && a.updated_at !== a.applied_at && <small className="muted">Updated {dateTime(a.updated_at)}</small>}
      </footer>
    </article>
  );
}

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

// Admin panel → Applications: who applied to which company job, when, and everything they sent.
export default function AdminApplications() {
  const { notify } = useAuth();
  const [sum, setSum] = useState(null);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [list, setList] = useState(null);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);

  const loadSum = useCallback(() => adminApplicationSummary().then(setSum).catch((e) => notify(e.message)), [notify]);
  useEffect(() => { loadSum(); }, [loadSum]);
  useEffect(() => { const t = setTimeout(() => setSearch(q.trim()), 300); return () => clearTimeout(t); }, [q]);

  const load = useCallback(async (offset) => {
    setBusy(true);
    try {
      const rows = await adminApplications(search, status, PAGE, offset);
      setTotal(rows[0] ? Number(rows[0].total) : 0);
      setList((old) => (offset ? [...old, ...rows] : rows));
    } catch (e) { notify(e.message); setList((old) => old || []); }
    setBusy(false);
  }, [search, status, notify]);
  useEffect(() => { setList(null); load(0); }, [load]);

  const setRowStatus = (a, s) => {
    setList((old) => old && old.map((x) => (x.job_id === a.job_id && x.student_id === a.student_id ? { ...x, status: s, updated_at: new Date().toISOString() } : x)));
    loadSum();
  };

  const exportCsv = async () => {
    setBusy(true);
    try {
      const all = [];
      for (let offset = 0; offset < 20000; offset += 500) {
        const rows = await adminApplications(search, status, 500, offset);
        all.push(...rows);
        if (rows.length < 500) break;
      }
      const head = ['Applied on', 'Status', 'Job title', 'Company', 'Job city', 'Job type', 'Work mode', 'Salary', 'Student name', 'Reg no', 'Mobile', 'Email',
        'Qualification', 'College', 'Passing year', 'Student city', 'Skills', 'Message', 'Resume', 'Status updated'];
      const lines = all.map((a) => [dateTime(a.applied_at), STATUS_TEXT[a.status], a.job_title, a.company, a.job_city, a.job_type, a.job_mode, salaryText(a.salary_min, a.salary_max),
        a.name, a.reg_no, a.mobile, a.email, a.qualification, a.college, a.passout_year, a.city, a.skills, a.note, a.resume_path ? 'Yes' : 'No', dateTime(a.updated_at)].map(csvCell).join(','));
      const blob = new Blob([`﻿${[head.map(csvCell).join(','), ...lines].join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
      const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `jobnexa24-applications-${new Date().toLocaleDateString('en-CA')}.csv` });
      link.click();
      URL.revokeObjectURL(link.href);
      notify(`Downloaded ${all.length} applications`);
    } catch (e) { notify(e.message); }
    setBusy(false);
  };

  return (
    <>
      {sum && (
        <div className="emp-stats five">
          <StatCard icon={ClipboardCheck} value={sum.total} label="Applications" tone="blue" />
          <StatCard icon={CalendarPlus} value={sum.today} label="Applied today" tone="green" />
          <StatCard icon={TrendingUp} value={sum.week} label="In 7 days" tone="violet" />
          <StatCard icon={UsersRound} value={sum.in_process} label="Shortlisted / interview" tone="gold" />
          <StatCard icon={Star} value={sum.selected} label="Selected" tone="rose" />
        </div>
      )}
      <div className="st-bar">
        <label className="st-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search student, mobile, reg. no., company or job" aria-label="Search applications" />
        </label>
        <button type="button" className="btn ghost" onClick={exportCsv} disabled={busy || !total}><Download size={17} />Download Excel (CSV)</button>
      </div>
      <div className="ap-filters" role="group" aria-label="Filter by status">
        <button type="button" aria-pressed={!status} onClick={() => setStatus('')}>All</button>
        {STATUSES.map((s) => <button type="button" key={s} aria-pressed={status === s} onClick={() => setStatus(s)}>{STATUS_TEXT[s]}</button>)}
      </div>
      {list && <p className="muted st-count">{total} {total === 1 ? 'application' : 'applications'}{search ? ` match “${search}”` : ''}, newest first</p>}
      {!list ? <p className="empty" role="status">Loading applications…</p>
        : list.length === 0 ? <div className="card ap-empty"><ClipboardCheck size={28} /><p>No applications yet{status || search ? ' for this filter' : ''}.</p></div>
          : list.map((a) => <ApplicationCard key={`${a.job_id}-${a.student_id}`} a={a} onStatus={(s) => setRowStatus(a, s)} />)}
      {list && list.length < total && (
        <button type="button" className="btn ghost more" disabled={busy} onClick={() => load(list.length)}>{busy ? 'Loading…' : 'Show more applications'}</button>
      )}
    </>
  );
}
