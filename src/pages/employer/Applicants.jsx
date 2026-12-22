import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Download, GraduationCap, Mail, MapPin, MessageSquareText, Phone, UsersRound } from 'lucide-react';
import Dialog from '../../components/Dialog';
import { useAuth } from '../../context/AuthContext';
import { getPostedJob, jobApplicants, jobMessages, messageApplicants, setApplicantStatus, walkinGoing } from '../../lib/api';
import { passText } from '../../lib/validate';
import { isOnline, shortDate, STATUS_TEXT, upcomingWalkin } from '../../components/PostedJobDetail';
import { jobState } from './EmployerHome';

const FILTERS = [['', 'All'], ...Object.entries(STATUS_TEXT)];
const AUDIENCE = [['all', 'Everyone (except Not selected)'], ['applied', 'Applied'], ['shortlisted', 'Shortlisted'], ['interview', 'Interview'], ['selected', 'Selected']];
const when = (d) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

// One message to many applicants: bell, phone notification and email.
function MessageDialog({ job, list, onClose }) {
  const { notify } = useAuth();
  const [audience, setAudience] = useState(list.some((a) => a.status === 'shortlisted') ? 'shortlisted' : 'all');
  const [body, setBody] = useState('');
  const [withLocation, setWithLocation] = useState(!isOnline(job));
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { jobMessages(job.dbId).then(setLog); }, [job.dbId]);

  const count = (v) => list.filter((a) => (v === 'all' ? a.status !== 'rejected' : a.status === v)).length;
  const send = async (e) => {
    e.preventDefault();
    if (body.trim().length < 5) return setError('Write a message of at least 5 characters.');
    setBusy(true);
    setError('');
    try {
      const n = await messageApplicants(job.dbId, audience, body.trim(), withLocation);
      notify(`Message sent to ${n} ${n === 1 ? 'student' : 'students'}`);
      onClose();
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <Dialog title="Message applicants" onClose={onClose}>
      <form className="msg-form" onSubmit={send} noValidate>
        <label className="field">Send to
          <select value={audience} onChange={(e) => setAudience(e.target.value)}>
            {AUDIENCE.map(([v, t]) => <option key={v} value={v}>{t} ({count(v)})</option>)}
          </select>
        </label>
        <label className="field">Message
          <textarea rows={5} maxLength={500} value={body} onChange={(e) => setBody(e.target.value)}
            placeholder={'For example: Interview on Monday at 10 AM. Bring your resume, a photo ID and 2 photos. Ask for Priya at reception.'} />
          <small className="hint">{body.length} / 500</small>
        </label>
        <label className="msg-check">
          <input type="checkbox" checked={withLocation} onChange={(e) => setWithLocation(e.target.checked)} />
          <span>Add the {upcomingWalkin(job) && !isOnline(job) ? 'interview venue' : 'office address'} with a link to the map</span>
        </label>
        <p className="hint">Students get it in the app, on their phone and by email. Up to 5 messages a day for one job.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn block" disabled={busy || !count(audience)}>{busy ? 'Sending…' : `Send to ${count(audience)} ${count(audience) === 1 ? 'student' : 'students'}`}</button>
      </form>
      {log.length > 0 && (
        <>
          <h3>Sent earlier</h3>
          <ul className="msg-log">
            {log.map((m) => <li key={m.id}>{m.body}<small>{when(m.created_at)} · {AUDIENCE.find(([v]) => v === m.audience)?.[1]} · {m.recipients} {m.recipients === 1 ? 'student' : 'students'}</small></li>)}
          </ul>
        </>
      )}
    </Dialog>
  );
}

