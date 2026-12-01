import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { handleApi } from './server/handler.js';
import { listJobs } from './server/sources.js';

// Same job API in dev and preview, so "npm run dev" is all you need.
const mount = (server) => {
  listJobs().catch(() => {}); // start loading before the first visitor
  server.middlewares.use((req, res, next) => (req.url.startsWith('/api/') ? handleApi(req, res) : next()));
};
const jobsApi = { name: 'jobs-api', configureServer: mount, configurePreviewServer: mount };

export default defineConfig({ plugins: [react(), jobsApi] });
