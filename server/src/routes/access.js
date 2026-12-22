import { db } from '../store/index.js';
import { fail } from '../http.js';

export const teaches = (user, cls) => (cls.teacherIds || []).includes(user.id);

export async function teacherClass(user, id) {
  const c = await db.get('classes', String(id || ''));
  if (!c || !teaches(user, c)) throw fail(404, 'Class not found, or it is not assigned to you.');
  return c;
}
export async function teacherAssignment(user, id) {
  const a = await db.get('assignments', String(id || ''));
  if (!a || a.teacherId !== user.id) throw fail(404, 'Assignment not found.');
  return a;
}
export async function studentAssignment(user, id) {
  const a = await db.get('assignments', String(id || ''));
  if (!a || a.classId !== user.classId) throw fail(404, 'Assignment not found.');
  return a;
}
export const byId = (list) => new Map(list.map((x) => [x.id, x]));
export const by = (...keys) => (a, b) => { for (const k of keys) { const c = String(a[k] ?? '').localeCompare(String(b[k] ?? ''), undefined, { numeric: true }); if (c) return c; } return 0; };

export async function deleteAssignment(a) {
  const { deleteFiles } = await import('../services/files.js');
  await deleteFiles(a.files);
  for (const s of await db.list('submissions', { assignmentId: a.id })) { await deleteFiles(s.files); await db.remove('submissions', s.id); }
  for (const c of ['extensions', 'pairs']) for (const x of await db.list(c, { assignmentId: a.id })) await db.remove(c, x.id);
  await db.remove('assignments', a.id);
}
