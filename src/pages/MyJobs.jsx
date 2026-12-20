import { Link } from 'react-router-dom';
import { BadgeCheck, Bookmark, ClipboardCheck } from 'lucide-react';
import { STATUS_TEXT } from '../components/PostedJobDetail';
import RealJobCard from '../components/RealJobCard';
import TrackedCard from '../components/TrackedCard';
import { useAuth } from '../context/AuthContext';

const shortDate = (iso) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

function Empty({ icon: Icon, title, text }) {
  return (
    <div className="empty">
      <Icon size={40} className="empty-ic" />
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="btn" to="/jobs">Find jobs</Link>
    </div>
  );
}

// /applied-jobs: jobs the student applied to, with the interview date for each.
export function AppliedJobs() {
  const { user } = useAuth();
  const tracked = user.tracked || [];
  const posted = (user.postedApps || []).filter((a) => a.job);
  const count = tracked.length + posted.length;

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div><h1>Applied jobs</h1><p>{count ? `${count} ${count === 1 ? 'job' : 'jobs'} you applied to` : 'Jobs you apply to will appear here'}</p></div>
          <Link className="btn ghost" to="/saved-jobs"><Bookmark size={18} />Saved jobs</Link>
        </div>
      </div>
      <div className="wrap lift">
        {posted.map((a) => (
          <article className="card row-card" key={a.jobId}>
            <div>
              <span className="verified"><BadgeCheck size={14} />JobNexa24 job</span>
              <h3><Link className="stretch" to={`/jobs/${a.jobId}`}>{a.job.title}</Link></h3>
              <p className="muted-dark">{a.job.company}, {a.job.city}</p>
            </div>
            <div className="row-side">
              <p><b>Status:</b> <span className={`st st-${a.status}`}>{STATUS_TEXT[a.status] || 'Applied'}</span></p>
              <p className="muted">Applied on {shortDate(a.appliedAt)}</p>
            </div>
          </article>
        ))}
        {tracked.map((t) => <TrackedCard key={t.job.id} item={t} />)}
        {!count && <Empty icon={ClipboardCheck} title="No applications yet" text="Apply to a job and it will show here with its interview date." />}
      </div>
    </>
  );
}

// /saved-jobs: jobs the student bookmarked to look at later.
export function SavedJobs() {
  const { user } = useAuth();
  const savedReal = user.savedReal || [];
  const count = savedReal.length;

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div><h1>Saved jobs</h1><p>{count ? `${count} ${count === 1 ? 'job' : 'jobs'} saved for later` : 'Jobs you bookmark will appear here'}</p></div>
          <Link className="btn ghost" to="/applied-jobs"><ClipboardCheck size={18} />Applied jobs</Link>
        </div>
      </div>
      <div className="wrap lift">
        {count > 0 && <div className="grid">{savedReal.map((j) => <RealJobCard key={j.id} job={j} />)}</div>}
        {!count && <Empty icon={Bookmark} title="No saved jobs yet" text="Tap the bookmark on any job to keep it here." />}
      </div>
    </>
  );
}
