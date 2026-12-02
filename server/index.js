// Production: npm run build && npm start
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { handleApi } from './handler.js';
import { listJobs } from './sources.js';

const root = resolve(import.meta.dirname, '../dist');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
listJobs().catch(() => {}); // start loading before the first visitor
const port = process.env.PORT || 3000;

createServer((req, res) => {
  if (req.url.startsWith('/api/')) return handleApi(req, res);
  let path;
  try { path = resolve(join(root, decodeURIComponent(req.url.split('?')[0]))); } catch { res.writeHead(400); return res.end(); }
  const inside = path.startsWith(root + sep) && existsSync(path) && statSync(path).isFile();
  const file = inside ? path : join(root, 'index.html');
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': file.includes(`${sep}assets${sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache' });
  return createReadStream(file).pipe(res);
}).listen(port, () => console.log(`http://localhost:${port}`));
