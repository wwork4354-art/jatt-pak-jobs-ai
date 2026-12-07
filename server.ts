import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  checkAuthRateLimit,
  claimFirstAdminPassword,
  getAdminAuthMode,
  issueAdminToken,
  requireAdmin,
  verifyAdminPassword,
} from './server/auth.ts';
import {
  createJob,
  deleteJob,
  getAllJobs,
  updateJob,
  validateJobInput,
} from './server/jobsStore.ts';
import { getAllOverseasJobs } from './server/overseasStore.ts';
import { searchLatestPakistaniJobs } from './server/aiSearch.ts';
import { getStartupLatestFeed } from './server/startupFeed.ts';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  const PORT = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Public Jobs API
  app.get('/api/jobs', (_req, res) => {
    const jobs = getAllJobs();
    res.json({ jobs });
  });

  // Overseas / International Jobs API
  app.get('/api/overseas-jobs', (_req, res) => {
    const overseasJobs = getAllOverseasJobs();
    res.json({ jobs: overseasJobs });
  });

  // Startup Combined Auto-Load Feed (Pakistani + Overseas)
  app.get('/api/jobs/latest', (_req, res) => {
    const feed = getStartupLatestFeed();
    res.json(feed);
  });

  // Gemini Live AI Job Search (Google Search Grounding)
  app.post('/api/ai/find-jobs', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const query = typeof body?.query === 'string' ? body.query.trim() : '';
      if (!query || query.length < 2) {
        res.status(400).json({ error: 'Please enter a search query (at least 2 characters).' });
        return;
      }
      if (query.length > 200) {
        res.status(400).json({ error: 'Search query must be 200 characters or less.' });
        return;
      }

      const result = await searchLatestPakistaniJobs({
        query,
        education: typeof body.education === 'string' ? body.education : undefined,
        province: typeof body.province === 'string' ? body.province : undefined,
        department: typeof body.department === 'string' ? body.department : undefined,
      });

      res.json(result);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to fetch live AI job results.';
      const status = message.includes('429') || message.toLowerCase().includes('quota')
        ? 429
        : message.includes('API_KEY') || message.includes('Settings > Secrets')
          ? 503
          : 500;
      res.status(status).json({ error: message });
    }
  });

  // Admin Auth Status & Setup/Login
  app.get('/api/admin/status', (_req, res) => {
    const mode = getAdminAuthMode();
    res.json({
      configured: mode !== 'unclaimed',
      mode,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const outcome = claimFirstAdminPassword(password);
    if (!outcome.ok) {
      res.status(403).json({ error: outcome.error });
      return;
    }
    const token = issueAdminToken();
    res.json({ token, mode: 'claimed' });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAuthRateLimit(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
      return;
    }
    const mode = getAdminAuthMode();
    if (mode === 'unclaimed') {
      res.status(409).json({
        error: 'Admin password is not configured yet. Please claim an initial password.',
      });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password || !verifyAdminPassword(password)) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const token = issueAdminToken();
    res.json({ token, mode });
  });

  // Protected Admin Job CRUD
  app.post('/api/jobs', requireAdmin, (req, res) => {
    const validated = validateJobInput((req.body || {}) as Record<string, unknown>);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const job = createJob(validated.data);
    res.status(201).json({ job });
  });

  app.put('/api/jobs/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id) {
      res.status(400).json({ error: 'Job ID is required.' });
      return;
    }
    const validated = validateJobInput((req.body || {}) as Record<string, unknown>);
    if (!validated.ok) {
      res.status(400).json({ error: validated.error });
      return;
    }
    const job = updateJob(id, validated.data);
    if (!job) {
      res.status(404).json({ error: 'Job listing not found.' });
      return;
    }
    res.json({ job });
  });

  app.delete('/api/jobs/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '').trim();
    if (!id) {
      res.status(400).json({ error: 'Job ID is required.' });
      return;
    }
    const deleted = deleteJob(id);
    if (!deleted) {
      res.status(404).json({ error: 'Job listing not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Vite dev middleware or static production build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        port: PORT,
        allowedHosts: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Jatt Pak Jobs AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
