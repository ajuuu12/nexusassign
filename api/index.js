// api/index.js — Vercel serverless entry point
// Wraps the Express app so all /api/* requests route through it
import { init } from '../server/src/index.js';

let cachedApp = null;

export default async function handler(req, res) {
  // CORS headers for browser requests
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    if (!cachedApp) {
      cachedApp = await init();
    }
    return cachedApp(req, res);
  } catch (err) {
    console.error('Function error:', err);
    res.status(500).json({ error: err.message || 'Function initialization failed' });
  }
}
