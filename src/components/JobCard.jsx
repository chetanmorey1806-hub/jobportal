import { Link } from 'react-router-dom';
import { CalendarDays, CircleCheck, SendHorizontal } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { friendlyDate, postedLabel } from '../lib/dates';
import { experience, place, salary } from '../lib/format';
import CompanyLogo from './CompanyLogo';
import SaveButton from './SaveButton';

export default function JobCard({ job, to, selected, replace }) {
  const { user } = useAuth();
  const applied = user?.applications.some((a) => a.jobId === job.id);
  return (
    <article className={`card job-card ${selected ? 'selected' : ''}`}>
      <div className="job-card-head">
        <CompanyLogo name={job.company} />
        <div className="job-card-title">
          <h3><Link className="stretch" to={to || `/jobs/${job.id}`} replace={replace} preventScrollReset aria-current={selected || undefined}>{job.title}</Link></h3>
          <p className="muted-dark">{job.company}</p>
          <p className="muted-dark">{place(job)}</p>
        </div>
        <SaveButton job={job} />
      </div>
      <div className="chips">
        <span className="chip sample">Sample</span>
        <span className="chip strong">{salary(job)}</span>
        <span className="chip">{job.type}</span>
        <span className="chip">{experience(job)}</span>
      </div>
      <p className="job-line blue"><CalendarDays size={16} />Interview: {friendlyDate(job.interview.date)}</p>
      <div className="job-foot">
        {applied
          ? <span className="job-line green"><CircleCheck size={16} />Applied</span>
          : <span className="job-line blue"><SendHorizontal size={16} />Easily apply</span>}
        <span className="muted">{postedLabel(job.postedDaysAgo)}</span>
      </div>
    </article>
  );
}
