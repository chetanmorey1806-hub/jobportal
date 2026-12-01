import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const Ctx = createContext(null);
export const useJobs = () => useContext(Ctx);

// Real vacancies from /api/jobs (see server/sources.js).
export function JobsProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', jobs: [], updatedAt: null });

  const load = useCallback(async () => {
    setState((s) => ({ ...s, status: 'loading' }));
    try {
      const res = await fetch('/api/jobs');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const { jobs, updatedAt } = await res.json();
      const now = Date.now();
      setState({
        status: 'ready', updatedAt,
        jobs: jobs.map((j) => ({ ...j, postedDaysAgo: j.postedAt ? Math.max(0, Math.floor((now - new Date(j.postedAt)) / 86400000)) : 999 })),
      });
    } catch {
      setState((s) => ({ ...s, status: 'error' }));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  return <Ctx.Provider value={{ ...state, reload: load }}>{children}</Ctx.Provider>;
}
