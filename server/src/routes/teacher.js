import { Router } from 'express';
import archiver from 'archiver';
import crypto from 'node:crypto';
import { db, listIn } from '../store/index.js';
import { h, fail, str, num, date, csv, email, password } from '../http.js';
import { by, byId, teaches, teacherClass, teacherAssignment, deleteAssignment } from './access.js';
import { receive, saveFiles, cleanupFiles, TYPES } from '../services/files.js';
import { lateness, finalMarks, dueFor } from '../services/lateness.js';
import { notify } from '../services/notify.js';
import { pendingStudents } from '../services/reminders.js';
import { queueAnalysis, submissionFeatures, ignoredText, snapshot, pairIsCurrent } from '../services/similarity.js';
import { prepare, matchedRanges } from '../services/textsimilarity.js';
import { makeToken, readToken } from '../auth.js';

import { pendingEnrollments, decideEnrollment, studentRollExists } from '../services/enrollment.js';

const r = Router();
r.get('/enrollments', h(req => pendingEnrollments(req.user)));
r.post('/enrollments/:id', h(req => decideEnrollment(req.user, req.params.id, req.body?.decision)));

async function myClasses(user) {
  const [yearRows, classes] = await Promise.all([db.list('years'), db.list('classes')]);
  const years = byId(yearRows);
  return classes.filter((c) => teaches(user, c) && years.get(c.yearId)?.active).sort(by('level', 'name')).map((c) => ({ ...c, yearName: years.get(c.yearId).name }));
}

/** Assignment + headline numbers, for lists. */
async function summarise(a, ctx) {
  const roster = ctx.students.filter((s) => s.classId === a.classId && s.active);
  const ids = new Set(roster.map((s) => s.id));
  const subs = ctx.submissions.filter((s) => s.assignmentId === a.id && ids.has(s.studentId));
  const cls = ctx.classes.get(a.classId), sub = ctx.subjects.get(a.subjectId);
  return {
    ...a, className: cls?.name || '', level: cls?.level, subjectName: sub?.name || '', subjectCode: sub?.code || '',
    total: roster.length, submitted: subs.length, graded: subs.filter((s) => s.marks != null).length,
    flags: ctx.pairs.filter((p) => p.assignmentId === a.id && p.status === 'open' && pairIsCurrent(p, subs)).length,
    requests: ctx.extensions.filter((e) => e.assignmentId === a.id && e.status === 'pending').length,
  };
}
async function context(assignments, known = {}) {
  const ids = assignments.map(a => a.id), classIds = assignments.map(a => a.classId), subjectIds = assignments.map(a => a.subjectId);
  const [students, submissions, classes, subjects, pairs, extensions] = await Promise.all([
    known.students || listIn('users', 'classId', classIds, { role: 'student' }),
    listIn('submissions', 'assignmentId', ids),
    known.classes || listIn('classes', 'id', classIds),
    known.subjects || listIn('subjects', 'id', subjectIds),
    listIn('pairs', 'assignmentId', ids),
    listIn('extensions', 'assignmentId', ids),
  ]);
  return { students, submissions, classes: byId(classes), subjects: byId(subjects), pairs, extensions };
}
async function myAssignments(user, where = {}) {
  const list = await db.list('assignments', { teacherId: user.id, ...where });
  if (!list.length) return [];
  const ctx = await context(list);
  return (await Promise.all(list.map((a) => summarise(a, ctx)))).sort((a, b) => (a.dueAt < b.dueAt ? 1 : -1));
}

