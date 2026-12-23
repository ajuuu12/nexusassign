import { Router } from 'express';
import { waitUntil } from '@vercel/functions';
import { db } from '../store/index.js';
import { h, fail, str, date } from '../http.js';
import { byId, studentAssignment } from './access.js';
import { receive, saveFiles, cleanupFiles, extOf } from '../services/files.js';
import { lateness, finalMarks, isClosed } from '../services/lateness.js';
import { notify } from '../services/notify.js';
import { queueAnalysis } from '../services/similarity.js';

const r = Router();

function view(a, sub, exts, subject, teacher) {
  const nowLate = lateness(a, exts, new Date().toISOString()), late = sub ? lateness(a, exts, sub.submittedAt) : nowLate;
  const { analysis, teacherId, ...open } = a; // similarity data is for teachers only
  const graded = sub?.marks != null;
  return {
    ...open, dueAt: late.dueAt, classDueAt: a.dueAt, extended: late.extended, graceEndsAt: late.graceEndsAt, closed: isClosed(a, nowLate), now: nowLate,
    subjectName: subject?.name || '', subjectCode: subject?.code || '', teacherName: teacher?.name || '',
    state: graded ? 'graded' : sub ? 'submitted' : nowLate.timing === 'on_time' ? 'pending' : isClosed(a, nowLate) ? 'missed' : 'overdue',
    submission: sub && { id: sub.id, files: sub.files, comment: sub.comment, submittedAt: sub.submittedAt, version: sub.version, timing: late.timing, daysLate: late.daysLate, penaltyPct: late.penaltyPct, waived: !!sub.waived, marks: sub.marks, feedback: sub.feedback, final: finalMarks(sub.marks, late.penaltyPct, sub.waived) },
    extensions: exts.sort((x, y) => (x.at < y.at ? 1 : -1)),
  };
}

r.get('/assignments', h(async (req) => {
  if (!req.user.classId) return [];
  const [list, subs, exts, subjects, teachers] = await Promise.all([db.list('assignments', { classId: req.user.classId }), db.list('submissions', { studentId: req.user.id }), db.list('extensions', { studentId: req.user.id }), db.list('subjects', { classId: req.user.classId }), db.list('users', { role: 'teacher' })]);
  const s = byId(subjects), t = byId(teachers);
  return list.map((a) => view(a, subs.find((x) => x.assignmentId === a.id) || null, exts.filter((e) => e.assignmentId === a.id), s.get(a.subjectId), t.get(a.teacherId))).sort((x, y) => (x.dueAt < y.dueAt ? -1 : 1));
}));
const load = async (user, id) => {
  const a = await studentAssignment(user, id);
  const [exts, sub] = await Promise.all([db.list('extensions', { assignmentId: a.id, studentId: user.id }), db.get('submissions', `${a.id}_${user.id}`)]);
  return { a, exts, sub };
};
r.get('/assignments/:id', h(async (req) => {
  const a = await studentAssignment(req.user, req.params.id);
  const [exts, sub, subject, teacher] = await Promise.all([
    db.list('extensions',{assignmentId:a.id,studentId:req.user.id}), db.get('submissions',`${a.id}_${req.user.id}`),
    db.get('subjects',a.subjectId),db.get('users',a.teacherId),
  ]);
  return view(a, sub, exts, subject, teacher);
}));

const busy = new Set();
r.post('/assignments/:id/submit', receive, h(async (req) => {
  const { a, exts, sub } = await load(req.user, req.params.id);
  const at = new Date().toISOString(), late = lateness(a, exts, at);
  if (isClosed(a, late)) throw fail(403, 'This assignment is closed and no longer accepts submissions.');
  if (sub?.marks != null) throw fail(409, 'Your work has already been graded, so it cannot be replaced.');
  if (!req.files?.length) throw fail(400, 'Choose at least one file to submit.');
  if (a.allowedTypes.length) for (const f of req.files) if (!a.allowedTypes.includes(extOf(f.originalname))) throw fail(400, `"${f.originalname}" is not accepted. Allowed: ${a.allowedTypes.join(', ')}.`);
  const comment = str(req.body.comment, 'Comment', { max: 1000, optional: true }), id = `${a.id}_${req.user.id}`;
  if (busy.has(id)) throw fail(409, 'Your files are still being saved.');
  busy.add(id);
  try {
    const files = await saveFiles(req.files, { kind: 'submission', assignmentId: a.id, ownerId: req.user.id });
    try {
      await db.insert('submissions', { id, assignmentId: a.id, studentId: req.user.id, files, comment, submittedAt: at, version: (sub?.version || 0) + 1, marks: null, feedback: '', waived: false });
    } catch (err) {
      // A failed network acknowledgement can follow a successful DB write.
      // Never delete files until we know they are not referenced.
      const persisted = await db.get('submissions', id).catch(() => undefined);
      const referenced = new Set((persisted?.files || []).map(f => f.id));
      if (persisted === undefined) throw err;
      if (!files.every(f => referenced.has(f.id))) {
        await cleanupFiles(files.filter(f => !referenced.has(f.id)));
        throw err;
      }
    }
    if (sub) await cleanupFiles(sub.files);
  } finally { busy.delete(id); }
  const checking = queueAnalysis(a.id).catch(() => {});
  // Keep hosted requests alive long enough to finish short background checks.
  // A timed-out check is still reported as pending and can be retried manually.
  if (process.env.VERCEL === '1') waitUntil(checking);
  return { ok: true, timing: late.timing, submittedAt: at };
}));

r.post('/assignments/:id/extension', h(async (req) => {
  const { a, exts, sub } = await load(req.user, req.params.id);
  if (sub) throw fail(409, 'You have already submitted this assignment.');
  if (exts.some((e) => e.status === 'pending')) throw fail(409, 'You already have a request waiting for an answer.');
  const requestedDueAt = date(req.body.requestedDueAt, 'Requested deadline');
  if (requestedDueAt <= lateness(a, exts, a.dueAt).dueAt) throw fail(400, 'Ask for a date after your current deadline.');
  if (Date.parse(requestedDueAt) < Date.now()) throw fail(400, 'Ask for a date in the future.');
  await db.insert('extensions', { assignmentId: a.id, studentId: req.user.id, reason: str(req.body.reason, 'Reason', { min: 10, max: 1000 }), requestedDueAt, status: 'pending', newDueAt: null, note: '', at: new Date().toISOString() });
  await notify([a.teacherId], { kind: 'extension', title: 'Extension requested', body: `${req.user.name} needs more time for "${a.title}".`, link: '/teacher/extensions' });
  return { ok: true };
}));

export default r;
