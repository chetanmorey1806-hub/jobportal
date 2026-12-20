import { Link } from 'react-router-dom';
import { History, MapPin, X } from 'lucide-react';
import { clearRecent, useRecentJobs } from '../lib/recent';
import CompanyLogo from './CompanyLogo';

// "Recently viewed" row on the home page. Hidden until the student has opened a job.
export default function RecentJobs() {
  const list = useRecentJobs();
  if (!list.length) return null;
  return (
    <section className="recent" aria-labelledby="recent-h">
      <div className="sec-head">
        <h2 id="recent-h"><History size={19} aria-hidden="true" />Recently viewed</h2>
        <button type="button" className="recent-clear" onClick={clearRecent}><X size={15} />Clear</button>
      </div>
      <ul className="recent-row">
        {list.map((j, i) => (
          <li key={j.id} style={{ '--i': i }}>
            <Link to={`/jobs/${j.id}`} className="recent-card">
              <CompanyLogo name={j.company} />
              <span className="recent-text">
                <b>{j.title}</b>
                <span>{j.company}</span>
                {j.place && <small><MapPin size={13} />{j.place}</small>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
