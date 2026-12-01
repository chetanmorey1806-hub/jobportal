import { Link } from 'react-router-dom';
import { CircleCheck, ExternalLink, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { postedLabel } from '../lib/dates';
import CompanyLogo from './CompanyLogo';
import SaveButton from './SaveButton';

export default function RealJobCard({ job, to, selected, replace }) {
  const { user } = useAuth();
  const applied = user?.tracked?.some((t) => t.job.id === job.id);
  return (
    <article className={`card job-card ${selected ? 'selected' : ''}`}>
      <div className="job-card-head">
        <CompanyLogo name={job.company} />
        <div className="job-card-title">
          <h3><Link className="stretch" to={to || `/jobs/${job.id}`} replace={replace} preventScrollReset aria-current={selected || undefined}>{job.title}</Link></h3>
          <p className="muted-dark">{job.company}</p>
        </div>
        <SaveButton job={job} />
      </div>
      <p className="job-line place"><MapPin size={16} />{job.place}</p>
      <div className="chips">
        {job.salary && <span className="chip strong">{job.salary}</span>}
        {job.entry && job.type !== 'Internship' && <span className="chip strong">Entry level</span>}
        {job.type && <span className="chip">{job.type}</span>}
        {job.mode && <span className="chip">{job.mode}</span>}
        {job.category !== 'Other' && <span className="chip">{job.category}</span>}
      </div>
      <div className="job-foot">
        {applied
          ? <span className="job-line green"><CircleCheck size={16} />Applied</span>
          : <span className="job-line blue"><ExternalLink size={16} />{job.source === 'Himalayas' ? 'Apply on Himalayas' : 'Apply on company site'}</span>}
        {job.postedDaysAgo != null && job.postedDaysAgo < 999 && <span className="muted">{postedLabel(job.postedDaysAgo)}</span>}
      </div>
      <span className="muted">Source: {job.source}</span>
    </article>
  );
}
