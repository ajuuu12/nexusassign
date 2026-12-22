import { StartupError } from './startup-diagnostic.js';

const setupRequired = () => new StartupError('ADMIN_SETUP_REQUIRED',
  'Set ADMIN_EMAIL to a real email and ADMIN_PASSWORD to a unique password of 12–100 characters.',
  ['ADMIN_EMAIL', 'ADMIN_PASSWORD']);

export function validateAdminCredentials(config) {
  const email = config.adminEmail.trim().toLowerCase();
  const password = config.adminPassword;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120 ||
      email === 'admin@yourcollege.edu' || password.length < 12 || password.length > 100 ||
      ['admin_password', 'adminpassword', 'choose-a-strong-one-8-plus-chars', 'demo1234'].includes(password.toLowerCase())) {
    throw setupRequired();
  }
  return { email, password };
}

// A valid existing administrator is never modified merely because an env var
// changes. Only the exact invalid legacy placeholder can be repaired.
export async function ensureAdmin(db, config, env = process.env) {
  const admins = await db.list('users', { role: 'admin' });
  if (admins.length) {
    const placeholder = admins.length === 1 && admins[0].email === 'admin_email' && admins[0].active;
    if (placeholder && db.name === 'supabase') {
      const { email, password } = validateAdminCredentials(config);
      if (env.VERCEL === '1' && env.VERCEL_ENV !== 'production') throw setupRequired();
      if (await db.repairPlaceholderAdmin(admins[0].id, email, password)) return true;
      // Another cold start can finish the same transactional repair first.
      const current = await db.get('users', admins[0].id);
      if (current?.role === 'admin' && current.active && current.email === email) return true;
      throw setupRequired();
    }
    const admin = admins.find(u => u.email === config.adminEmail.trim().toLowerCase());
    if (admin && db.hasLogin && !(await db.hasLogin(admin.id))) {
      const { email, password } = validateAdminCredentials(config);
      await db.createLogin(admin.id, email, password);
    }
    return true;
  }
  if (config.adminEmail) {
    const { email, password } = validateAdminCredentials(config);
    const a = await db.insert('users', { name: 'Administrator', email, role: 'admin', active: true, sessionV: 0 });
    await db.createLogin(a.id, email, password);
    return true;
  }
  if (!config.demo) throw setupRequired();
  return false;
}
