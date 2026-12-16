import { useCallback, useEffect, useState } from 'react';
import { Activity, CalendarPlus, Download, GraduationCap, History, LogIn, Mail, MapPin, Phone, Search, Smartphone, TrendingUp } from 'lucide-react';
import StatCard from '../../components/StatCard';
import WhatsAppIcon from '../../components/WhatsAppIcon';
import { useAuth } from '../../context/AuthContext';
import { adminStudentEvents, adminStudents, adminStudentSummary } from '../../lib/api';

const PAGE = 50;
const KIND = { register: 'Registered', login: 'Logged in', open: 'Opened the app / site' };

// 16 Dec 2026, 3:28 pm (India time)
export const dateTime = (iso) => (iso ? new Date(iso).toLocaleString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata',
}) : '—');

// Ready-made messages for the WhatsApp and Email buttons. Edit the text here.
// On WhatsApp, *text* shows in bold.
const site = () => window.location.origin;
const waText = (s) => [
  `👋 Hello *${s.name}*,`,
  '',
  'Greetings from *JobNexa24*! 🎉',
  s.reg_no && `Your registration number: *${s.reg_no}*`,
  '',
  'Everything on JobNexa24 is *100% free* for you:',
  '✅ Apply to unlimited jobs',
  '🏛️ Latest government job updates',
  '📝 Build a professional resume in minutes',
  '🎯 Prepare for interviews with practice tests',
  '📅 Track all your interviews in one place',
  '',
  `🔗 Open JobNexa24: ${site()}`,
  '',
  'Keep your profile and resume updated so companies can reach you quickly. 💼',
  'Need any help? Just reply to this message. 🙂',
  '',
  'All the best for your career! 🚀',
  '— *Team JobNexa24*',
].filter((x) => typeof x === 'string').join('\n'); // drops the reg. no. line when there is none
const mailText = (s) => [
  `Hello ${s.name},`,
  '',
  'Greetings from JobNexa24!',
  s.reg_no && `Your registration number: ${s.reg_no}`,
  '',
  'Everything on JobNexa24 is 100% free for you:',
  '- Apply to unlimited jobs',
  '- Latest government job updates',
  '- Build a professional resume in minutes',
  '- Prepare for interviews with practice tests',
  '- Track all your interviews in one place',
  '',
  `Open JobNexa24: ${site()}`,
  '',
  'Keep your profile and resume updated so companies can reach you quickly.',
  'If you need any help, just reply to this email.',
  '',
  'All the best for your career!',
  'Team JobNexa24',
].filter((x) => typeof x === 'string').join('\n');
const waLink = (s) => `https://wa.me/91${s.mobile}?text=${encodeURIComponent(waText(s))}`;
const mailLink = (s) => `mailto:${s.email}?subject=${encodeURIComponent(`Welcome to JobNexa24, ${s.name}!`)}&body=${encodeURIComponent(mailText(s))}`;

function HistoryList({ id }) {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { adminStudentEvents(id).then(setList).catch((e) => setError(e.message)); }, [id]);
  if (error) return <p className="error">{error}</p>;
  if (!list) return <p className="muted" role="status">Loading history…</p>;
  if (!list.length) return <p className="muted">No activity saved yet. Activity is saved from today; older logins are not available.</p>;
  return (
    <ol className="st-history">
      {list.map((e, i) => (
        <li key={i}>
          <b>{KIND[e.kind] || e.kind}</b>
          <span>{dateTime(e.created_at)}</span>
          <span className="muted" title={e.user_agent || ''}><Smartphone size={14} /> {e.device || 'Device not known'}</span>
        </li>
      ))}
    </ol>
  );
}