r.get('/overview', h(async (req) => {
  const classesPromise = myClasses(req.user);
  const studentsPromise = classesPromise.then(classes => listIn('users', 'classId', classes.map(c => c.id), { role: 'student', active: true }));
  const [classes, assignments, students] = await Promise.all([classesPromise, myAssignments(req.user), studentsPromise]);
  const now = new Date().toISOString();
  return {
    classes: classes.length,
    students: students.length,
    toGrade: assignments.reduce((n, a) => n + a.submitted - a.graded, 0),
    requests: assignments.reduce((n, a) => n + a.requests, 0),
    flags: assignments.reduce((n, a) => n + a.flags, 0),
    upcoming: assignments.filter((a) => a.dueAt >= now).reverse().slice(0, 6),
    grading: assignments.filter((a) => a.submitted > a.graded && a.dueAt < now).slice(0, 6),
  };
}));

// ---- Classes and subjects
// A teacher may create a new class in the institution's active year only.
// They cannot claim an existing class or grant access to another teacher.
r.get('/class-setup', h(async () => {
  const year = (await db.list('years', { active: true }))[0];
  return { year: year ? { id: year.id, name: year.name } : null };
}));
r.post('/classes', h(async req => {
  const year = (await db.list('years', { active: true }))[0];
  if (!year) throw fail(409, 'Ask your administrator to set up an active academic year first.');
  const name = str(req.body?.name, 'Class name', { max: 60 });
  const level = num(req.body?.level, 'Year of study', 1, 3);
  if (!Number.isInteger(level)) throw fail(400, 'Choose First, Second or Third Year.');
  if ((await db.list('classes', { yearId: year.id })).some(c => c.name.toLowerCase() === name.toLowerCase())) throw fail(409, 'This academic year already has a class with that name. Ask your administrator for access to an existing class.');
  return db.insert('classes', { name, level, yearId: year.id, teacherIds: [req.user.id] });
}));
r.get('/students', h(async req => {
  const classes = await myClasses(req.user);
  const students = await listIn('users', 'classId', classes.map(c => c.id), {role:'student', active:true});
  const grouped = classes.map(c => ({
    id: c.id, name: c.name, level: c.level, yearName: c.yearName,
    students: students.filter(s => s.classId === c.id).sort(by('rollNo')).map(s => ({ id: s.id, name: s.name, email: s.email, rollNo: s.rollNo, classId: c.id })),
  }));
  return grouped;
}));
r.get('/classes', h(async (req) => {
  const classesPromise = myClasses(req.user);
  const [classes, students, subjects] = await Promise.all([classesPromise, classesPromise.then(rows => listIn('users', 'classId', rows.map(c => c.id), {role:'student',active:true})), db.list('subjects', { teacherId: req.user.id })]);
  return classes.map((c) => ({ ...c, students: students.filter((s) => s.classId === c.id && s.active).length, subjects: subjects.filter((s) => s.classId === c.id).sort(by('name')) }));
}));
r.get('/classes/:id', h(async (req) => {
  const c = await teacherClass(req.user, req.params.id);
  const assignmentsPromise = db.list('assignments', { teacherId: req.user.id, classId: c.id });
  const studentsPromise = db.list('users', { role: 'student', classId: c.id });
  const [students, subjects, raw, year] = await Promise.all([
    studentsPromise, db.list('subjects', { classId: c.id }), assignmentsPromise, db.get('years', c.yearId)]);
  const ctx = await context(raw, {students, classes:[c], subjects});
  const assignments = (await Promise.all(raw.map(a => summarise(a, ctx)))).sort((a,b) => a.dueAt < b.dueAt ? 1 : -1);
  const submissions = ctx.submissions;
  const mine = new Set(assignments.map((a) => a.id));
  return {
    ...c, yearName: year?.name || '', canAddStudents: !!year?.active, assignments,
    subjects: subjects.filter((s) => s.teacherId === req.user.id).sort(by('name')).map((s) => ({ ...s, assignments: assignments.filter((a) => a.subjectId === s.id).length })),
    students: students.filter((s) => s.active).sort(by('rollNo')).map((s) => ({ id: s.id, name: s.name, rollNo: s.rollNo, email: s.email, submitted: submissions.filter((x) => x.studentId === s.id && mine.has(x.assignmentId)).length, total: assignments.length })),
  };
}));
// Teachers can enroll new students only in their own active classes.
r.post('/classes/:id/students', h(async (req) => {
  const cls = await teacherClass(req.user, req.params.id);
  const year = await db.get('years', cls.yearId);
  if (!year?.active) throw fail(409, 'Students can only be added to a class in the active academic year.');
  const name = str(req.body?.name, 'Full name', { max: 80 });
  const mail = email(req.body?.email);
  const rollNo = str(req.body?.rollNo, 'Roll number', { max: 30 }).toUpperCase();
  const [existing, rollTaken] = await Promise.all([
    db.list('users', { email: mail }), studentRollExists(cls.id, rollNo),
  ]);
  if (existing.length) throw fail(409, 'This email already has an account. Ask an administrator to move the student if needed.');
  if (rollTaken) throw fail(409, 'This roll number is already in use in this class.');
  const pass = req.body?.password ? password(req.body.password) : 'Nx-' + crypto.randomBytes(12).toString('base64url');
  // Do not accept a client-controlled role, class, or account ID.
  const u = await db.insert('users', { name, email: mail, rollNo, classId: cls.id, role: 'student', active: true, sessionV: 0, createdAt: new Date().toISOString() });
  try {
    await db.createLogin(u.id, u.email, pass);
  } catch (err) {
    await db.remove('users', u.id);
    if (['auth/email-already-exists', 'email_exists', 'user_already_exists'].includes(err.code)) throw fail(409, 'This email already has a login. Ask an administrator to link it.');
    throw err;
  }
  return { id: u.id, name: u.name, email: u.email, rollNo: u.rollNo, classId: cls.id, password: pass };
}));
async function classStudent(user, classId, studentId) {
  const cls = await teacherClass(user, classId);
  if (!(await db.get('years', cls.yearId))?.active) throw fail(409, 'This academic year is no longer active.');
  const student = await db.get('users', studentId);
  if (!student || student.role !== 'student' || student.classId !== cls.id) throw fail(404, 'Student not found in this class.');
  if (['pending','rejected'].includes(student.enrollmentStatus)) throw fail(409, 'Use the enrollment approval queue for this student.');
  return student;
}
r.put('/classes/:id/students/:studentId', h(async req => {
  const student = await classStudent(req.user, req.params.id, req.params.studentId);
  const name = str(req.body?.name, 'Full name', { max: 80 });
  const rollNo = str(req.body?.rollNo, 'Roll number', { max: 30 }).toUpperCase();
  if (await studentRollExists(student.classId, rollNo, student.id)) throw fail(409, 'This roll number is already in use in this class.');
  await db.update('users', student.id, { name, rollNo });
  return { ok: true };
}));
r.delete('/classes/:id/students/:studentId', h(async req => {
  const student = await classStudent(req.user, req.params.id, req.params.studentId);
  if ((await db.list('submissions', { studentId: student.id })).length || (await db.list('extensions', { studentId: student.id })).length)
    throw fail(409, 'This student has academic records. Ask your administrator to move them without losing their work.');
  // Archive the unassigned account and revoke its application access; retain identity.
  await db.update('users', student.id, { classId: null, active: false, sessionV: (student.sessionV || 0) + 1 });
  return { ok: true };
}));
async function saveSubject(req, id) {
  const cls = await teacherClass(req.user, req.body.classId);
  const s = { name: str(req.body.name, 'Subject name', { max: 80 }), code: str(req.body.code, 'Subject code', { max: 20 }).toUpperCase() };
  if ((await db.list('subjects', { classId: cls.id })).some((x) => x.id !== id && x.code === s.code)) throw fail(409, 'This class already has a subject with that code.');
  return id ? db.update('subjects', id, s) : db.insert('subjects', { ...s, classId: cls.id, teacherId: req.user.id });
}
const mySubject = async (user, id) => { const s = await db.get('subjects', String(id || '')); if (!s || s.teacherId !== user.id) throw fail(404, 'Subject not found.'); return s; };
r.post('/subjects', h((req) => saveSubject(req)));
r.put('/subjects/:id', h(async (req) => { req.body.classId = (await mySubject(req.user, req.params.id)).classId; return saveSubject(req, req.params.id); }));
r.delete('/subjects/:id', h(async (req) => {
  const s = await mySubject(req.user, req.params.id);
  if ((await db.list('assignments', { subjectId: s.id })).length) throw fail(409, 'This subject has assignments and cannot be deleted.');
  await db.remove('subjects', s.id); return { ok: true };
}));

