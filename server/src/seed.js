// First start: create a demo college, or just an administrator when ADMIN_EMAIL is set.
import fs from 'node:fs/promises';
import path from 'node:path';
import { config, ROOT } from './config.js';
import { db } from './store/index.js';
import { saveFiles } from './services/files.js';
import { queueAnalysis } from './services/similarity.js';
import { notify } from './services/notify.js';

const HOUR = 3600000, DAY = 24 * HOUR;
export const DEMO_PASSWORD = 'demo1234';

export async function bootstrap() {
  const admins = await db.list('users', { role: 'admin' });
  if (admins.length) {
    // Repair just a configured admin whose first Supabase bootstrap wrote
    // the profile but failed before creating a login. Never reset a password.
    const admin = admins.find(u => u.email === config.adminEmail.toLowerCase());
    if (admin && db.hasLogin && !(await db.hasLogin(admin.id))) {
      if (config.adminPassword.length < 8) throw new Error('Configured administrator is missing a login. Set ADMIN_PASSWORD to repair it.');
      await db.createLogin(admin.id, admin.email, config.adminPassword);
    }
    return;
  }
  if (config.adminEmail) {
    if (config.adminPassword.length < 8) throw new Error('Set ADMIN_PASSWORD (at least 8 characters) together with ADMIN_EMAIL.');
    const a = await db.insert('users', { name: 'Administrator', email: config.adminEmail.toLowerCase(), role: 'admin', active: true, sessionV: 0 });
    await db.createLogin(a.id, a.email, config.adminPassword);
    return console.log(`Created administrator ${a.email}.`);
  }
  if (!config.demo) throw new Error('No administrator exists. Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env and start again.');
  await demo();
  console.log(`Created the demo college. Demo password: ${DEMO_PASSWORD}`);
}

