import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Minimal .env loader (no dependency needed)
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const e = process.env;
export const config = {
  port: Number(e.PORT || 8080),
  driver: e.DATA_DRIVER === 'firebase' ? 'firebase' : e.DATA_DRIVER === 'supabase' || (!e.DATA_DRIVER && e.VERCEL === '1' && e.SUPABASE_URL) ? 'supabase' : 'local',
  dataDir: path.resolve(ROOT, e.DATA_DIR || 'data'),
  demo: e.VERCEL === '1' ? e.DEMO_DATA === 'true' : e.DEMO_DATA !== 'false',
  adminEmail: e.ADMIN_EMAIL || '',
  adminPassword: e.ADMIN_PASSWORD || '',
  firebase: { projectId: e.FIREBASE_PROJECT_ID, bucket: e.FIREBASE_STORAGE_BUCKET, apiKey: e.FIREBASE_WEB_API_KEY },
  supabase: { url: e.SUPABASE_URL, serviceKey: e.SUPABASE_SERVICE_KEY, bucket: e.SUPABASE_BUCKET },
  maxFileMb: Number(e.MAX_FILE_MB || 20),
};

/** Reject ephemeral storage and unsigned sessions before any database writes. */
export function validateDeploymentConfig() {
  if (e.VERCEL !== '1') return;
  if (config.driver === 'local') throw new Error('Vercel requires DATA_DRIVER=supabase or firebase; local storage is not durable.');
  if (!e.SESSION_SECRET || e.SESSION_SECRET.length < 32) throw new Error('Set a stable SESSION_SECRET of at least 32 characters in Vercel.');
  if (config.driver === 'supabase' && (!config.supabase.url || !config.supabase.serviceKey || !config.supabase.bucket)) {
    throw new Error('Set SUPABASE_URL, SUPABASE_SERVICE_KEY, and SUPABASE_BUCKET in Vercel.');
  }
}

/** Key used to sign sessions. Generated once and kept beside the data unless SESSION_SECRET is set. */
export function sessionSecret() {
  if (e.SESSION_SECRET) return e.SESSION_SECRET;
  if (e.VERCEL === '1') throw new Error('SESSION_SECRET is required in Vercel.');
  const file = path.join(config.dataDir, 'session.key');
  if (!fs.existsSync(file)) {
    fs.mkdirSync(config.dataDir, { recursive: true });
    fs.writeFileSync(file, crypto.randomBytes(48).toString('hex'), { mode: 0o600 });
  }
  return fs.readFileSync(file, 'utf8');
}
