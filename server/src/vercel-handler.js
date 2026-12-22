// One discoverable Vercel function owns the existing Express /api routes.
import { init } from './index.js';
import { startupDiagnostic } from './startup-diagnostic.js';

export function originalApiUrl(rawUrl) {
  const url = new URL(rawUrl || '/', 'http://localhost');
  // Vercel may pass either the original URL or the rewrite destination.
  // Recover the explicit route capture only when the destination is used.
  if (['/api/nexus', '/api/nexus.js'].includes(url.pathname)) {
    const path = url.searchParams.get('__nexus_route');
    if (!path || !path.split('/').every(segment => /^[a-zA-Z0-9_-]+$/.test(segment))) return '/api';
    url.pathname = '/api/' + path;
  }
  url.searchParams.delete('__nexus_route');
  return url.pathname + url.search;
}

export default async function handler(req, res) {
  try {
    req.url = originalApiUrl(req.url);
    const app = await init();
    return app(req, res);
  } catch (err) {
    console.error('NexusAssign initialization failed:', err);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    const body = { error: 'The server is temporarily unavailable. Please try again or contact your administrator.' };
    if (String(req.url).split('?')[0] === '/api/health') Object.assign(body, startupDiagnostic(err));
    res.end(JSON.stringify(body));
  }
}
