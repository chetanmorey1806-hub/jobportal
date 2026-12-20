import { useEffect, useState } from 'react';

// Jobs this student opened, newest first, kept on this device only.
const KEY = 'jn-recent-jobs';
const MAX = 8;
const EVENT = 'jn-recent';

export function readRecent() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}

export function rememberJob(job) {
  if (!job?.id || !job.title) return;
  const item = { id: job.id, title: job.title, company: job.company || '', place: job.place || job.city || '', at: Date.now() };
  const list = [item, ...readRecent().filter((j) => j.id !== job.id)].slice(0, MAX);
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { return; }
  window.dispatchEvent(new Event(EVENT));
}

export function clearRecent() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  window.dispatchEvent(new Event(EVENT));
}

export function useRecentJobs() {
  const [list, setList] = useState(readRecent);
  useEffect(() => {
    const on = () => setList(readRecent());
    window.addEventListener(EVENT, on);
    window.addEventListener('storage', on);
    return () => { window.removeEventListener(EVENT, on); window.removeEventListener('storage', on); };
  }, []);
  return list;
}