// ---- Assignments
r.get('/assignments', h((req) => myAssignments(req.user)));
function cleanAssignment(b) {
  return {
    title: str(b.title, 'Title', { max: 120 }), instructions: str(b.instructions, 'Instructions', { max: 5000, optional: true }),
    dueAt: date(b.dueAt, 'Deadline'), maxMarks: num(b.maxMarks, 'Maximum marks', 1, 1000), graceHours: num(b.graceHours, 'Grace period', 0, 168),
    acceptLate: !!b.acceptLate, penaltyPerDay: num(b.penaltyPerDay, 'Penalty per day', 0, 100), maxPenaltyPct: num(b.maxPenaltyPct, 'Maximum penalty', 0, 100),
    allowedTypes: Array.isArray(b.allowedTypes) ? [...new Set(b.allowedTypes)].filter((t) => TYPES[t]) : [],
  };
}
r.post('/assignments', receive, h(async (req) => {
  const sub = await mySubject(req.user, req.body.subjectId);
  const a = cleanAssignment(req.body);
  if (Date.parse(a.dueAt) < Date.now()) throw fail(400, 'The deadline must be in the future.');
  const doc = await db.insert('assignments', { ...a, subjectId: sub.id, classId: sub.classId, teacherId: req.user.id, files: [], createdAt: new Date().toISOString(), analysis: null });
  let files = [];
  try {
    files = await saveFiles(req.files, { kind: 'reference', assignmentId: doc.id, ownerId: req.user.id });
    if (files.length) await db.update('assignments', doc.id, { files });
  } catch (err) {
    const persisted = await db.get('assignments', doc.id).catch(() => undefined);
    if (persisted === undefined) throw err;
    const referenced = new Set((persisted?.files || []).map(f => f.id));
    if (!files.length || !files.every(f => referenced.has(f.id))) {
      await cleanupFiles(files.filter(f => !referenced.has(f.id)));
      if (!referenced.size) await db.remove('assignments', doc.id);
      throw err;
    }
  }
  const students = await db.list('users', { role: 'student', classId: sub.classId });
  await notify(students.map((s) => s.id), { kind: 'assignment', title: `New assignment: ${a.title}`, body: `${sub.name}. ${a.maxMarks} marks.`, link: `/student/assignments/${doc.id}` });
  return { id: doc.id };
}));
r.put('/assignments/:id', receive, h(async (req) => {
  const old = await teacherAssignment(req.user, req.params.id), a = cleanAssignment(req.body);
  const subs = await db.list('submissions', { assignmentId: old.id });
  const top = Math.max(0, ...subs.map((s) => s.marks ?? 0));
  if (a.maxMarks < top) throw fail(409, `A student already has ${top} marks, so the maximum cannot be lower than that.`);
  const keep = new Set(Array.isArray(req.body.keepFiles) ? req.body.keepFiles : []);
  const files = await saveFiles(req.files, { kind: 'reference', assignmentId: old.id, ownerId: req.user.id });
  try {
    await db.update('assignments', old.id, { ...a, files: [...(old.files || []).filter((f) => keep.has(f.id)), ...files] });
  } catch (err) {
    const persisted = await db.get('assignments', old.id).catch(() => undefined);
    if (persisted !== undefined) {
      const referenced = new Set((persisted?.files || []).map(f => f.id));
      await cleanupFiles(files.filter(f => !referenced.has(f.id)));
    }
    throw err;
  }
  await cleanupFiles((old.files || []).filter((f) => !keep.has(f.id)));
  if (a.dueAt !== old.dueAt) {
    const students = await db.list('users', { role: 'student', classId: old.classId });
    await notify(students.map((s) => s.id), { kind: 'assignment', title: `Deadline changed: ${a.title}`, body: 'Open the assignment to see the new deadline.', link: `/student/assignments/${old.id}` });
  }
  return { id: old.id };
}));
r.delete('/assignments/:id', h(async (req) => { await deleteAssignment(await teacherAssignment(req.user, req.params.id)); return { ok: true }; }));

