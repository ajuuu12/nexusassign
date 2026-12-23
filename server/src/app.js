import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { ROOT } from './config.js';
import { fail } from './http.js';
import { requireRole, requireUser } from './auth.js';
import shared from './routes/shared.js';
import admin from './routes/admin.js';
import teacher, { exportHandler } from './routes/teacher.js';
import student from './routes/student.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // CORS for cross-origin frontend calls
  app.use(cors({
    origin: process.env.FRONTEND_URL || false,
    credentials: true,
  }));

  app.use(express.json({ limit: '1mb' }));

  // Authenticated results and short-lived file links must not be cached by a proxy.
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    next();
  });

  // API routes (all prefixed with /api)
  app.get('/api/export', exportHandler);
  app.use('/api/admin', requireUser, requireRole('admin'), admin);
  app.use('/api/teacher', requireUser, requireRole('teacher'), teacher);
  app.use('/api/student', requireUser, requireRole('student'), student);
  app.use('/api', shared);
  app.use('/api', (req, res, next) => next(fail(404, 'Not found.')));

  // The documented local server still serves Flutter (Vercel serves /public).
  if (process.env.VERCEL !== '1') {
    const web = path.join(ROOT, 'public');
    app.use('/release', express.static(path.join(web, 'release'), { maxAge: '1y', immutable: true }));
    app.use(express.static(web));
    app.get(['/', '/login', '/admin', '/admin/*', '/teacher', '/teacher/*', '/student', '/student/*'],
      (req, res) => res.sendFile(path.join(web, 'index.html')));
  }

  // Error handler
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    if (res.headersSent) return next(err);
    res.status(status).json({
      error: status >= 500 ? 'Something went wrong on the server. Please try again.' : (err.message || 'Malformed request.'),
    });
  });

  return app;
}
