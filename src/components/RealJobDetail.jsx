import { Fragment, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CircleCheck, ExternalLink, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { postedLabel } from '../lib/dates';
import CompanyLogo from './CompanyLogo';
import SaveButton from './SaveButton';
import ShareJob from './ShareJob';
import ReportJob from './ReportJob';
import ExperienceLink from './ExperienceLink';
import SkillGap from './SkillGap';
import CoverLetter from './CoverLetter';
import Skeleton from './Skeleton';
import { rememberJob } from '../lib/recent';
import { companyPath } from '../lib/related';

const SHORT = 8;

function Blocks({ blocks: all }) {
  const [more, setMore] = useState(false);
  const blocks = more ? all : all.slice(0, SHORT);
  const out = [];
  blocks.forEach((b, i) => {
    if (b.t === 'li') {
      const last = out[out.length - 1];
      if (last?.list) last.list.push(b.text);
      else out.push({ list: [b.text], i });
    } else out.push({ ...b, i });
  });
  return (
    <>
      {out.map((b) => (
    <Fragment key={b.i}>
      {b.list ? <ul>{b.list.map((x, k) => <li key={k}>{x}</li>)}</ul> : b.t === 'h' ? <h4>{b.text}</h4> : <p className="para">{b.text}</p>}
    </Fragment>
      ))}
      {all.length > SHORT && (
        <button type="button" className="btn ghost read-more" aria-expanded={more} onClick={() => setMore(!more)}>
          {more ? 'Show less' : 'Read full description'}
        </button>
      )}
    </>
  );
}

// `summary` is the list entry (may be missing when a job link is opened directly).
export default function RealJobDetail({ id, summary, as: Heading = 'h1', remember = false }) {
  const { user, loading, trackJob, notify } = useAuth();
  const [full, setFull] = useState(null);
  const [error, setError] = useState('');
  const [clicked, setClicked] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    const stop = new AbortController();
    (async () => {
      try {
        const res = await fetch(`/api/job?id=${encodeURIComponent(id)}`, { signal: stop.signal });
        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
        setFull(body);
      } catch (e) {
        if (!stop.signal.aborted) setError(e.message || 'Could not load this job.');
      }
    })();
    return () => stop.abort();
  }, [id]);

  const job = summary || full;
  useEffect(() => { if (remember && job) rememberJob(job); }, [remember, job?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!job) return error
    ? <div className="empty"><h1>{error}</h1><Link className="btn" to="/jobs">See all jobs</Link></div>
    : <Skeleton kind="detail" label="Loading job…" />;

  const applied = user?.tracked?.some((t) => t.job.id === id);
  const text = full?.blocks ? full.blocks.map((b) => b.text).join(' ') : '';
  const mark = () => {
    try { trackJob(job); notify('Added to My jobs'); } catch (e) { notify(e.message); }
  };

  return (
    <section className="detail" aria-label="Job details">
      <div className="detail-head">
        <div className="detail-id">
          <CompanyLogo name={job.company} large />
          <div>
            <Heading className="detail-title">{job.title}</Heading>
            <p className="detail-company"><Link to={companyPath(job.company)}>{job.company}</Link></p>
          </div>
        </div>
        <p className="job-line"><MapPin size={17} />{job.place}</p>
        <div className="chips">
          {job.salary && <span className="chip strong">{job.salary}</span>}
          {[job.type, job.mode, job.category].filter((x) => x && x !== 'Other').map((x) => <span className="chip" key={x}>{x}</span>)}
        </div>
        <div className="actions apply-bar">
          <a className="btn" href={job.applyUrl} target="_blank" rel="noopener" onClick={() => setClicked(true)}>
            {job.source === 'Himalayas' ? 'Apply on Himalayas' : 'Apply on company site'}<ExternalLink size={17} />
          </a>
          <SaveButton job={job} />
        </div>
        <ShareJob job={job} />
      </div>
      <div className="detail-body">
        {!loading && <div className={`track ${clicked && !applied ? 'ask' : ''}`}>
          {applied
            ? <p className="green job-line"><CircleCheck size={18} />You applied. <Link to="/applied-jobs">Add your interview date</Link></p>
            : user
              ? <><p>{clicked ? 'Did you finish applying?' : 'Already applied on their site?'}</p><button type="button" className="btn ghost" onClick={mark}>Mark as applied</button></>
              : <p>You do not need an account here to apply. <Link to="/login" state={{ from: loc.pathname + loc.search }}>Log in</Link> only if you want to track it.</p>}
        </div>}
        <ExperienceLink company={job.company} />
        <ReportJob job={job} text={text} />
        {full && <SkillGap job={job} text={text} />}
        {!loading && <CoverLetter job={job} text={text} />}
        <h3>Full job description</h3>
        {full ? <Blocks blocks={full.blocks} /> : error ? <p>{error} You can still open the original listing with the apply button.</p> : <p className="muted" role="status">Loading description…</p>}
        <p className="muted src">
          {job.postedAt && <>{postedLabel(Math.max(0, Math.floor((Date.now() - new Date(job.postedAt)) / 86400000)))}. </>}
          Source: <a href={job.sourceUrl || job.applyUrl} target="_blank" rel="noopener">{job.source}</a>
        </p>
      </div>
    </section>
  );
}
