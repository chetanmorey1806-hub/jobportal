import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, GraduationCap, Mail, MapPin, Phone, UsersRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getPostedJob, jobApplicants, setApplicantStatus } from '../../lib/api';
import { shortDate, STATUS_TEXT } from '../../components/PostedJobDetail';
import { jobState } from './EmployerHome';

const FILTERS = [['', 'All'], ...Object.entries(STATUS_TEXT)];

// /employer/jobs/:id — everyone who applied to one job.
export default function Applicants() {
  const { id } = useParams();
  const { user, resumeLink, notify } = useAuth();
  const [job, setJob] = useState(null);
  const [list, setList] = useState(null);
  const [error, setError] = useState('');
  const [show, setShow] = useState('');

  useEffect(() => {
    Promise.all([getPostedJob(id), jobApplicants(id)])
      .then(([j, a]) => { if (!j) throw new Error('This job was not found.'); setJob(j); setList(a); })
      .catch((e) => setError(e.message));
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
              <p className="muted-dark"><GraduationCap size={15} /> {[a.qualification, a.college, a.passout_year && `passed ${a.passout_year}`].filter(Boolean).join(', ') || 'Education not added'}</p>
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
    </>
  );
}
