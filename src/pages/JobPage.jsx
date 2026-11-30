import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import JobDetail from '../components/JobDetail';
import { jobById } from '../data/jobs';

export default function JobPage() {
  const job = jobById(useParams().id);
  const navigate = useNavigate();
  if (!job) return <div className="wrap empty"><h1>This job is no longer available</h1><Link className="btn" to="/jobs">See all jobs</Link></div>;
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/jobs'));
  return (
    <div className="wrap narrow">
      <button type="button" className="back" onClick={back}><ArrowLeft size={19} />Back</button>
      <JobDetail key={job.id} job={job} />
    </div>
  );
}
