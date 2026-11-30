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
    if (get('exp') === 'fresher' && j.minExp > 0) return false;
    if (get('exp') === 'experienced' && j.minExp === 0) return false;
    if (get('sal') && j.salaryMax < Number(get('sal'))) return false;
    if (get('days') && j.postedDaysAgo > Number(get('days'))) return false;
    return true;
  });
  return list.sort((a, b) =>
    get('sort') === 'salary' ? b.salaryMax - a.salaryMax : a.postedDaysAgo - b.postedDaysAgo);
}
