export const EXPERIENCE_OPTIONS = [
  ['fresher', 'Fresher (0 years)'],
  ['0-1', '0–1 Years'],
  ['1-2', '1–2 Years'],
  ['2-3', '2–3 Years'],
  ['3-5', '3–5 Years'],
  ['5-10', '5–10 Years'],
  ['10+', '10+ Years'],
];

export function matchesExperience(job, selected) {
  if (!selected) return true;
  const years = Number.isFinite(job.minExp) ? job.minExp : job.entry ? 0 : null;
  if (selected === 'fresher') return years === 0;
  if (selected === 'experienced') return years === null ? !job.entry : years > 0;
  if (years === null) return false;
  if (selected === '0-1') return years > 0 && years <= 1;
  if (selected === '1-2') return years > 1 && years <= 2;
  if (selected === '2-3') return years > 2 && years <= 3;
  if (selected === '3-5') return years > 3 && years <= 5;
  if (selected === '5-10') return years > 5 && years < 10;
  if (selected === '10+') return years >= 10;
  return true;
}

export function filterJobs(jobs, params) {
  const get = (k) => (params.get(k) || '').trim();
  const words = get('q').toLowerCase().split(/\s+/).filter(Boolean);
  const loc = get('l').toLowerCase();
  const list = jobs.filter((j) => {
    const text = [j.title, j.company, j.category, j.type, j.qualification, ...j.skills].join(' ').toLowerCase();
    if (!words.every((w) => text.includes(w))) return false;
    if (loc && !`${j.city} ${j.mode}`.toLowerCase().includes(loc)) return false;
    if (get('type') && j.type !== get('type')) return false;
    if (get('mode') && j.mode !== get('mode')) return false;
    if (get('cat') && j.category !== get('cat')) return false;
    if (!matchesExperience(j, get('exp'))) return false;
    if (get('sal') && j.salaryMax < Number(get('sal'))) return false;
    if (get('days') && j.postedDaysAgo > Number(get('days'))) return false;
    return true;
  });
  return list.sort((a, b) =>
    get('sort') === 'salary' ? b.salaryMax - a.salaryMax : a.postedDaysAgo - b.postedDaysAgo);
}
