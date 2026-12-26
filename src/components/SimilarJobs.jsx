import { useJobs } from '../context/JobsContext';
import { similarJobs } from '../lib/related';
import RealJobCard from './RealJobCard';

// Bottom of a job page: more jobs like this one, so the search does not end here.
export default function SimilarJobs({ job }) {
  const { jobs } = useJobs();
  const list = similarJobs(job, jobs);
  if (!list.length) return null;
  return (
    <section className="similar" aria-labelledby="similar-h">
      <div className="sec-head"><h2 id="similar-h">Similar jobs</h2></div>
      <div className="similar-grid">
        {list.map((j) => <RealJobCard key={j.id} job={j} />)}
      </div>
    </section>
  );
}
