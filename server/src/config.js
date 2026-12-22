import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { StartupError } from './startup-diagnostic.js';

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
const supabaseUrl = e.SUPABASE_URL || e.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = e.SUPABASE_SERVICE_KEY || e.SUPABASE_SERVICE_ROLE_KEY || e.SUPABASE_SECRET_KEY;

// Only server credentials are appropriate for the Node storage driver.
// This format check is NOT authentication: Supabase verifies keys on requests.
export function isServerSupabaseKey(key) {
  if (typeof key !== 'string') return false;
  if (key.startsWith('sb_secret_')) return key.length >= 32;
  try {
    const parts = key.split('.');
    return parts.length === 3 && JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')).role === 'service_role';
  } catch { return false; }
}

export function deriveSupabaseSessionSecret(key, context = '') {
  if (!isServerSupabaseKey(key)) throw new StartupError('SUPABASE_KEY_INVALID', 'Use a server-only Supabase service-role or secret key.');
  // Domain-separated key derivation: signing key is never the database key.
  // Rotation of the service key invalidates sessions unless SESSION_SECRET is set.
  return crypto.createHmac('sha256', key).update('nexusassign/session-signing/v1\0').update(context).digest('hex');
}

export const config = {
  port: Number(e.PORT || 8080),
  driver: e.DATA_DRIVER === 'firebase' ? 'firebase' : e.DATA_DRIVER === 'supabase' || (!e.DATA_DRIVER && e.VERCEL === '1') ? 'supabase' : 'local',
  dataDir: path.resolve(ROOT, e.DATA_DIR || 'data'),
  demo: e.VERCEL === '1' ? e.DEMO_DATA === 'true' : e.DEMO_DATA !== 'false',
  adminEmail: e.ADMIN_EMAIL || '',
  adminPassword: e.ADMIN_PASSWORD || '',
  firebase: { projectId: e.FIREBASE_PROJECT_ID, bucket: e.FIREBASE_STORAGE_BUCKET, apiKey: e.FIREBASE_WEB_API_KEY },
  supabase: { url: supabaseUrl, serviceKey: supabaseServiceKey, publishableKey: e.SUPABASE_PUBLISHABLE_KEY || e.SUPABASE_ANON_KEY, bucket: e.SUPABASE_BUCKET || 'uploads' },
  maxFileMb: Number(e.MAX_FILE_MB || 20),
  maxUploadMb: e.VERCEL === '1' ? 4 : null,
};

/** Reject ephemeral storage and unsigned sessions before any database writes. */
export function validateDeploymentConfig() {
  if (e.VERCEL !== '1') return;
  if (config.driver === 'local') throw new StartupError('STORAGE_DRIVER_REQUIRED', 'Vercel requires DATA_DRIVER=supabase or firebase; local storage is not durable.', ['DATA_DRIVER']);
  if (config.driver === 'supabase') {
    const missing = [];
    if (!config.supabase.url) missing.push('SUPABASE_URL');
    if (!config.supabase.serviceKey) missing.push('SUPABASE_SERVICE_KEY');
    if (missing.length) throw new StartupError('SUPABASE_SETTINGS_REQUIRED', 'Set the missing server-side Supabase variables.', missing);
    try {
      if (new URL(config.supabase.url).protocol !== 'https:') throw new Error('not https');
    } catch { throw new StartupError('SUPABASE_URL_INVALID', 'Set a valid HTTPS Supabase project URL.', ['SUPABASE_URL']); }
    if (!isServerSupabaseKey(config.supabase.serviceKey)) throw new StartupError('SUPABASE_KEY_INVALID', 'Use a server-only Supabase service-role or secret key.', ['SUPABASE_SERVICE_KEY']);
  }
  if (config.driver !== 'supabase' && (!e.SESSION_SECRET || e.SESSION_SECRET.length < 32)) throw new StartupError('SESSION_SECRET_REQUIRED', 'Set a stable SESSION_SECRET of at least 32 characters in Vercel.', ['SESSION_SECRET']);
}

/** Key used to sign sessions. Generated once and kept beside the data unless SESSION_SECRET is set. */
export function sessionSecret() {
  if (e.VERCEL !== '1' && e.SESSION_SECRET) return e.SESSION_SECRET;
  if (e.SESSION_SECRET && e.SESSION_SECRET.length >= 32) return e.SESSION_SECRET;
  if (e.VERCEL === '1' && config.driver === 'supabase') return deriveSupabaseSessionSecret(config.supabase.serviceKey, e.SESSION_SECRET || '');
  if (e.VERCEL === '1') throw new StartupError('SESSION_SECRET_REQUIRED', 'SESSION_SECRET is required in Vercel.', ['SESSION_SECRET']);
  const file = path.join(config.dataDir, 'session.key');
  if (!fs.existsSync(file)) {
    fs.mkdirSync(config.dataDir, { recursive: true });
    fs.writeFileSync(file, crypto.randomBytes(48).toString('hex'), { mode: 0o600 });
  }
  return fs.readFileSync(file, 'utf8');
}
