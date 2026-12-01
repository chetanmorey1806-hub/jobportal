import { Link, useSearchParams } from 'react-router-dom';
import RealJobCard from '../components/RealJobCard';
import TrackedCard from '../components/TrackedCard';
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

  const tracked = user.tracked || [];
  const savedReal = user.savedReal || [];
  const counts = { applied: applied.length + tracked.length, saved: saved.length + savedReal.length };

  return (
    <>
    <div className="band"><div className="wrap"><h1>My jobs</h1><p>Applied and saved jobs</p></div></div>
    <div className="wrap lift">
      <div className="tabs" role="group" aria-label="My jobs">
        <button type="button" aria-pressed={tab === 'applied'} onClick={() => setParams({}, { replace: true })}>Applied <span className="count">{counts.applied}</span></button>
        <button type="button" aria-pressed={tab === 'saved'} onClick={() => setParams({ tab: 'saved' }, { replace: true })}>Saved <span className="count">{counts.saved}</span></button>
      </div>

      {tab === 'applied' && tracked.map((t) => <TrackedCard key={t.job.id} item={t} />)}
      {tab === 'applied' && applied.map((a) => (
        <article className="card row-card" key={a.jobId}>
          <div>
            <span className="chip sample">Sample</span>
            <h3><Link className="stretch" to={`/jobs/${a.jobId}`}>{a.job.title}</Link></h3>
            <p className="muted-dark">{a.job.company}, {a.job.city}</p>
          </div>
          <div className="row-side">
            <p><b>{isPast(a.interviewDate, a.interviewTime) ? 'Interview was' : 'Interview'}:</b> {friendlyDate(a.interviewDate)}, {formatTime(a.interviewTime)}</p>
            <p className="muted">Applied on {new Date(a.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
          </div>
        </article>
      ))}
      {tab === 'saved' && <div className="grid">{savedReal.map((j) => <RealJobCard key={j.id} job={j} />)}{saved.map((j) => <JobCard key={j.id} job={j} />)}</div>}

      {counts[tab] === 0 && (
        <div className="empty">
          <h2>{tab === 'applied' ? 'No applications yet' : 'No saved jobs yet'}</h2>
          <p>{tab === 'applied' ? 'Jobs you apply to will appear here.' : 'Tap the bookmark on a job to keep it here.'}</p>
          <Link className="btn" to="/jobs">Find jobs</Link>
        </div>
      )}
    </div>
    </>
  );
}
