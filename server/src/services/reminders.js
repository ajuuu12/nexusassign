// Every few minutes: remind students who have not submitted, 24 h and 3 h before their own due date.
import { db } from '../store/index.js';
import { dueFor } from './lateness.js';
import { notify } from './notify.js';

const STAGES = [{ key: '3h', ms: 3 * 3600000, text: 'less than 3 hours' }, { key: '24h', ms: 24 * 3600000, text: 'less than 24 hours' }];

export async function pendingStudents(a) {
  const [students, subs] = await Promise.all([
    db.list('users', { role: 'student', classId: a.classId }), db.list('submissions', { assignmentId: a.id })]);
  const done = new Set(subs.map((s) => s.studentId));
  return students.filter((s) => s.active && !done.has(s.id));
}

export async function runReminders(now = Date.now()) {
  let sent = 0;
  for (const a of await db.list('assignments')) {
    // An extension can push a due date later than the class one, so look back too.
    if (Date.parse(a.dueAt) - now > STAGES[1].ms || now - Date.parse(a.dueAt) > 60 * 86400000) continue;
    const exts = await db.list('extensions', { assignmentId: a.id });
    if (Date.parse(a.dueAt) < now && !exts.some((e) => e.status === 'approved' && Date.parse(e.newDueAt) > now)) continue;
    for (const s of await pendingStudents(a)) {
      const due = dueFor(a, exts.filter((e) => e.studentId === s.id));
      const left = Date.parse(due) - now;
      const stage = left > 0 && STAGES.find((x) => left <= x.ms);
      if (!stage) continue;
      const id = `${a.id}_${s.id}_${stage.key}_${Date.parse(due)}`;
      if (await db.get('reminders', id)) continue;
      await db.insert('reminders', { id, at: new Date(now).toISOString() });
      await notify([s.id], { kind: 'reminder', title: `Due soon: ${a.title}`, body: `You have ${stage.text} left to submit.`, link: `/student/assignments/${a.id}` });
      sent++;
    }
  }
  return sent;
}

export function startReminders() {
  const tick = () => runReminders().catch((e) => console.error('Reminder job failed:', e.message));
  tick();
  setInterval(tick, 5 * 60000).unref();
}
