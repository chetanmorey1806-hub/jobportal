import { useSearchParams } from 'react-router-dom';
import JobCard from '../components/JobCard';
import JobDetail from '../components/JobDetail';
import SearchBar from '../components/SearchBar';
import { categories, jobs, jobTypes, modes } from '../data/jobs';
import { filterJobs } from '../lib/search';
import { useMedia } from '../lib/useMedia';

const same = (list) => list.map((x) => [x, x]);
const FILTERS = [
  ['days', 'Date posted', [['0', 'Today'], ['3', 'Last 3 days'], ['7', 'Last 7 days']]],
  ['type', 'Job type', same(jobTypes)],
  ['exp', 'Experience', [['fresher', 'Fresher'], ['experienced', 'Experienced']]],
  ['sal', 'Pay', [['15000', '₹15,000+ a month'], ['25000', '₹25,000+ a month'], ['40000', '₹40,000+ a month']]],
  ['mode', 'Work mode', same(modes)],
  ['cat', 'Category', same(categories)],
];

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const wide = useMedia('(min-width: 1024px)');
  const list = filterJobs(jobs, params);
  const active = list.find((j) => j.id === params.get('job')) || list[0];

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    next.delete('job');
    setParams(next, { replace: true });
  };
  const jobLink = (id) => {
    const next = new URLSearchParams(params);
    next.set('job', id);
    return `/jobs?${next}`;
  };
  const anyFilter = FILTERS.some(([k]) => params.get(k));
  const clear = () => {
    const next = new URLSearchParams(params);
    FILTERS.forEach(([k]) => next.delete(k));
    setParams(next, { replace: true });
  };

  return (
    <>
      <div className="search-strip">
        <SearchBar />
        <div className="pills" role="group" aria-label="Filters">
          {FILTERS.map(([key, label, options]) => (
            <select key={key} className={`pill ${params.get(key) ? 'on' : ''}`} aria-label={label}
              value={params.get(key) || ''} onChange={(e) => set(key, e.target.value)}>
              <option value="">{label}</option>
              {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          ))}
          {anyFilter && <button type="button" className="pill plain" onClick={clear}>Clear filters</button>}
        </div>
      </div>

      <div className="wrap">
        <h1 className="sr">Job search results</h1>
        <div className="result-bar">
          <span aria-live="polite">{list.length} {list.length === 1 ? 'job' : 'jobs'}</span>
          <label>Sort by{' '}
            <select value={params.get('sort') || ''} onChange={(e) => set('sort', e.target.value)}>
              <option value="">Date</option>
              <option value="salary">Highest pay</option>
            </select>
          </label>
        </div>

        {list.length === 0 ? (
          <div className="empty">
            <h2>No jobs match this search</h2>
            <p>Check the spelling, try a shorter keyword, or remove filters.</p>
            <button type="button" className="btn" onClick={() => setParams({})}>Show all jobs</button>
          </div>
        ) : (
          <div className="split">
            <div className="split-list">
              {list.map((j) => (
                <JobCard key={j.id} job={j} selected={wide && j.id === active.id}
                  to={wide ? jobLink(j.id) : undefined} replace={wide} />
              ))}
            </div>
            {wide && <div className="split-detail"><JobDetail key={active.id} job={active} as="h2" /></div>}
          </div>
        )}
      </div>
    </>
  );
}
