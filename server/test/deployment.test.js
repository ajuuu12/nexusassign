import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';

let server, base, dir, handler, originalApiUrl;

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'nexus-deploy-test-'));
  Object.assign(process.env, {
    DATA_DRIVER: 'local', DATA_DIR: dir, DEMO_DATA: 'false',
    ADMIN_EMAIL: 'admin@example.test', ADMIN_PASSWORD: 'local-only-test-password',
    SESSION_SECRET: 'local-only-test-signing-key-not-for-production',
  });
  delete process.env.VERCEL;
  ({ default: handler, originalApiUrl } = await import('../api/nexus.js'));
  const rootEntry = await import('../../api/nexus.js');
  assert.equal(rootEntry.default, handler);
  server = http.createServer(handler).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  await rm(dir, { recursive: true, force: true });
});

test('rewrites retain nested API paths and query parameters', () => {
  assert.equal(originalApiUrl('/api/config'), '/api/config');
  assert.equal(originalApiUrl('/api/nexus?__nexus_route=teacher/assignments&classId=abc'), '/api/teacher/assignments?classId=abc');
  assert.equal(originalApiUrl('/api/files/abc?t=token%2Bvalue'), '/api/files/abc?t=token%2Bvalue');
  assert.equal(originalApiUrl('/api/nexus?__nexus_route=../admin'), '/api');
});

test('concurrent cold starts, public config, rewritten login, and auth gates', async () => {
  const responses = await Promise.all(['/api/config','/api/nexus?__nexus_route=config','/api/health'].map(url => fetch(base + url)));
  for (const r of responses) assert.equal(r.status, 200);
  assert.equal((await responses[0].json()).driver, 'local');
  assert.equal((await responses[1].json()).driver, 'local');
  assert.equal((await responses[2].json()).status, 'ok');
  const login = await fetch(base + '/api/nexus?__nexus_route=auth/login', {
    method: 'POST', headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({ email:'admin@example.test', password:'local-only-test-password' })
  });
  assert.equal(login.status, 200);
  const { token } = await login.json();
  assert.ok(token);
  assert.equal((await fetch(base + '/api/nexus?__nexus_route=me')).status, 401);
  const me = await fetch(base + '/api/nexus?__nexus_route=me',{headers:{authorization:'Bearer '+token}});
  assert.equal((await me.json()).role, 'admin');
  assert.equal((await fetch(base + '/api/nexus?__nexus_route=unknown',{headers:{authorization:'Bearer '+token}})).status, 404);
  assert.equal((await fetch(base + '/')).status, 200);
  assert.equal((await fetch(base + '/login')).status, 200);
});

test('serverless deployment cannot use the local data directory or an absent session key', () => {
  const result = execFileSync(process.execPath, ['--input-type=module','-e', `
    import { validateDeploymentConfig } from './src/config.js';
    try { validateDeploymentConfig(); process.exit(1); }
    catch (err) { console.log(err.message); }
  `], { cwd: path.resolve(import.meta.dirname,'..'), env: {...process.env, VERCEL:'1', DATA_DRIVER:'local', SESSION_SECRET:''} }).toString();
  assert.match(result, /local storage is not durable/);
});

test('only content-addressed public build assets receive long-lived caching; API is never cached', async () => {
  const bootstrap = await readFile(path.resolve(import.meta.dirname,'../public/flutter_bootstrap.js'),'utf8');
  const entry = bootstrap.match(/"mainJsPath":"(release\/[a-f0-9]{64}\/main\.dart\.js)"/)?.[1];
  assert.ok(entry);
  const asset = await fetch(base + '/' + entry);
  assert.equal(asset.status,200);
  assert.match(asset.headers.get('cache-control'),/max-age=31536000.*immutable/);
  const config = await fetch(base + '/api/config');
  assert.equal(config.headers.get('cache-control'),'no-store');
  assert.doesNotMatch((await fetch(base + '/')).headers.get('cache-control') || '', /immutable/);
});
