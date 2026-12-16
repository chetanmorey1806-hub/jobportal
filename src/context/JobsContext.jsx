import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { listPostedJobs } from '../lib/api';

const Ctx = createContext(null);
export const useJobs = () => useContext(Ctx);

// Real vacancies from /api/jobs (see server/sources.js), with jobs that companies posted on
// JobNexa24 (approved by an admin) always first.
export function JobsProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', live: [], updatedAt: null });
  const [posted, setPosted] = useState([]);

  const loadPosted = useCallback(() => listPostedJobs().then(setPosted, () => {}), []);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading' }));
    loadPosted();
    try {
      const res = await fetch('/api/jobs');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { jobs, updatedAt } = await res.json();
      const now = Date.now();
      setState({
        status: 'ready', updatedAt,
        live: jobs.map((j) => ({ ...j, postedDaysAgo: j.postedAt ? Math.max(0, Math.floor((now - new Date(j.postedAt)) / 86400000)) : 999 })),
      });
    } catch {
      setState((s) => ({ ...s, status: 'error' }));
    }
  }, [loadPosted]);
  useEffect(() => { load(); }, [load]);

  const jobs = posted.length ? [...posted, ...state.live] : state.live;
  return <Ctx.Provider value={{ status: state.status, updatedAt: state.updatedAt, jobs, posted, reload: load, reloadPosted: loadPosted }}>{children}</Ctx.Provider>;
}
