import { gzipSync } from 'node:zlib';
import { getJob, listJobs } from './sources.js';

// Handles /api/*. Used by the Vite dev server and by server/index.js.
export async function handleApi(req, res) {
  const send = (status, body) => {
    const raw = Buffer.from(JSON.stringify(body));
    const zip = /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-cache', vary: 'accept-encoding', ...(zip && { 'content-encoding': 'gzip' }) });
    res.end(zip ? gzipSync(raw) : raw);
  };
  const url = new URL(req.url, 'http://local');
  if (req.method !== 'GET') return send(405, { error: 'GET only' });
  try {
    if (url.pathname === '/api/jobs') {
      const data = await listJobs();
      return data.jobs.length ? send(200, data) : send(503, { error: 'Job sources are not reachable right now.' });
    }
    if (url.pathname === '/api/job') {
      const job = await getJob(url.searchParams.get('id') || '');
      return job ? send(200, job) : send(404, { error: 'This job is closed or no longer available.' });
    }
    return send(404, { error: 'Not found' });
  } catch (e) {
    console.error('[api]', e.message);
    return send(502, { error: 'Could not load this right now.' });
  }
}
