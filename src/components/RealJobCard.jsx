import { Link } from 'react-router-dom';
import { BadgeCheck, CalendarDays, CircleCheck, MapPin, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { postedLabel } from '../lib/dates';
import { interviewName, isOnline, shortDate, upcomingWalkin } from './PostedJobDetail';
import CompanyLogo from './CompanyLogo';
import SaveButton from './SaveButton';
import MatchBadge from './MatchBadge';
import { companyPath } from '../lib/related';

export default function RealJobCard({ job, to, selected, replace }) {
  const { user } = useAuth();
  const applied = job.posted ? user?.postedApps?.some((a) => a.jobId === job.id) : user?.tracked?.some((t) => t.job.id === job.id);
  const chips = [
    job.salary && ['strong', job.salary],
    job.entry && job.type !== 'Internship' && ['strong', 'Entry level'],
    job.type && ['', job.type],
    job.mode && job.mode !== 'On-site' && !job.place.includes(job.mode) && ['', job.mode],
  ].filter(Boolean).slice(0, 3);
  return (
    <article className={`card job-card ${selected ? 'selected' : ''}`}>
      <div className="job-card-head">
        <CompanyLogo name={job.company} />
        <div className="job-card-title">
          <h3><Link className="stretch" to={to || `/jobs/${job.id}`} replace={replace} preventScrollReset aria-current={selected || undefined}>{job.title}</Link></h3>
          <p className="co-name"><Link to={companyPath(job.company)} className="co-link">{job.company}</Link></p>
          <MatchBadge job={job} />
          {job.posted && <span className="verified"><BadgeCheck size={14} />JobNexa24 Verified</span>}
          {upcomingWalkin(job) && <span className={`walkin-chip${isOnline(job) ? ' online' : ''}`}>{isOnline(job) ? <Video size={13} /> : <CalendarDays size={13} />}{interviewName(job, true)} {shortDate(job.walkinDate).replace(/ \d{4}$/, '')}</span>}
        </div>
        <SaveButton job={job} />
      </div>
      <p className="job-line place"><MapPin size={16} />{job.place}</p>
      {chips.length > 0 && <div className="chips">{chips.map(([tone, text]) => <span key={text} className={`chip ${tone}`}>{text}</span>)}</div>}
      <div className="job-foot">
        <span className="muted">
          {job.postedDaysAgo != null && job.postedDaysAgo < 999 ? `${postedLabel(job.postedDaysAgo)} · ` : ''}{job.posted ? 'Apply on JobNexa24' : `via ${job.source.replace(' careers', '')}`}
        </span>
        {applied && <span className="job-line green"><CircleCheck size={16} />Applied</span>}
      </div>
    </article>
  );
}
