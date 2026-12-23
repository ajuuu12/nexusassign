import { Router } from 'express';
import crypto from 'node:crypto';
import { db } from '../store/index.js';
import { h, fail, str, num, date, email, password } from '../http.js';
import { by, byId } from './access.js';
import { deleteFiles } from '../services/files.js';

import { pendingEnrollments, decideEnrollment, studentRollExists } from '../services/enrollment.js';

const r = Router();
r.get('/enrollments', h(req => pendingEnrollments(req.user)));
r.post('/enrollments/:id', h(req => decideEnrollment(req.user, req.params.id, req.body?.decision)));
const must = async (col, id, label) => (await db.get(col, String(id || ''))) || (() => { throw fail(400, `Choose a valid ${label}.`); })();
const exists = async (col, id, label) => (await db.get(col, id)) || (() => { throw fail(404, `${label} not found.`); })();

r.get('/overview', h(async () => {
  const [users, classes, subjects, years, assignments, submissions] = await Promise.all(['users', 'classes', 'subjects', 'years', 'assignments', 'submissions'].map((c) => db.list(c)));
  const students = users.filter((u) => u.role === 'student' && u.active);
  const year = years.find((y) => y.active);
  return {
    year: year?.name || null,
    counts: { students: students.filter(u=>u.classId).length, teachers: users.filter((u) => u.role === 'teacher' && u.active).length, classes: classes.length, subjects: subjects.length, assignments: assignments.length, submissions: submissions.length },
    levels: [1, 2, 3].map((l) => {
      const cs = classes.filter((c) => c.level === l && c.yearId === year?.id);
      return { level: l, classes: cs.length, students: students.filter((s) => cs.some((c) => c.id === s.classId)).length };
    }),
    attention: {
      subjectsWithoutTeacher: subjects.filter((s) => !s.teacherId).length,
      studentsWithoutClass: students.filter((s) => !s.classId).length,
      classesWithoutTeacher: classes.filter((c) => !c.teacherIds?.length).length,
      noActiveYear: !year,
    },
  };
}));

// ---- Academic years
r.get('/years', h(async () => {
  const classes = await db.list('classes');
  return (await db.list('years')).sort((a, b) => (a.startsOn < b.startsOn ? 1 : -1)).map((y) => ({ ...y, classes: classes.filter((c) => c.yearId === y.id).length }));
}));
async function saveYear(body, id) {
  const y = { name: str(body.name, 'Name', { max: 40 }), startsOn: date(body.startsOn, 'Start date'), endsOn: date(body.endsOn, 'End date'), active: !!body.active };
  if (y.endsOn <= y.startsOn) throw fail(400, 'The end date must be after the start date.');
  const all = await db.list('years');
  if (all.some((x) => x.id !== id && x.name.toLowerCase() === y.name.toLowerCase())) throw fail(409, 'An academic year with this name already exists.');
  if (y.active) for (const x of all) if (x.active && x.id !== id) await db.update('years', x.id, { active: false });
  return id ? db.update('years', id, y) : db.insert('years', y);
}
r.post('/years', h((req) => saveYear(req.body)));
r.put('/years/:id', h(async (req) => { await exists('years', req.params.id, 'Academic year'); return saveYear(req.body, req.params.id); }));
r.delete('/years/:id', h(async (req) => {
  if ((await db.list('classes', { yearId: req.params.id })).length) throw fail(409, 'This year still has classes. Delete or move them first.');
  await db.remove('years', req.params.id); return { ok: true };
}));

// ---- Classes
r.get('/classes', h(async () => {
  const [classes, years, users, subjects] = await Promise.all([db.list('classes'), db.list('years'), db.list('users'), db.list('subjects')]);
  const y = byId(years), u = byId(users);
  return classes.sort(by('level', 'name')).map((c) => ({ ...c, yearName: y.get(c.yearId)?.name || '', teachers: (c.teacherIds || []).map((i) => u.get(i)?.name).filter(Boolean), students: users.filter((s) => s.role === 'student' && s.active && s.classId === c.id).length, subjects: subjects.filter((s) => s.classId === c.id).length }));
}));
async function saveClass(body, id) {
  const c = { name: str(body.name, 'Class name', { max: 60 }), level: num(body.level, 'Year of study', 1, 3), yearId: (await must('years', body.yearId, 'academic year')).id, teacherIds: [] };
  const prior = id ? await db.get('classes',id) : null;
  for (const t of new Set(Array.isArray(body.teacherIds) ? body.teacherIds : [])) {
    const u = await must('users', t, 'teacher');
    if (u.role !== 'teacher' || (!u.active && !prior?.teacherIds?.includes(t)) || ['pending','rejected'].includes(u.enrollmentStatus)) throw fail(400,'Choose an approved, active teacher.');
    c.teacherIds.push(u.id);
  }
  if ((await db.list('classes', { yearId: c.yearId })).some((x) => x.id !== id && x.name.toLowerCase() === c.name.toLowerCase())) throw fail(409, 'This academic year already has a class with that name.');
  if (id) {
    const lost = (await db.list('subjects', { classId: id })).find((s) => s.teacherId && !c.teacherIds.includes(s.teacherId));
    if (lost) throw fail(409, `The teacher of "${lost.name}" must stay assigned to this class. Change the subject's teacher first.`);
  }
  return id ? db.update('classes', id, c) : db.insert('classes', c);
}
r.post('/classes', h((req) => saveClass(req.body)));
r.put('/classes/:id', h(async (req) => { await exists('classes', req.params.id, 'Class'); return saveClass(req.body, req.params.id); }));
r.delete('/classes/:id', h(async (req) => {
  if ((await db.list('users', { classId: req.params.id })).length) throw fail(409, 'This class still has students. Move them to another class first.');
  if ((await db.list('subjects', { classId: req.params.id })).length) throw fail(409, 'This class still has subjects. Delete them first.');
  await db.remove('classes', req.params.id); return { ok: true };
}));

