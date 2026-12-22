import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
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
  app.use(express.json({ limit: '1mb' }));
  app.get('/api/export', exportHandler);
  app.use('/api/admin', requireUser, requireRole('admin'), admin);
  app.use('/api/teacher', requireUser, requireRole('teacher'), teacher);
  app.use('/api/student', requireUser, requireRole('student'), student);
  app.use('/api', shared);
  app.use('/api', (req, res, next) => next(fail(404, 'Not found.')));

  const web = path.join(ROOT, 'public');
  app.use(express.static(web, { setHeaders: (res, p) => res.set('Cache-Control', /canvaskit|fonts/.test(p) ? 'public, max-age=86400' : 'no-cache') }));
  app.get('*', (req, res) => (fs.existsSync(path.join(web, 'index.html')) ? res.set('Cache-Control', 'no-cache').sendFile(path.join(web, 'index.html')) : res.status(503).send('The web app has not been built yet. See README.md.')));

  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    if (res.headersSent) return next(err);
    res.status(status).json({ error: err.expose && status < 500 ? (err.type ? 'Malformed request.' : err.message) : 'Something went wrong on the server. Please try again.' });
  });
  return app;
}
