import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Banknote, BriefcaseBusiness, CalendarDays, CircleCheck, Clock, FileText, GraduationCap, MapPin, Share2, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatTime, friendlyDate, postedLabel } from '../lib/dates';
import { experience, place, salary } from '../lib/format';
import ApplyDialog from './ApplyDialog';
import CompanyLogo from './CompanyLogo';
import SaveButton from './SaveButton';
import { celebrate } from '../lib/celebrate';

const Fact = ({ icon: Icon, label, children }) => (
  <div className="fact"><Icon size={20} /><div><b>{label}</b><span>{children}</span></div></div>
);

export default function JobDetail({ job, as: Heading = 'h1' }) {
  const { user, loading, unlimited, freeLeft, apply, notify } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const loc = useLocation();
  const applied = user?.applications.some((a) => a.jobId === job.id);

  // With a resume on the profile, one tap applies. Otherwise ask for it (and the paywall shows when needed).
  const start = async () => {
    if (!user) return navigate('/login', { state: { from: loc.pathname + loc.search } });
    if (!user.resume || (!unlimited && freeLeft === 0)) return setOpen(true);
    setBusy(true);
    try {
      await apply(job.id, { mobile: user.mobile, note: '' });
      notify(unlimited ? 'Application sent' : `Application sent. ${freeLeft - 1} free left`);
      celebrate();
    } catch (e) {
      if (e.message === 'LIMIT') setOpen('limit');
      else notify(e.message);
    }
    setBusy(false);
  };

  const share = async () => {
    const url = `${window.location.origin}/jobs/${job.id}`;
    try {
      if (navigator.share) await navigator.share({ title: job.title, url });
      else { await navigator.clipboard.writeText(url); notify('Job link copied'); }
    } catch (e) { if (e.name !== 'AbortError') notify('Could not share this job'); }
  };

  return (
    <section className="detail" aria-label="Job details">
      <div className="detail-head">
        <div className="detail-id">
          <CompanyLogo name={job.company} large />
          <div>
            <Heading className="detail-title">{job.title}</Heading>
            <p className="detail-company">{job.company}</p>
          </div>
        </div>
        <p>{place(job)}</p>
        <p>{salary(job)}, {job.type}</p>
        <div className="actions apply-bar">
          {applied
            ? <span className="btn done"><CircleCheck size={18} />Applied</span>
            : <button type="button" className="btn" onClick={start} disabled={busy || loading}>{busy ? 'Applying…' : 'Apply now'}</button>}
          <SaveButton job={job} />
          <button type="button" className="icon-btn" aria-label="Share job" onClick={share}><Share2 size={20} /></button>
        </div>
        {user?.resume && !applied && <p className="cv-line"><FileText size={16} />Applies with {user.resume.name}. <Link to="/profile">Change</Link></p>}
      </div>

      <div className="detail-body">
        <p className="demo-note">Sample listing. This job and interview are not real.</p>
        <div className="interview-box">
          <h3><CalendarDays size={20} />Interview {friendlyDate(job.interview.date)}</h3>
          <p><Clock size={16} />{formatTime(job.interview.time)}, {job.interview.mode}</p>
          <p><MapPin size={16} />{job.interview.venue}</p>
          <p className="muted">Keep ready: {job.interview.bring}</p>
        </div>

        <h3>Job details</h3>
        <div className="facts">
          <Fact icon={Banknote} label="Pay">{salary(job)}</Fact>
          <Fact icon={BriefcaseBusiness} label="Job type">{job.type}, {job.mode}</Fact>
          <Fact icon={Clock} label="Experience">{experience(job)}</Fact>
          <Fact icon={Users} label="Openings">{job.openings}</Fact>
          <Fact icon={GraduationCap} label="Qualification">{job.qualification}</Fact>
        </div>

        <h3>Skills</h3>
        <div className="chips">{job.skills.map((s) => <span className="chip" key={s}>{s}</span>)}</div>

        <h3>Full job description</h3>
        <p>{job.company} is hiring {job.openings} people for the {job.title} role. {job.minExp === 0 ? 'Students and freshers can apply; training is provided.' : 'Relevant work experience is required.'}</p>
        <h4>What you will do</h4>
        <ul>{job.duties.map((d) => <li key={d}>{d}</li>)}</ul>
        <p className="muted">{postedLabel(job.postedDaysAgo)}. Job ID {job.id}</p>
      </div>
      {open && <ApplyDialog job={job} limitReached={open === 'limit'} onClose={() => setOpen(false)} />}
    </section>
  );
}