// /employer/jobs/:id — everyone who applied to one job.
export default function Applicants() {
  const { id } = useParams();
  const { user, resumeLink, notify } = useAuth();
  const [job, setJob] = useState(null);
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [show, setShow] = useState('');
  const [going, setGoing] = useState(null);
  const [writing, setWriting] = useState(false);

  useEffect(() => {
    Promise.all([getPostedJob(id), jobApplicants(id)])
      .then(([j, a]) => { if (!j) throw new Error('This job was not found.'); setJob(j); setList(a); })
      .catch((e) => setError(e.message));
    walkinGoing(id).then(setGoing).catch(() => {});
  }, [id]);

  const setStatus = async (a, status) => {
    const before = list;
    setList(list.map((x) => (x.student_id === a.student_id ? { ...x, status } : x)));
    try { await setApplicantStatus(id, a.student_id, status); notify(`${a.name}: ${STATUS_TEXT[status]}`); } catch (e) { setList(before); notify(e.message); }
  };
  const openResume = async (a) => {
    const tab = window.open('', '_blank'); // open now, so the phone does not block the pop-up
    try { const url = await resumeLink(a.resume_path); if (tab) tab.location = url; else window.location.assign(url); } catch (e) { tab?.close(); notify(e.message); }
  };

  if (error) return <div className="wrap empty"><h1>{error}</h1><Link className="btn" to={user.role === 'employer' ? '/employer' : '/admin'}>Back</Link></div>;
  if (!job) return <p className="empty" role="status">Loading applicants…</p>;

  const shown = show ? list.filter((a) => a.status === show) : list;
  const [key, label] = jobState(job);

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div>
            <Link className="band-back" to={user.role === 'employer' ? '/employer' : '/admin'}><ArrowLeft size={17} />Back</Link>
            <h1>{job.title}</h1>
            <p>{job.company} · {job.city} · <span className={`st st-${key}`}>{label}</span></p>
          </div>
        </div>
      </div>
      <div className="wrap lift">
        <div className="tabs" role="group" aria-label="Filter applicants">
          {FILTERS.map(([v, t]) => {
            const n = v ? list.filter((a) => a.status === v).length : list.length;
            return <button key={v} type="button" aria-pressed={show === v} onClick={() => setShow(v)}>{t} <span className="count">{n}</span></button>;
          })}
        </div>

        {(list.length > 0 || (going?.count > 0 && upcomingWalkin(job))) && (
          <div className="ap-tools">
            {upcomingWalkin(job) && going && (
              <span className="ap-going"><CalendarCheck size={17} />{going.count} {going.count === 1 ? 'student says' : 'students say'} they are {isOnline(job) ? 'joining' : 'coming'}</span>
            )}
            {list.length > 0 && <button type="button" className="btn" onClick={() => setWriting(true)}><MessageSquareText size={17} />Message applicants</button>}
          </div>
        )}

        {list.length === 0 && (
          <div className="empty">
            <UsersRound size={40} className="empty-ic" />
            <h2>No applicants yet</h2>
            <p>{key === 'live' ? 'Students who apply will appear here, and you get an email for each one.' : 'Applicants appear here once the job is live.'}</p>
          </div>
        )}
        {list.length > 0 && shown.length === 0 && <p className="muted">Nobody in this list yet.</p>}

        {shown.map((a) => (
          <article className="card applicant" key={a.student_id}>
            <div className="applicant-main">
              <h3>{a.name} {a.reg_no && <span className="reg-pill">{a.reg_no}</span>}</h3>
              <p className="muted-dark"><GraduationCap size={15} /> {[a.qualification, a.college, passText(a.passout_year)].filter(Boolean).join(', ') || 'Education not added'}</p>
              {a.city && <p className="muted-dark"><MapPin size={15} /> {a.city}</p>}
              {a.skills && <div className="chips">{a.skills.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 8).map((s) => <span className="chip" key={s}>{s}</span>)}</div>}
              {a.note && <p className="applicant-note">“{a.note}”</p>}
              <p className="muted">Applied on {shortDate(a.applied_at)}</p>
            </div>
            <div className="applicant-side">
              <a className="btn ghost" href={`tel:+91${a.mobile}`}><Phone size={17} />{a.mobile}</a>
              <a className="btn ghost" href={`mailto:${a.email}?subject=${encodeURIComponent(`${job.title} at ${job.company}`)}`}><Mail size={17} />Email</a>
              {a.resume_path
                ? <button type="button" className="btn" onClick={() => openResume(a)}><Download size={17} />Resume</button>
                : <span className="muted">No resume</span>}
              <label className="field applicant-status">Status
                <select value={a.status} onChange={(e) => setStatus(a, e.target.value)}>
                  {Object.entries(STATUS_TEXT).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </label>
            </div>
          </article>
        ))}
      </div>
      {writing && <MessageDialog job={job} list={list} onClose={() => setWriting(false)} />}
    </>
  );
}