// ---- Subjects
r.get('/subjects', h(async () => {
  const [subjects, classes, users, assignments] = await Promise.all([db.list('subjects'), db.list('classes'), db.list('users', { role: 'teacher' }), db.list('assignments')]);
  const c = byId(classes), u = byId(users);
  return subjects.map((s) => ({ ...s, className: c.get(s.classId)?.name || '', level: c.get(s.classId)?.level, teacherName: u.get(s.teacherId)?.name || '', assignments: assignments.filter((a) => a.subjectId === s.id).length })).sort(by('level', 'className', 'name'));
}));
async function saveSubject(body, id) {
  const cls = await must('classes', body.classId, 'class');
  const s = { name: str(body.name, 'Subject name', { max: 80 }), code: str(body.code, 'Subject code', { max: 20 }).toUpperCase(), classId: cls.id, teacherId: null };
  if (body.teacherId) {
    const t = await must('users', body.teacherId, 'teacher'), prior = id ? await db.get('subjects',id) : null;
    if (t.role !== 'teacher' || (!t.active && prior?.teacherId !== t.id) || ['pending','rejected'].includes(t.enrollmentStatus)) throw fail(400, 'Choose an approved, active teacher.');
    s.teacherId = t.id;
  }
  if ((await db.list('subjects', { classId: cls.id })).some((x) => x.id !== id && x.code === s.code)) throw fail(409, 'This class already has a subject with that code.');
  if (id) {
    const old = await db.get('subjects', id), work = await db.list('assignments', { subjectId: id });
    if (work.length && old.classId !== s.classId) throw fail(409, 'This subject has assignments, so it cannot move to another class.');
    if (work.length && !s.teacherId) throw fail(409, 'This subject has assignments, so it needs a teacher.');
    if (old.teacherId !== s.teacherId) for (const a of work) await db.update('assignments', a.id, { teacherId: s.teacherId });
  }
  if (s.teacherId && !(cls.teacherIds || []).includes(s.teacherId)) await db.update('classes', cls.id, { teacherIds: [...(cls.teacherIds || []), s.teacherId] });
  return id ? db.update('subjects', id, s) : db.insert('subjects', s);
}
r.post('/subjects', h((req) => saveSubject(req.body)));
r.put('/subjects/:id', h(async (req) => { await exists('subjects', req.params.id, 'Subject'); return saveSubject(req.body, req.params.id); }));
r.delete('/subjects/:id', h(async (req) => {
  if ((await db.list('assignments', { subjectId: req.params.id })).length) throw fail(409, 'This subject has assignments and cannot be deleted.');
  await db.remove('subjects', req.params.id); return { ok: true };
}));

// ---- People
const roleOf = (v) => (['student', 'teacher'].includes(v) ? v : (() => { throw fail(400, 'Unknown role.'); })());
const tempPassword = () => `Nx-${crypto.randomBytes(12).toString('base64url').replace(/[-_]/g, 'k')}`;

