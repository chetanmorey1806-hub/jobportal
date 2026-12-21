import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Bookmark, ClipboardCheck } from 'lucide-react';
import { STATUS_TEXT } from '../components/PostedJobDetail';
import RealJobCard from '../components/RealJobCard';
import TrackedCard from '../components/TrackedCard';
import { STAGES, TrackPanel, stageOf } from '../components/AppTracker';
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

// /applied-jobs: jobs the student applied to, as a small status board (Applied → Test → Interview → Offer).
export function AppliedJobs() {
  const { user } = useAuth();
  const [show, setShow] = useState('');
  const tracked = (user.tracked || []).map((t) => ({ kind: 'tracked', id: t.job.id, at: t.appliedAt, item: t, stage: stageOf(user, { jobId: t.job.id, interviewDate: t.interviewDate }) }));
  const posted = (user.postedApps || []).filter((a) => a.job).map((a) => ({ kind: 'posted', id: a.jobId, at: a.appliedAt, item: a, stage: stageOf(user, { jobId: a.jobId, companyStatus: a.status }) }));
  const all = [...posted, ...tracked];
  const count = all.length;
  const n = (k) => all.filter((x) => x.stage === k).length;
  const list = show ? all.filter((x) => x.stage === show) : all;
  const active = count - n('rejected') - n('offer');

  return (
    <>
      <div className="band">
        <div className="wrap band-in">
          <div><h1>Applied jobs</h1><p>{count ? `${count} ${count === 1 ? 'job' : 'jobs'} you applied to${active ? `, ${active} still in progress` : ''}` : 'Jobs you apply to will appear here'}</p></div>
          <Link className="btn ghost" to="/saved-jobs"><Bookmark size={18} />Saved jobs</Link>
        </div>
      </div>
      <div className="wrap lift">
        {count > 0 && (
          <div className="trk-board" role="group" aria-label="Show applications by stage">
            <button type="button" aria-pressed={!show} onClick={() => setShow('')}><b>{count}</b>All</button>
            {STAGES.map(([k, label]) => (
              <button type="button" key={k} className={`st-${k}`} aria-pressed={show === k} onClick={() => setShow(show === k ? '' : k)}><b>{n(k)}</b>{label}</button>
            ))}
          </div>
        )}
        {list.map((x) => (x.kind === 'posted' ? (
          <article className="card row-card trk-card" key={x.id}>
            <div className="trk-main">
              <span className="verified"><BadgeCheck size={14} />JobNexa24 job</span>
              <h3><Link to={`/jobs/${x.id}`}>{x.item.job.title}</Link></h3>
              <p className="muted-dark">{x.item.job.company}, {x.item.job.city}</p>
              <p className="muted">Applied on {shortDate(x.at)} · Status: <span className={`st st-${x.item.status}`}>{STATUS_TEXT[x.item.status] || 'Applied'}</span></p>
              <TrackPanel jobId={x.id} job={x.item.job} companyStatus={x.item.status} />
            </div>
          </article>
        ) : <TrackedCard key={x.id} item={x.item} />))}
        {count > 0 && !list.length && <p className="empty muted">No applications at this stage.</p>}
        {!count && <Empty icon={ClipboardCheck} title="No applications yet" text="Apply to a job and track every step here: test, interview and offer." />}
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
