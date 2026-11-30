import { Link, useSearchParams } from 'react-router-dom';
import InterviewCard from '../components/InterviewCard';
import { UPCOMING_DAYS } from '../config';
import { useAuth } from '../context/AuthContext';
import { jobs } from '../data/jobs';
import { addDays, daysFromToday, fromKey, startOfDay, toKey } from '../lib/dates';

export default function Interviews() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'upcoming' ? 'upcoming' : 'today';
  const day = params.get('day');
  const mine = params.get('mine') === '1' && Boolean(user);

  const set = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) v ? next.set(k, v) : next.delete(k);
    setParams(next, { replace: true });
  };

  const pool = jobs
    .filter((j) => !mine || user.applications.some((a) => a.jobId === j.id && a.interviewDate === j.interview.date))
    .sort((a, b) => (a.interview.date + a.interview.time).localeCompare(b.interview.date + b.interview.time));
  const today = pool.filter((j) => daysFromToday(j.interview.date) === 0);
  const upcoming = pool.filter((j) => { const n = daysFromToday(j.interview.date); return n > 0 && n <= UPCOMING_DAYS; });
  const shown = tab === 'today' ? today : upcoming.filter((j) => !day || j.interview.date === day);
  const week = Array.from({ length: UPCOMING_DAYS }, (_, i) => toKey(addDays(startOfDay(), i + 1)));

  return (
    <div className="wrap">
      <h1 className="page-title">Interviews</h1>
      <div className="tabs" role="group" aria-label="Interview period">
        <button type="button" aria-pressed={tab === 'today'} onClick={() => set({ tab: '', day: '' })}>Today <span className="count">{today.length}</span></button>
        <button type="button" aria-pressed={tab === 'upcoming'} onClick={() => set({ tab: 'upcoming' })}>Upcoming {UPCOMING_DAYS} days <span className="count">{upcoming.length}</span></button>
      </div>

      {tab === 'upcoming' && (
        <div className="week">
          {week.map((k) => {
            const d = fromKey(k);
            const n = upcoming.filter((j) => j.interview.date === k).length;
            return (
              <button type="button" key={k} aria-pressed={day === k} onClick={() => set({ day: day === k ? '' : k })}>
                <span>{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span><b>{d.getDate()}</b><small>{n} {n === 1 ? 'interview' : 'interviews'}</small>
              </button>
            );
          })}
        </div>
      )}

      {user && (
        <label className="check"><input type="checkbox" checked={mine} onChange={(e) => set({ mine: e.target.checked ? '1' : '' })} />Only jobs I applied to</label>
      )}

      <div className="grid">{shown.map((j) => <InterviewCard key={j.id} job={j} />)}</div>
      {!shown.length && (
        <div className="empty">
          <h2>{tab === 'today' ? 'No interviews today' : 'No interviews for this selection'}</h2>
          <p>{mine ? 'Apply to jobs to see your interviews here.' : 'Look at another day or browse jobs.'}</p>
          <Link className="btn" to="/jobs">Find jobs</Link>
        </div>
      )}
    </div>
  );
}
