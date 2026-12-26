import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, BriefcaseBusiness, MapPin } from 'lucide-react';
import { useJobs } from '../context/JobsContext';
import CompanyLogo from '../components/CompanyLogo';
import RealJobCard from '../components/RealJobCard';
import Skeleton from '../components/Skeleton';
import ExperienceLink from '../components/ExperienceLink';

// Every open job from one company, from the same live list the job search uses.
export default function Company() {
  const { name: raw } = useParams();
  const name = decodeURIComponent(raw || '');
  const { jobs, status } = useJobs();
  const navigate = useNavigate();
  const list = jobs.filter((j) => j.company?.toLowerCase() === name.toLowerCase());
  const shown = list[0]?.company || name;
  // Places can hold several cities ("Bengaluru; Gurugram"): list each once, without "India".
  const cities = [...new Set(list.flatMap((j) => (j.place || '').split(/[,;/]/)).map((c) => c.trim()).filter((c) => c && !/^india$/i.test(c)))];
  const kinds = [...new Set(list.map((j) => j.category).filter(Boolean))];
  const verified = list.some((j) => j.posted);
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/jobs'));

  return (
    <>
      <div className="band co-band">
        <div className="wrap">
          <button type="button" className="band-back" onClick={back}><ArrowLeft size={18} />Back</button>
          <div className="co-hero">
            <CompanyLogo name={shown} large />
            <div>
              <h1>{shown}</h1>
              <p>
                {verified && <span className="co-verified"><BadgeCheck size={15} />Verified on JobNexa24</span>}
                {list.length > 0 && <span><BriefcaseBusiness size={15} />{list.length} open {list.length === 1 ? 'job' : 'jobs'}</span>}
                {cities.length > 0 && <span><MapPin size={15} />{cities.slice(0, 3).join(', ')}{cities.length > 3 ? ` +${cities.length - 3}` : ''}</span>}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="wrap">
        {kinds.length > 0 && <div className="chips co-kinds">{kinds.map((k) => <span key={k} className="chip">{k}</span>)}</div>}
        {status === 'loading' && !list.length ? <Skeleton label="Loading jobs" count={3} />
          : list.length === 0 ? (
            <div className="empty">
              <BriefcaseBusiness size={40} className="empty-ic" />
              <h2>No open jobs from {shown} right now</h2>
              <p>New jobs are added every day. Search for similar roles meanwhile.</p>
              <Link className="btn" to="/jobs">See all jobs</Link>
            </div>
          ) : (
            <div className="similar-grid co-jobs">{list.map((j) => <RealJobCard key={j.id} job={j} />)}</div>
          )}
        <div className="co-exp"><ExperienceLink company={shown} /></div>
      </div>
    </>
  );
}