r.get('/users', h(async (req) => {
  const role = roleOf(req.query.role);
  const [users, classes, subjects] = await Promise.all([db.list('users', { role }), db.list('classes'), db.list('subjects')]);
  const c = byId(classes);
  return users.sort(role === 'student' ? by('rollNo', 'name') : by('name')).map(({ sessionV, authId, ...u }) => ({
    ...u, className: c.get(u.classId)?.name || '', level: c.get(u.classId)?.level || null,
    classes: classes.filter((x) => x.teacherIds?.includes(u.id)).length, subjects: subjects.filter((s) => s.teacherId === u.id).map((s) => s.name),
  }));
}));
async function cleanUser(body, role, id) {
  const u = { name: str(body.name, 'Full name', { max: 80 }), email: email(body.email), active: body.active !== false };
  if ((await db.list('users', { email: u.email })).some((x) => x.id !== id)) throw fail(409, `${u.email} is already in use.`);
  if (role === 'student') {
    u.rollNo = str(body.rollNo, 'Roll number', { max: 30 }).toUpperCase();
    u.classId = body.classId ? (await must('classes', body.classId, 'class')).id : null;
    if (await studentRollExists(u.classId, u.rollNo, id)) throw fail(409, `Roll number ${u.rollNo} is already in use in this class.`);
  } else u.department = str(body.department, 'Department', { max: 80, optional: true });
  return u;
}
async function createUser(data, role, pass) {
  const u = await db.insert('users', { ...data, role, sessionV: 0, createdAt: new Date().toISOString() });
  try { await db.createLogin(u.id, u.email, pass); } catch (e) {
    await db.remove('users', u.id);
    throw ['auth/email-already-exists', 'email_exists', 'user_already_exists'].includes(e.code) ? fail(409, 'This email already has a login. Contact the administrator.') : e;
  }
  return u;
}
r.post('/users', h(async (req) => {
  const role = roleOf(req.body.role), pass = req.body.password ? password(req.body.password) : tempPassword();
  const u = await createUser(await cleanUser(req.body, role), role, pass);
  return { id: u.id, email: u.email, password: pass };
}));
r.put('/users/:id', h(async (req) => {
  const old = await exists('users', req.params.id, 'User');
  if (['pending','rejected'].includes(old.enrollmentStatus)) throw fail(409, 'Use the student enrollment approval queue for this account.');
  if (old.role === 'admin') throw fail(403, 'Administrator accounts cannot be edited here.');
  const u = await cleanUser(req.body, old.role, old.id);
  if (u.email !== old.email) await db.updateLoginEmail(old.id, u.email);
  if (u.active !== old.active || (old.role==='student' && u.classId !== old.classId)) u.sessionV = (old.sessionV||0)+1;
  await db.update('users', old.id, u); return { ok: true };
}));
r.post('/users/:id/reset-password', h(async (req) => {
  const u = await exists('users', req.params.id, 'User');
  if (['pending','rejected'].includes(u.enrollmentStatus)) throw fail(409, 'Approve the student enrollment first.');
  if (u.role === 'admin') throw fail(403, 'Use "Change password" for administrator accounts.');
  const pass = tempPassword();
  await db.setPassword(u.id, pass);
  await db.update('users', u.id, { sessionV: (u.sessionV || 0) + 1 });
  return { email: u.email, password: pass };
}));
r.delete('/users/:id', h(async (req) => {
  const u = await exists('users', req.params.id, 'User');
  if (u.role === 'admin') throw fail(403, 'Administrator accounts cannot be deleted here.');
  if (u.role === 'teacher') {
    if ((await db.list('subjects', { teacherId: u.id })).length) throw fail(409, 'This teacher still has subjects. Reassign them first.');
    for (const c of await db.list('classes')) if (c.teacherIds?.includes(u.id)) await db.update('classes', c.id, { teacherIds: c.teacherIds.filter((x) => x !== u.id) });
  } else {
    for (const s of await db.list('submissions', { studentId: u.id })) { await deleteFiles(s.files); await db.remove('submissions', s.id); }
    for (const e of await db.list('extensions', { studentId: u.id })) await db.remove('extensions', e.id);
    for (const k of ['studentA', 'studentB']) for (const p of await db.list('pairs', { [k]: u.id })) await db.remove('pairs', p.id);
  }
  for (const n of await db.list('notifications', { userId: u.id })) await db.remove('notifications', n.id);
  await db.removeLogin(u.id); await db.remove('users', u.id);
  return { ok: true };
}));

// Paste or upload a sheet: roll number, name, email. Every row is checked before anything is written.
r.post('/students/import', h(async (req) => {
  const cls = await must('classes', req.body.classId, 'class');
  const rows = String(req.body.text || '').split(/\r?\n/).map((l) => l.split(/,|\t/).map((c) => c.trim().replace(/^"|"$/g, ''))).filter((c) => c.some(Boolean));
  if (rows.length && !rows[0].some((c) => c.includes('@'))) rows.shift(); // header
  if (!rows.length) throw fail(400, 'Paste at least one student row.');
  if (rows.length > 300) throw fail(400, 'Import up to 300 students at a time.');
  const problems = [], good = [], seen = new Set();
  for (const [i, [rollNo, name, mail]] of rows.entries()) {
    try {
      const u = await cleanUser({ rollNo, name, email: mail, classId: cls.id }, 'student');
      for (const k of [u.email, u.rollNo]) { if (seen.has(k)) throw fail(400, `${k} appears twice.`); seen.add(k); }
      good.push(u);
    } catch (e) { if (!e.expose) throw e; problems.push(`Row ${i + 1}: ${e.message}`); }
  }
  if (problems.length) throw fail(400, `Nothing was imported. ${problems.slice(0, 5).join(' ')}${problems.length > 5 ? ` And ${problems.length - 5} more.` : ''}`);
  const created = [];
  for (const u of good) { const pass = tempPassword(); await createUser(u, 'student', pass); created.push({ rollNo: u.rollNo, name: u.name, email: u.email, password: pass }); }
  return { created };
}));

export default r;