async function roster(a, ctx = null) {
  const [students, subs, exts, pairs] = ctx
    ? [ctx.students, ctx.submissions, ctx.extensions, ctx.pairs]
    : await Promise.all([db.list('users', { role: 'student', classId: a.classId }), ...['submissions', 'extensions', 'pairs'].map((c) => db.list(c, { assignmentId: a.id }))]);
  const now = new Date().toISOString();
  return students.filter((s) => s.active).sort(by('rollNo')).map((s) => {
    const sub = subs.find((x) => x.studentId === s.id) || null, mine = exts.filter((e) => e.studentId === s.id);
    const late = lateness(a, mine, sub?.submittedAt || now);
    return {
      studentId: s.id, name: s.name, rollNo: s.rollNo, email: s.email, ...late,
      state: sub ? (sub.marks != null ? 'graded' : 'submitted') : late.timing === 'on_time' ? 'pending' : 'missing',
      submission: sub && { id: sub.id, files: sub.files, comment: sub.comment, submittedAt: sub.submittedAt, version: sub.version, marks: sub.marks, feedback: sub.feedback, waived: !!sub.waived, final: finalMarks(sub.marks, late.penaltyPct, sub.waived) },
      flags: pairs.filter((p) => p.status !== 'cleared' && (p.studentA === s.id || p.studentB === s.id) && pairIsCurrent(p, subs)).length,
    };
  });
}
r.get('/assignments/:id', h(async (req) => {
  const a = await teacherAssignment(req.user, req.params.id);
  const ctx = await context([a]);
  return { ...(await summarise(a, ctx)), roster: await roster(a, ctx) };
}));
r.post('/assignments/:id/remind', h(async (req) => {
  const a = await teacherAssignment(req.user, req.params.id), list = await pendingStudents(a);
  await notify(list.map((s) => s.id), { kind: 'reminder', title: `Reminder: ${a.title}`, body: `${req.user.name} is waiting for your submission.`, link: `/student/assignments/${a.id}` });
  return { sent: list.length };
}));
r.put('/submissions/:id/grade', h(async (req) => {
  const s = await db.get('submissions', req.params.id);
  if (!s) throw fail(404, 'Submission not found.');
  const a = await teacherAssignment(req.user, s.assignmentId);
  // the student may have resubmitted while the teacher was reading
  if (req.body.version !== s.version) throw fail(409, 'The student has submitted a newer version. Reload to see it.');
  const patch = { marks: num(req.body.marks, 'Marks', 0, a.maxMarks), feedback: str(req.body.feedback, 'Feedback', { max: 3000, optional: true }), waived: !!req.body.waived, gradedAt: new Date().toISOString() };
  await db.update('submissions', s.id, patch);
  await notify([s.studentId], { kind: 'graded', title: `${s.marks == null ? 'Marks released' : 'Marks updated'}: ${a.title}`, body: 'Open the assignment to see your marks and feedback.', link: `/student/assignments/${a.id}` });
  return { ok: true };
}));