function StudentCard({ s }) {
  const [open, setOpen] = useState(false);
  return (
    <article className="card st-card">
      <div className="st-top">
        <div>
          <h3>{s.name} {s.reg_no && <span className="reg-pill">{s.reg_no}</span>}</h3>
          <p className="muted-dark"><GraduationCap size={15} /> {[s.qualification, s.college, s.passout_year && `passed ${s.passout_year}`].filter(Boolean).join(', ') || 'Education not added'}
            {s.city && <><MapPin size={15} /> {s.city}</>}{s.has_resume ? ' · Resume added' : ''}</p>
        </div>
        <div className="st-actions">
          <a className="st-icon wa" href={waLink(s)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${s.name}`} title="Message on WhatsApp"><WhatsAppIcon size={22} /></a>
          <a className="st-icon mail" href={mailLink(s)} aria-label={`Email ${s.name}`} title="Send email"><Mail size={20} /></a>
          <a className="st-icon call" href={`tel:+91${s.mobile}`} aria-label={`Call ${s.name}`} title="Call"><Phone size={19} /></a>
        </div>
      </div>
      <dl className="st-grid">
        <div><dt>Mobile</dt><dd>{s.mobile}</dd></div>
        <div><dt>Email</dt><dd>{s.email}</dd></div>
        <div><dt>Registered</dt><dd>{dateTime(s.registered_at)}{s.reg_device && <small>{s.reg_device}</small>}</dd></div>
        <div><dt>Last login</dt><dd>{dateTime(s.last_login_at)}{Number(s.logins) > 0 && <small>{s.logins} {Number(s.logins) === 1 ? 'login' : 'logins'} saved</small>}</dd></div>
        <div><dt>Last active</dt><dd>{dateTime(s.last_seen_at)}{s.last_device && <small>{s.last_device}</small>}</dd></div>
      </dl>
      <button type="button" className="linkish" aria-expanded={open} onClick={() => setOpen(!open)}><History size={15} />{open ? 'Hide login history' : 'Login history'}</button>
      {open && <HistoryList id={s.id} />}
    </article>
  );
}

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

// Admin panel → Students
export default function AdminStudents() {
  const { notify } = useAuth();
  const [sum, setSum] = useState(null);
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [list, setList] = useState(null);
  const [total, setTotal] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => { adminStudentSummary().then(setSum).catch((e) => notify(e.message)); }, [notify]);
  // Search 300 ms after typing stops.
  useEffect(() => { const t = setTimeout(() => setSearch(q.trim()), 300); return () => clearTimeout(t); }, [q]);

  const load = useCallback(async (offset) => {
    setBusy(true);
    try {
      const rows = await adminStudents(search, PAGE, offset);
      setTotal(rows[0] ? Number(rows[0].total) : 0);
      setList((old) => (offset ? [...old, ...rows] : rows));
    } catch (e) { notify(e.message); }
    setBusy(false);
  }, [search, notify]);
  useEffect(() => { setList(null); load(0); }, [load]);

  const exportCsv = async () => {
    setBusy(true);
    try {
      const all = [];
      for (let offset = 0; offset < 20000; offset += 500) {
        const rows = await adminStudents(search, 500, offset);
        all.push(...rows);
        if (rows.length < 500) break;
      }
      const head = ['Name', 'Reg no', 'Mobile', 'Email', 'Qualification', 'College', 'Passing year', 'City', 'Resume', 'Registered', 'Registered on device', 'Last login', 'Logins saved', 'Last active', 'Last device'];
      const lines = all.map((s) => [s.name, s.reg_no, s.mobile, s.email, s.qualification, s.college, s.passout_year, s.city, s.has_resume ? 'Yes' : 'No',
        dateTime(s.registered_at), s.reg_device, dateTime(s.last_login_at), s.logins, dateTime(s.last_seen_at), s.last_device].map(csvCell).join(','));
      const blob = new Blob([`﻿${[head.map(csvCell).join(','), ...lines].join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `jobnexa24-students-${new Date().toLocaleDateString('en-CA')}.csv` });
      a.click();
      URL.revokeObjectURL(a.href);
      notify(`Downloaded ${all.length} students`);
    } catch (e) { notify(e.message); }
    setBusy(false);
  };

  return (
    <>
      {sum && (
        <div className="emp-stats five">
          <StatCard icon={GraduationCap} value={sum.total} label="Students registered" tone="blue" />
          <StatCard icon={CalendarPlus} value={sum.today} label="New today" tone="green" />
          <StatCard icon={TrendingUp} value={sum.week} label="New in 7 days" tone="violet" />
          <StatCard icon={Activity} value={sum.active_today} label="Active today" tone="teal" />
          <StatCard icon={LogIn} value={sum.logins_today} label="Logins today" tone="gold" />
        </div>
      )}
      <div className="st-bar">
        <label className="st-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, mobile, email or reg. no." aria-label="Search students" />
        </label>
        <button type="button" className="btn ghost" onClick={exportCsv} disabled={busy}><Download size={17} />Download Excel (CSV)</button>
      </div>
      {list && <p className="muted st-count">{total} {total === 1 ? 'student' : 'students'}{search ? ` match “${search}”` : ''}, newest first</p>}
      {!list ? <p className="empty" role="status">Loading students…</p>
        : list.length === 0 ? <p className="muted">No students found.</p>
          : list.map((s) => <StudentCard key={s.id} s={s} />)}
      {list && list.length < total && (
        <button type="button" className="btn ghost more" disabled={busy} onClick={() => load(list.length)}>{busy ? 'Loading…' : 'Show more students'}</button>
      )}
    </>
  );
}
