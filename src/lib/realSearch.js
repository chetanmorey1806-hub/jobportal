import { matchesExperience } from './search.js';
import { matchesSalary } from './salary.js';

const alias = (s) => s.toLowerCase().replace(/bangalore/g, 'bengaluru').replace(/gurgaon/g, 'gurugram');

export function filterReal(jobs, params) {
  const get = (k) => (params.get(k) || '').trim();
  const words = get('q').toLowerCase().split(/\s+/).filter(Boolean);
  const loc = alias(get('l'));
  return jobs.filter((j) => {
    const text = `${j.title} ${j.company} ${j.category} ${j.type}`.toLowerCase();
    return words.every((w) => text.includes(w))
      && (!loc || `${j.place} ${j.mode}`.toLowerCase().includes(loc))
      && (!get('type') || j.type === get('type'))
      && (!get('mode') || j.mode === get('mode'))
      && (!get('cat') || j.category === get('cat'))
      && matchesExperience(j, get('exp'))
      && matchesSalary(j, get('sal'))
      && (!get('days') || j.postedDaysAgo <= Number(get('days')));
  }); // already newest first
}

// Newest jobs without one big company filling the whole list.
export function mixCompanies(jobs, limit, perCompany = 2) {
  const n = {};
  return jobs.filter((j) => { n[j.company] = (n[j.company] || 0) + 1; return n[j.company] <= perCompany; }).slice(0, limit);
}

export const uniqueValues = (jobs, key) => [...new Set(jobs.map((j) => j[key]).filter(Boolean))].sort();