// ---- Bulk downloads (signed link, so the browser can stream them)
r.post('/assignments/:id/export', h(async (req) => {
  const a = await teacherAssignment(req.user, req.params.id), kind = req.body?.kind === 'csv' ? 'csv' : 'zip';
  if (kind === 'zip' && !(await db.list('submissions', { assignmentId: a.id })).length) throw fail(400, 'There are no submissions to download yet.');
  return { url: `/api/export?t=${makeToken({ export: a.id, kind }, 600)}`, name: `${a.title}.${kind}` };
}));
export const exportHandler = h(async (req, res) => {
  const t = readToken(req.query.t), a = t?.export && (await db.get('assignments', t.export));
  if (!a) throw fail(403, 'This link has expired. Go back and download again.');
  const rows = await roster(a), safe = (s) => s.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_');
  res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(safe(a.title))}.${t.kind}`);
  if (t.kind === 'csv') {
    return void res.type('text/csv').send(csv([['Roll no', 'Name', 'Email', 'Status', 'Submitted at (UTC)', 'Timing', 'Days late', `Marks (of ${a.maxMarks})`, 'Penalty %', 'Final marks', 'Feedback'],
      ...rows.map((x) => [x.rollNo, x.name, x.email, x.state, x.submission?.submittedAt, x.submission ? x.timing : '', x.submission ? x.daysLate : '', x.submission?.marks, x.submission?.marks != null ? (x.submission.waived ? 0 : x.penaltyPct) : '', x.submission?.final, x.submission?.feedback])]));
  }
  const zip = archiver('zip', { zlib: { level: 1 } });
  zip.on('error', (e) => res.destroy(e));
  res.type('zip'); zip.pipe(res);
  for (const x of rows) for (const [i, f] of (x.submission?.files || []).entries()) zip.append(await db.getFile(f.id), { name: `${safe(`${x.rollNo} ${x.name}`)}/${i + 1}_${safe(f.name)}` });
  await zip.finalize();
});

// ---- Extension requests
r.get('/extensions', h(async (req) => {
  const mine = await db.list('assignments', { teacherId: req.user.id });
  const extensionsPromise = listIn('extensions','assignmentId',mine.map(a=>a.id));
  const [users, classes, extensions] = await Promise.all([
    extensionsPromise.then(rows => listIn('users','id',rows.map(e=>e.studentId),{role:'student'})),
    listIn('classes','id',mine.map(a=>a.classId)),
    extensionsPromise,
  ]);
  const a = byId(mine), u = byId(users), c = byId(classes);
  return extensions.filter((e) => a.has(e.assignmentId) && u.has(e.studentId)).sort((x, y) => (x.at < y.at ? 1 : -1))
    .map((e) => ({ ...e, title: a.get(e.assignmentId).title, dueAt: a.get(e.assignmentId).dueAt, student: u.get(e.studentId).name, rollNo: u.get(e.studentId).rollNo, className: c.get(a.get(e.assignmentId).classId)?.name || '' }));
}));
r.post('/extensions/:id', h(async (req) => {
  const e = await db.get('extensions', req.params.id);
  if (!e) throw fail(404, 'Request not found.');
  const a = await teacherAssignment(req.user, e.assignmentId);
  if (e.status !== 'pending') throw fail(409, 'This request has already been answered.');
  const yes = !!req.body.approve, note = str(req.body.note, 'Note', { max: 500, optional: true });
  const newDueAt = yes ? date(req.body.newDueAt, 'New deadline') : null;
  if (yes && newDueAt <= a.dueAt) throw fail(400, 'The new deadline must be later than the current one.');
  await db.update('extensions', e.id, { status: yes ? 'approved' : 'declined', newDueAt, note, decidedAt: new Date().toISOString() });
  await notify([e.studentId], { kind: 'extension', title: `Extension ${yes ? 'approved' : 'declined'}: ${a.title}`, body: note || (yes ? 'Open the assignment to see your new deadline.' : 'The original deadline still applies.'), link: `/student/assignments/${a.id}` });
  return { ok: true };
}));

// ---- Similarity
async function describe(pairs) {
  const u = byId(await listIn('users', 'id', pairs.flatMap(p => [p.studentA,p.studentB]), { role: 'student' })), who = (id) => ({ id, name: u.get(id)?.name || 'Removed student', rollNo: u.get(id)?.rollNo || '' });
  return pairs.map((p) => ({ ...p, a: who(p.studentA), b: who(p.studentB) })).sort((x, y) => Math.max(y.duplicate, y.handwriting || 0) - Math.max(x.duplicate, x.handwriting || 0));
}
r.get('/pairs', h(async (req) => {
  const mine = byId(await db.list('assignments', { teacherId: req.user.id }));
  const [subs, pairs] = await Promise.all([listIn('submissions','assignmentId',[...mine.keys()]), listIn('pairs','assignmentId',[...mine.keys()])]);
  return (await describe(pairs.filter((p) => mine.has(p.assignmentId) && pairIsCurrent(p, subs)))).map((p) => ({ ...p, title: mine.get(p.assignmentId).title }));
}));
r.get('/assignments/:id/pairs', h(async (req) => {
  const a = await teacherAssignment(req.user, req.params.id);
  return pairResults(a);
}));
r.post('/assignments/:id/analyze', h(async (req) => {
  const a = await teacherAssignment(req.user, req.params.id);
  await queueAnalysis(a.id);
  return pairResults(await db.get('assignments', a.id));
}));
async function pairResults(a) {
  const [subs, pairs] = await Promise.all([db.list('submissions', { assignmentId: a.id }), db.list('pairs', { assignmentId: a.id })]);
  return { analysis: a.analysis, pending: subs.length > 0 && a.analysis?.snapshot !== snapshot(a, subs), submissions: subs.length, pairs: await describe(pairs.filter(p => pairIsCurrent(p, subs))) };
}
const myPair = async (user, id) => {
  const p = await db.get('pairs', id);
  if (!p) throw fail(404, 'This pair is no longer flagged.');
  const a = await teacherAssignment(user, p.assignmentId);
  if (!pairIsCurrent(p, await db.list('submissions', { assignmentId: a.id }))) throw fail(409, 'Student work has changed since this check. Run the similarity check again.');
  return [p, a];
};
r.get('/pairs/:id', h(async (req) => {
  const [p, a] = await myPair(req.user, req.params.id);
  const [[pair], ignore, exts] = await Promise.all([describe([p]), ignoredText(a), db.list('extensions', { assignmentId: a.id })]);
  const side = async (studentId) => {
    const s = await db.get('submissions', `${a.id}_${studentId}`);
    if (!s) throw fail(409, 'Student work has changed. Run the similarity check again.');
    return { s, text: prepare((await submissionFeatures(s)).text, ignore) };
  };
  const [x, y] = await Promise.all([side(p.studentA), side(p.studentB)]);
  if (!pairIsCurrent(p, [x.s, y.s])) throw fail(409, 'Student work has changed. Run the similarity check again.');
  const out = (m, o) => ({ files: m.s.files, submittedAt: m.s.submittedAt, timing: lateness(a, exts.filter((e) => e.studentId === m.s.studentId), m.s.submittedAt).timing, text: m.text.text.slice(0, 60000), ranges: matchedRanges(m.text, o.text).filter((q) => q[1] <= 60000) });
  return { ...pair, title: a.title, sideA: out(x, y), sideB: out(y, x) };
}));
r.put('/pairs/:id', h(async (req) => {
  const [p] = await myPair(req.user, req.params.id);
  if (!['open', 'cleared', 'confirmed'].includes(req.body.status)) throw fail(400, 'Unknown decision.');
  await db.update('pairs', p.id, { status: req.body.status, note: str(req.body.note, 'Note', { max: 1000, optional: true }), reviewedAt: new Date().toISOString() });
  return { ok: true };
}));

export default r;
