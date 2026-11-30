import { Link, useSearchParams } from 'react-router-dom';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';
import { jobById } from '../data/jobs';
import { formatTime, friendlyDate, isPast } from '../lib/dates';

export default function MyJobs() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'saved' ? 'saved' : 'applied';
  const applied = user.applications.map((a) => ({ ...a, job: jobById(a.jobId) })).filter((a) => a.job);
  const saved = user.saved.map(jobById).filter(Boolean);

  return (
    <div className="wrap">
      <h1 className="page-title">My jobs</h1>
      <div className="tabs" role="group" aria-label="My jobs">
        <button type="button" aria-pressed={tab === 'applied'} onClick={() => setParams({}, { replace: true })}>Applied <span className="count">{applied.length}</span></button>
        <button type="button" aria-pressed={tab === 'saved'} onClick={() => setParams({ tab: 'saved' }, { replace: true })}>Saved <span className="count">{saved.length}</span></button>
      </div>

      {tab === 'applied' && applied.map((a) => (
        <article className="card row-card" key={a.jobId}>
          <div>
            <span className="chip green-chip">Applied</span>
            <h3><Link className="stretch" to={`/jobs/${a.jobId}`}>{a.job.title}</Link></h3>
            <p className="muted-dark">{a.job.company}, {a.job.city}</p>
          </div>
          <div className="row-side">
            <p><b>{isPast(a.interviewDate, a.interviewTime) ? 'Interview was' : 'Interview'}:</b> {friendlyDate(a.interviewDate)}, {formatTime(a.interviewTime)}</p>
            <p className="muted">Applied on {new Date(a.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
          </div>
        </article>
      ))}
      {tab === 'saved' && <div className="grid">{saved.map((j) => <JobCard key={j.id} job={j} />)}</div>}

      {(tab === 'applied' ? applied : saved).length === 0 && (
        <div className="empty">
          <h2>{tab === 'applied' ? 'No applications yet' : 'No saved jobs yet'}</h2>
          <p>{tab === 'applied' ? 'Jobs you apply to will appear here.' : 'Tap the bookmark on a job to keep it here.'}</p>
          <Link className="btn" to="/jobs">Find jobs</Link>
        </div>
      )}
    </div>
  );
}
