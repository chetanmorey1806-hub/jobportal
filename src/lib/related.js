import { mixCompanies } from './realSearch';

// Jobs like this one: same kind of work first, then same city. One per company so the list stays varied.
const STOP = new Set(['and', 'or', 'the', 'of', 'for', 'in', 'at', 'to', 'a', 'an', 'with', 'senior', 'junior', 'sr', 'jr', 'lead', 'i', 'ii', 'iii', 'remote', 'india', 'intern', 'internship', 'full', 'time', 'part']);
const words = (s = '') => s.toLowerCase().split(/[^a-z0-9+#]+/).filter((w) => w.length > 1 && !STOP.has(w));
const city = (j) => (j.place || j.city || '').toLowerCase().split(/[,(]/)[0].trim();

export function similarJobs(job, jobs, limit = 6) {
  if (!job) return [];
  const mine = new Set(words(job.title));
  const here = city(job);
  return mixCompanies(
    jobs
      .filter((j) => j.id !== job.id && j.company !== job.company)
      .map((j) => {
        const shared = words(j.title).filter((w) => mine.has(w)).length;
        let s = shared * 3;
        if (job.category && j.category === job.category) s += 2;
        if (here && city(j) === here) s += 2;
        if (job.mode === 'Remote' && j.mode === 'Remote') s += 1;
        if (job.entry && j.entry) s += 1;
        return { j, s };
      })
      .filter(({ s }) => s >= 3)
      .sort((a, b) => b.s - a.s || (a.j.postedDaysAgo ?? 999) - (b.j.postedDaysAgo ?? 999))
      .map(({ j }) => j),
    limit,
    1,
  );
}

export const companyPath = (name) => `/company/${encodeURIComponent(name)}`;
