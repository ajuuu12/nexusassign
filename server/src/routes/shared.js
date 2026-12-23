import { Router } from 'express';
import { config } from '../config.js';
import { db } from '../store/index.js';
import { h, fail, email, password } from '../http.js';
import { makeToken, readToken, requireUser, throttle, failedAttempt, clearAttempts } from '../auth.js';
import { registrationAvailable, openClasses, registerStudent, registerTeacher } from '../services/enrollment.js';
import { TYPES } from '../services/files.js';

const r = Router();
const HOURS = 3600;
const session = (u) => makeToken({ uid: u.id, v: u.sessionV || 0, ...(u.authId ? { authId: u.authId } : {}) }, 7 * 24 * HOURS);

export async function publicUser(u) {
  const cls = u.classId ? await db.get('classes', u.classId) : null;
  return { id: u.id, name: u.name, email: u.email, role: u.role, rollNo: u.rollNo || '', department: u.department || '', className: cls?.name || '', level: cls?.level || null };
}

r.get('/health', h(async () => db.name === 'supabase' ? ({ status: 'ok', auth: 'supabase', adminReady: (await db.list('users', { role: 'admin' })).some(u => u.active && !!u.authId) }) : ({ status: 'ok' })));

r.get('/config', h(() => ({ demo: db.name !== 'supabase' && config.demo && !config.adminEmail, maxFileMb: config.maxFileMb, maxUploadMb: config.maxUploadMb, driver: db.name, types: Object.keys(TYPES), studentRegistration: registrationAvailable(), teacherRegistration: registrationAvailable() })));

r.get('/auth/registration-classes', h(openClasses));
r.post('/auth/student-signup', h(async req => {
  const key = `student-signup|${req.ip}`;
  throttle(key); failedAttempt(key);
  return registerStudent(req.body);
}));

r.post('/auth/teacher-signup', h(async req => {
  const key = `teacher-signup|${req.ip}`;
  throttle(key); failedAttempt(key);
  return registerTeacher(req.body);
}));

r.post('/auth/login', h(async (req) => {
  const mail = email(req.body?.email), pass = String(req.body?.password || '').slice(0, 200);
  const key = `${req.ip}|${mail}`;
  throttle(key);
  const [user] = await db.list('users', { email: mail });
  if (!(await db.verifyLogin(user, pass))) { failedAttempt(key); throw fail(401, 'Email or password is incorrect, or your account is awaiting approval.'); }
  if (!user.active) throw fail(403, 'This account has been deactivated. Contact your administrator.');
  clearAttempts(key);
  return { token: session(user), user: await publicUser(user) };
}));

// Files open through short-lived signed links, so plain browser downloads work
r.get('/files/:id', h(async (req, res) => {
  const p = readToken(req.query.t);
  if (!p || p.file !== req.params.id) throw fail(403, 'This link has expired. Go back and open the file again.');
  await sendFile(req.params.id, res, p.inline);
}));
async function sendFile(id, res, inline) {
  const f = await db.get('files', id);
  if (!f) throw fail(404, 'File not found.');
  const data = await db.getFile(id);
  const safeInline = inline && /^(pdf|jpe?g|png|webp|txt|md|csv)$/.test(f.ext);
  res.set({
    'Content-Type': TYPES[f.ext], 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=300',
    'Content-Disposition': `${safeInline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(f.name)}`,
  });
  res.send(data);
}

r.use(requireUser);

r.get('/me', h((req) => publicUser(req.user)));
r.post('/me/password', h(async (req) => {
  const next = password(req.body?.next);
  if (!(await db.verifyLogin(req.user, String(req.body?.current || '')))) throw fail(400, 'Your current password is incorrect.');
  await db.setPassword(req.user.id, next);
  const u = await db.update('users', req.user.id, { sessionV: (req.user.sessionV || 0) + 1 });
  return { token: session(u) };
}));

r.get('/notifications', h(async (req) => (await db.list('notifications', { userId: req.user.id })).sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 60)));
r.post('/notifications/read', h(async (req) => {
  const list = await db.list('notifications', { userId: req.user.id });
  await Promise.all(list.filter((n) => !n.read && (!req.body?.id || n.id === req.body.id)).map((n) => db.update('notifications', n.id, { read: true })));
  return { ok: true };
}));

async function canRead(user, f) {
  const a = f.assignmentId && (await db.get('assignments', f.assignmentId));
  if (!a) return false;
  if (user.role === 'teacher') return a.teacherId === user.id;
  if (user.role === 'student') return f.kind === 'reference' ? a.classId === user.classId : f.ownerId === user.id;
  return false;
}
r.post('/files/:id/link', h(async (req) => {
  const f = await db.get('files', req.params.id);
  if (!f || !(await canRead(req.user, f))) throw fail(404, 'File not found.');
  // Direct signed Storage access avoids Vercel's buffered-response limit.
  // Access is still checked above; non-previewable formats are attachments.
  const inline = !!req.body?.inline && /^(pdf|jpe?g|png|webp|txt|md|csv)$/.test(f.ext);
  if (db.signedFileUrl) return { url: await db.signedFileUrl(f.id, { download: inline ? false : f.name }), name: f.name };
  return { url: `/api/files/${f.id}?t=${makeToken({ file: f.id, inline }, 600)}`, name: f.name };
}));

export default r;