async function demo() {
  const now = Date.now(), iso = (t) => new Date(t).toISOString();
  // round deadlines to a tidy hour
  const due = (offset) => iso(Math.ceil((now + offset) / HOUR) * HOUR);
  const user = async (role, name, email, extra = {}) => {
    const u = await db.insert('users', { role, name, email, active: true, sessionV: 0, createdAt: iso(now), ...extra });
    await db.createLogin(u.id, email, DEMO_PASSWORD);
    return u;
  };
  await user('admin', 'Rajesh Bansal', 'admin@nexus.edu');
  const T = [
    await user('teacher', 'Gurleen Kaur', 'teacher@nexus.edu', { department: 'Computer Science' }),
    await user('teacher', 'Vikram Mehta', 'vikram@nexus.edu', { department: 'Computer Science' }),
    await user('teacher', 'Anita Verma', 'anita@nexus.edu', { department: 'Mathematics' }),
  ];
  const y0 = new Date(now).getMonth() >= 6 ? new Date(now).getFullYear() : new Date(now).getFullYear() - 1;
  const year = await db.insert('years', { name: `${y0}-${String(y0 + 1).slice(2)}`, startsOn: iso(Date.UTC(y0, 6, 1)), endsOn: iso(Date.UTC(y0 + 1, 5, 30)), active: true });
  const cls = (name, level, t) => db.insert('classes', { name, level, yearId: year.id, teacherIds: t.map((x) => x.id) });
  const C = [await cls('BCA 1-A', 1, [T[0], T[2]]), await cls('BCA 2-A', 2, [T[0], T[1]]), await cls('BCA 3-A', 3, [T[0], T[1]])];
  const sub = (name, code, c, t) => db.insert('subjects', { name, code, classId: c.id, teacherId: t.id });
  const S = {
    py: await sub('Programming in Python', 'BCA-101', C[0], T[0]), math: await sub('Discrete Mathematics', 'BCA-102', C[0], T[2]),
    db: await sub('Database Management Systems', 'BCA-201', C[1], T[0]), ds: await sub('Data Structures', 'BCA-202', C[1], T[0]), os: await sub('Operating Systems', 'BCA-203', C[1], T[1]),
    web: await sub('Web Technologies', 'BCA-301', C[2], T[0]), net: await sub('Computer Networks', 'BCA-302', C[2], T[1]),
  };
  const people = [
    ['Aman Gill', 'Priya Sethi', 'Jaspreet Dhillon', 'Rohan Kapoor'],
    ['Harpreet Singh', 'Simran Kaur', 'Arjun Sharma', 'Navdeep Kaur', 'Karan Malhotra', 'Ishita Goyal'],
    ['Manpreet Sidhu', 'Tanvi Arora', 'Sahil Grewal'],
  ];
  const P = [];
  for (const [i, names] of people.entries()) {
    P.push([]);
    for (const [k, name] of names.entries()) P[i].push(await user('student', name, i === 1 && k === 0 ? 'student@nexus.edu' : `${name.toLowerCase().replace(' ', '.')}@nexus.edu`, { rollNo: `${y0 - i}BCA${String(k + 1).padStart(3, '0')}`, classId: C[i].id }));
  }
  const B = P[1];
  const load = async (disk, name) => { const buffer = await fs.readFile(path.join(ROOT, 'demo-files', disk)); return { buffer, originalname: name || disk, size: buffer.length }; };
  const assign = async (s, title, instructions, dueAt, x = {}, refs = []) => {
    const { createdAgo = 9 * DAY, ...rest } = x;
    const a = await db.insert('assignments', { title, instructions, dueAt, maxMarks: 20, graceHours: 6, acceptLate: true, penaltyPerDay: 5, maxPenaltyPct: 25, allowedTypes: [], subjectId: s.id, classId: s.classId, teacherId: s.teacherId, files: [], analysis: null, createdAt: iso(now - createdAgo), ...rest });
    if (refs.length) await db.update('assignments', a.id, { files: await saveFiles(refs, { kind: 'reference', assignmentId: a.id, ownerId: s.teacherId }) });
    return a;
  };
  const hand = async (a, st, file, name, at, grade = {}) => {
    const files = await saveFiles([await load(file, name)], { kind: 'submission', assignmentId: a.id, ownerId: st.id });
    await db.insert('submissions', { id: `${a.id}_${st.id}`, assignmentId: a.id, studentId: st.id, files, comment: '', submittedAt: iso(at), version: 1, marks: null, feedback: '', waived: false, ...grade });
  };

  const nf = await assign(S.db, 'Normal forms with an example', 'Explain 1NF, 2NF and 3NF in your own words. Start from one unnormalised table of your choice and show the table after each step.\n\nLength: about one page.', due(-3 * DAY), { createdAgo: 12 * DAY }, [await load('dbms-reference.pdf', 'Keys and dependencies.pdf')]);
  const nd = Date.parse(nf.dueAt);
  await hand(nf, B[0], 'normal-forms-a.docx', 'Normal forms.docx', nd - 20 * HOUR);
  await hand(nf, B[1], 'normal-forms-b.docx', 'DBMS assignment.docx', nd + 3 * HOUR);
  await hand(nf, B[2], 'normal-forms-c.pdf', 'Library normalization.pdf', nd - 30 * HOUR, { marks: 18, feedback: 'Very good example from your own lab work. Show the final tables as a diagram next time.', gradedAt: iso(nd + DAY) });
  await hand(nf, B[3], 'normal-forms-d.pdf', 'Invoice example.pdf', nd + 40 * HOUR, { marks: 17, feedback: 'Clear decomposition. Submitted after the grace period, so the late penalty applies.', gradedAt: iso(nd + 2 * DAY) });

  const q = await assign(S.db, 'SQL practice: library queries', 'Write five queries on the library tables. Submit one .sql file.', due(-14 * DAY), { createdAgo: 21 * DAY, maxMarks: 10, allowedTypes: ['sql', 'txt'] });
  await hand(q, B[0], 'queries.sql', 'library queries.sql', Date.parse(q.dueAt) + 20 * HOUR, { marks: 9, feedback: 'All five queries run. Use an explicit JOIN in the third one. Handed in after the grace period, so one day of penalty applies.', gradedAt: iso(now - 10 * DAY) });

  const st = await assign(S.ds, 'Stacks and queues (handwritten)', 'Write by hand on ruled paper. Compare a stack with a queue and give one use of each. Scan or photograph your page.', due(20 * HOUR), { allowedTypes: ['pdf', 'jpg', 'jpeg', 'png'], maxMarks: 10 });
  const pages = [[1, 'stacks-b.jpg'], [2, 'stacks-c.jpg'], [3, 'stacks-d.pdf'], [4, 'stacks-a.jpg'], [5, 'stacks-e.jpg']];
  for (const [i, f] of pages) await hand(st, B[i], f, `Page 1.${f.split('.')[1]}`, now - i * 5 * HOUR);

  const er = await assign(S.db, 'ER diagram for a hostel', 'Draw an ER diagram for a hostel with rooms, students, wardens and visitors. Mark keys and cardinality.', due(6 * DAY), { createdAgo: 1 * DAY });
  await db.insert('extensions', { assignmentId: er.id, studentId: B[4].id, reason: 'I am representing the college at the inter-university athletics meet until Friday.', requestedDueAt: iso(Date.parse(er.dueAt) + 3 * DAY), status: 'pending', newDueAt: null, note: '', at: iso(now - 4 * HOUR) });
  await notify([T[0].id], { kind: 'extension', title: 'Extension requested', body: `Karan Malhotra needs more time for "${er.title}".`, link: '/teacher/extensions' });

  await assign(S.os, 'CPU scheduling worksheet', 'Solve the FCFS, SJF and Round Robin problems. Draw a Gantt chart for each.', due(3 * DAY), { createdAgo: 2 * DAY, maxMarks: 25 });
  const py = await assign(S.py, 'Practical 3: loops and functions', 'Write a program that prints all prime numbers up to a limit. Use a function.', due(-1 * DAY), { createdAgo: 8 * DAY, allowedTypes: ['py', 'txt', 'pdf'] });
  await hand(py, P[0][0], 'loops.py', 'primes.py', Date.parse(py.dueAt) - 5 * HOUR);
  await assign(S.web, 'Responsive landing page', 'Build one page for a local business using HTML and CSS. Submit a zip file.', due(9 * DAY), { createdAgo: 1 * DAY, allowedTypes: ['zip', 'html', 'css'], maxMarks: 30 });

  await notify([B[0].id], { kind: 'assignment', title: `New assignment: ${er.title}`, body: `${S.db.name}. 20 marks.`, link: `/student/assignments/${er.id}` });
  for (const a of [nf, st]) await queueAnalysis(a.id);
}
