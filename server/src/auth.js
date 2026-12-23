import crypto from 'node:crypto';
import { sessionSecret } from './config.js';
import { db } from './store/index.js';
import { fail, h } from './http.js';

const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (s) => crypto.createHmac('sha256', sessionSecret()).update(s).digest('base64url');

export function makeToken(payload, seconds) {
  const body = b64(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + seconds }));
  return `${body}.${sign(body)}`;
}
export function readToken(token) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  const good = Buffer.from(sign(body)), got = Buffer.from(sig);
  if (good.length !== got.length || !crypto.timingSafeEqual(good, got)) return null;
  const p = JSON.parse(Buffer.from(body, 'base64url'));
  return p.exp > Date.now() / 1000 ? p : null;
}

export const requireUser = h(async (req, res, next) => {
  const p = readToken((req.headers.authorization || '').replace(/^Bearer /, ''));
  if (!p?.uid) throw fail(401, 'Your session has ended. Please sign in again.');
  // The signed token's Auth ID can be checked in parallel with its DB profile.
  // Neither check is skipped, cached, or trusted from a client-controlled field.
  const parallel = typeof db.verifyTokenSession === 'function';
  const [user, native] = await Promise.all([
    db.get('users', p.uid),
    parallel ? db.verifyTokenSession(p) : Promise.resolve(true),
  ]);
  // sessionV changes when a password is changed, which signs out other devices.
  if (!user || !user.active || (user.sessionV || 0) !== p.v ||
      (parallel ? !native || !user.authId || user.authId !== p.authId : db.verifySession && !(await db.verifySession(user, p))))
    throw fail(401, 'Your session has ended. Please sign in again.');
  req.user = user;
  next();
});
export const requireRole = (role) => (req, res, next) => next(req.user.role === role ? undefined : fail(403, 'You do not have access to this.'));

const attempts = new Map();
export function throttle(key) {
  const now = Date.now(), a = attempts.get(key);
  if (a && a.until > now && a.n >= 8) throw fail(429, 'Too many failed attempts. Try again in 10 minutes.');
}
export function failedAttempt(key) {
  const now = Date.now(), a = attempts.get(key);
  if (attempts.size > 5000) attempts.clear();
  attempts.set(key, a && a.until > now ? { n: a.n + 1, until: a.until } : { n: 1, until: now + 600000 });
}
export const clearAttempts = (key) => attempts.delete(key);
