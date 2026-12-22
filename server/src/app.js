import express from 'express';
import cors from 'cors';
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

  // CORS for cross-origin frontend calls (if frontend and backend are on different domains)
  app.use(cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  }));

  app.use(express.json({ limit: '1mb' }));

  // API routes (all prefixed with /api)
  app.get('/api/export', exportHandler);
  app.use('/api/admin', requireUser, requireRole('admin'), admin);
  app.use('/api/teacher', requireUser, requireRole('teacher'), teacher);
  app.use('/api/student', requireUser, requireRole('student'), student);
  app.use('/api', shared);
  app.use('/api', (req, res, next) => next(fail(404, 'Not found.')));

  // Error handler
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    if (res.headersSent) return next(err);
    res.status(status).json({
      error: err.expose && status < 500 ? 'Malformed request.' : (err.message || 'Something went wrong on the server. Please try again.'),
    });
  });

  return app;
}
