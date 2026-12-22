export function fail(status, message) { return Object.assign(new Error(message), { status, expose: true }); }
export const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).then((v) => { if (v !== undefined && !res.headersSent) res.json(v); }).catch(next);

export const str = (v, label, { max = 200, min = 1, optional = false } = {}) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (!s && optional) return '';
  if (s.length < min) throw fail(400, min > 1 && s ? `${label} must be at least ${min} characters.` : `${label} is required.`);
  if (s.length > max) throw fail(400, `${label} must be ${max} characters or fewer.`);
  return s;
};
export const num = (v, label, min, max) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  if (!Number.isFinite(n) || n < min || n > max) throw fail(400, `${label} must be between ${min} and ${max}.`);
  return n;
};
export const date = (v, label) => {
  const t = Date.parse(v);
  if (typeof v !== 'string' || Number.isNaN(t)) throw fail(400, `${label} is not a valid date.`);
  return new Date(t).toISOString();
};
export const email = (v) => {
  const s = str(v, 'Email', { max: 120 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw fail(400, 'Enter a valid email address.');
  return s;
};
export const password = (v) => {
  if (typeof v !== 'string' || v.length < 8 || v.length > 100) throw fail(400, 'Password must be 8 to 100 characters.');
  return v;
};
const lastSeg = (s) => (s === null || s === undefined ? '' : String(s));
export const csv = (rows) => '\ufeff' + rows.map((r) => r.map((c) => {
  let s = lastSeg(c);
  if (typeof c === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheet formula injection
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}).join(',')).join('\r\n');
