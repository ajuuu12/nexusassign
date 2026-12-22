// Only these fixed, non-secret diagnostic codes may reach the health endpoint.
// Never serialize provider errors, database contents, stack traces or keys.
export class StartupError extends Error {
  constructor(code, message, missing = []) {
    super(message);
    this.code = code;
    this.missing = missing;
  }
}

const allowedSettings = new Set(['DATA_DRIVER','SUPABASE_URL','SUPABASE_SERVICE_KEY','SESSION_SECRET','ADMIN_EMAIL','ADMIN_PASSWORD']);
const known = new Set([
  'STORAGE_DRIVER_REQUIRED', 'SUPABASE_SETTINGS_REQUIRED', 'SUPABASE_KEY_INVALID',
  'SUPABASE_URL_INVALID', 'SESSION_SECRET_REQUIRED', 'ADMIN_SETUP_REQUIRED',
  'ADMIN_PASSWORD_REQUIRED', 'STORAGE_SCHEMA_MISSING', 'STORAGE_ACCESS_DENIED',
  'STORAGE_UNAVAILABLE', 'STORAGE_CONFLICT', 'STARTUP_FAILED',
]);

export function startupDiagnostic(err) {
  const message = String(err?.message || '');
  const providerCode = String(err?.code || err?.status || '');
  let code = 'STARTUP_FAILED', missing = [];
  if (err instanceof StartupError && known.has(err.code)) {
    code = err.code;
    missing = err.missing.filter(key => allowedSettings.has(key));
  } else if (/no administrator exists/i.test(message)) {
    code = 'ADMIN_SETUP_REQUIRED'; missing = ['ADMIN_EMAIL','ADMIN_PASSWORD'];
  } else if (/set ADMIN_PASSWORD/i.test(message)) {
    code = 'ADMIN_PASSWORD_REQUIRED'; missing = ['ADMIN_PASSWORD'];
  } else if (['42P01','42703','PGRST204','PGRST205'].includes(providerCode)) {
    code = 'STORAGE_SCHEMA_MISSING';
  } else if (['42501','28000','28P01','PGRST301','PGRST302','PGRST303','401','403'].includes(providerCode) || /invalid api key|permission denied|unauthorized/i.test(message)) {
    code = 'STORAGE_ACCESS_DENIED';
  } else if (providerCode === '23505') {
    code = 'STORAGE_CONFLICT';
  } else if (['PGRST000','PGRST001','PGRST002','ENOTFOUND','ECONNREFUSED','ETIMEDOUT'].includes(providerCode) || /fetch failed|network error|failed to fetch|connection refused/i.test(message)) {
    code = 'STORAGE_UNAVAILABLE';
  }
  return { status: 'unavailable', code, ...(missing.length ? { missing } : {}) };
}
