import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import RealJobCard from '../components/RealJobCard';
import RealJobDetail from '../components/RealJobDetail';
import PostedJobDetail from '../components/PostedJobDetail';
import SearchBar from '../components/SearchBar';
import { useJobs } from '../context/JobsContext';
import { filterReal, uniqueValues } from '../lib/realSearch';
import { EXPERIENCE_OPTIONS } from '../lib/search';
import { SALARY_OPTIONS } from '../lib/salary';
import { GraduationCap } from 'lucide-react';
import { useMedia } from '../lib/useMedia';
import Skeleton from '../components/Skeleton';
import PullRefresh from '../components/PullRefresh';

const PAGE = 24;
const same = (list) => list.map((x) => [x, x]);
const DAYS = ['days', 'Date posted', [['0', 'Today'], ['3', 'Last 3 days'], ['7', 'Last 7 days'], ['30', 'Last 30 days']]];

export default function Jobs() {
  const { jobs: live, status, updatedAt, reload } = useJobs();
  const [params, setParams] = useSearchParams();
  const wide = useMedia('(min-width: 1024px)');
  const filters = [
    DAYS,
    ['exp', 'Experience', EXPERIENCE_OPTIONS],
    ['sal', 'Salary', SALARY_OPTIONS],
    ['type', 'Job type', same(uniqueValues(live, 'type'))],
    ['mode', 'Work mode', same(uniqueValues(live, 'mode'))],
    ['cat', 'Category', same(uniqueValues(live, 'category'))],
  ];
  const list = filterReal(live, params);

  // "Show more" resets by itself whenever the search changes.
  const searchKey = [...params].filter(([k]) => k !== 'job').join('&');
  const [more, setMore] = useState({ key: searchKey, n: PAGE });
  const shownCount = more.key === searchKey ? more.n : PAGE;
  const shown = list.slice(0, shownCount);
  const active = shown.find((j) => j.id === params.get('job')) || shown[0];

  const change = (edit) => {
    const next = new URLSearchParams(params);
    edit(next);
    next.delete('job');
    setParams(next, { replace: true });
  };
  const set = (key, value) => change((p) => (value ? p.set(key, value) : p.delete(key)));
  const clear = () => change((p) => filters.forEach(([k]) => p.delete(k)));
  const jobLink = (id) => { const next = new URLSearchParams(params); next.set('job', id); return `/jobs?${next}`; };

  return (
    <>
      <PullRefresh onRefresh={reload} />
      <div className="search-strip">
        <SearchBar />
        <div className="pills" role="group" aria-label="Filters">
          <button type="button" className={`pill fresher-pill ${params.get('exp') === 'fresher' ? 'on' : ''}`} aria-pressed={params.get('exp') === 'fresher'}
            onClick={() => set('exp', params.get('exp') === 'fresher' ? '' : 'fresher')}>
            <GraduationCap size={16} />Freshers only
          </button>
          {filters.map(([key, label, options]) => (
            <select key={key} className={`pill ${params.get(key) ? 'on' : ''}`} aria-label={label}
              value={params.get(key) || ''} onChange={(e) => set(key, e.target.value)}>
              <option value="">{label}</option>
              {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          ))}
          {filters.some(([k]) => params.get(k)) && <button type="button" className="pill plain" onClick={clear}>Clear filters</button>}
        </div>
      </div>

      <div className="wrap">
        <h1 className="sr">Job search results</h1>

        {status === 'loading' && !live.length && <><p className="muted sk-note">Loading live jobs. The first load can take about 20 seconds.</p><Skeleton label="Loading live jobs" count={5} /></>}
        {status === 'error' && !live.length && (
          <div className="empty"><h2>Live jobs could not load</h2><p>Check your internet connection and try again.</p><button type="button" className="btn" onClick={reload}>Try again</button></div>
        )}

        {live.length > 0 && (
          <>
            <div className="result-bar">
              <span aria-live="polite">{list.length} {list.length === 1 ? 'job' : 'jobs'}</span>
              {updatedAt && <span>Updated {new Date(updatedAt).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span>}
            </div>

            {list.length === 0 ? (
              <div className="empty">
                <h2>No jobs match this search</h2>
                <p>Try a shorter keyword, a bigger city, or remove filters.</p>
                <Link className="btn" to="/jobs">Show all jobs</Link>
              </div>
            ) : (
              <div className="split">
                <div className="split-list">
                  {shown.map((j) => (
                    <RealJobCard key={j.id} job={j} selected={wide && j.id === active.id} to={wide ? jobLink(j.id) : undefined} replace={wide} />
                  ))}
                  {list.length > shownCount && (
                    <button type="button" className="btn ghost more" onClick={() => setMore({ key: searchKey, n: shownCount + PAGE })}>Show more jobs</button>
                  )}
                </div>
                {wide && (
                  <div className="split-detail">
                    {active.posted ? <PostedJobDetail key={active.id} id={active.id} summary={active} as="h2" remember={params.get('job') === active.id} />
                      : <RealJobDetail key={active.id} id={active.id} summary={active} as="h2" remember={params.get('job') === active.id} />}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
