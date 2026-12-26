import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import RealJobDetail from '../components/RealJobDetail';
import PostedJobDetail from '../components/PostedJobDetail';
import { useJobs } from '../context/JobsContext';
import SimilarJobs from '../components/SimilarJobs';

export default function JobPage() {
  const { id } = useParams();
  const { jobs } = useJobs();
  const posted = id.startsWith('jn-');
  const real = /^(gh|lv|hm)-/.test(id);
  const navigate = useNavigate();
  if (!real && !posted) return <div className="wrap empty"><h1>This job is no longer available</h1><Link className="btn" to="/jobs">See all jobs</Link></div>;
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/jobs'));
  return (
    <div className="wrap narrow">
      <button type="button" className="back" onClick={back}><ArrowLeft size={19} />Back</button>
      {posted ? <PostedJobDetail key={id} id={id} summary={jobs.find((j) => j.id === id)} remember />
        : <RealJobDetail key={id} id={id} summary={jobs.find((j) => j.id === id)} remember />}
      <SimilarJobs job={jobs.find((j) => j.id === id)} />
    </div>
  );
}
