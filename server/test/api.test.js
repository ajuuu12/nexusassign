// End-to-end API tests against a throw-away data folder.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexus-'));
process.env.DATA_DIR = dir;
process.env.DATA_DRIVER = 'local';
process.env.ADMIN_EMAIL = '';
process.env.DEMO_DATA = 'true';
let base, server, mod = {};
const tokens = {};

async function call(who, method, url, body, files) {
  const headers = tokens[who] ? { authorization: `Bearer ${tokens[who]}` } : {};
  let payload;
  if (files) { payload = new FormData(); payload.set('data', JSON.stringify(body || {})); for (const [n, c] of files) payload.append('files', new Blob([c]), n); }
  else if (body) { payload = JSON.stringify(body); headers['content-type'] = 'application/json'; }
  const r = await fetch(base + url, { method, headers, body: payload });
  const j = await r.json();
  return { status: r.status, ...(Array.isArray(j) ? { list: j } : j) };
}
const login = async (who, email, password = 'demo1234') => { const r = await call(null, 'POST', '/auth/login', { email, password }); tokens[who] = r.token; return r; };
const ago = (ms) => new Date(Date.now() - ms).toISOString(), ahead = (ms) => ago(-ms);
const H = 3600000;

before(async () => {
  mod.store = await import('../src/store/index.js');
  await mod.store.openStore();
  await (await import('../src/seed.js')).bootstrap();
  mod.sim = await import('../src/services/similarity.js');
  mod.rem = await import('../src/services/reminders.js');
  mod.late = await import('../src/services/lateness.js');
  const { createApp } = await import('../src/app.js');
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
  await login('admin', 'admin@nexus.edu'); await login('t', 'teacher@nexus.edu'); await login('t2', 'vikram@nexus.edu');
  await login('s', 'student@nexus.edu'); await login('s2', 'simran.kaur@nexus.edu'); await login('other', 'tanvi.arora@nexus.edu');
});
after(async () => { await mod.sim.idle(); (await import('../src/services/extract.js')).stopWorker(); server.close(); fs.rmSync(dir, { recursive: true, force: true }); });

test('penalty rules', () => {
  const a = { dueAt: '2026-01-01T10:00:00.000Z', graceHours: 6, penaltyPerDay: 10, maxPenaltyPct: 25 };
  const l = (t, e) => mod.late.lateness(a, e || [], t);
  assert.equal(l('2026-01-01T10:00:00.000Z').timing, 'on_time');
  assert.equal(l('2026-01-01T16:00:00.000Z').timing, 'grace');
  assert.deepEqual([l('2026-01-01T16:00:01.000Z').daysLate, l('2026-01-01T16:00:01.000Z').penaltyPct], [1, 10]);
  assert.equal(l('2026-01-02T16:00:01.000Z').penaltyPct, 20);
  assert.equal(l('2026-01-09T16:00:01.000Z').penaltyPct, 25);
  const ext = [{ status: 'approved', newDueAt: '2026-01-05T10:00:00.000Z' }];
  assert.equal(l('2026-01-05T09:00:00.000Z', ext).timing, 'on_time');
  assert.equal(l('2026-01-05T09:00:00.000Z', [{ ...ext[0], status: 'pending' }]).timing, 'late');
  assert.equal(mod.late.finalMarks(18, 10, false), 16.2);
  assert.equal(mod.late.finalMarks(18, 10, true), 18);
});

test('sign-in and role separation', async () => {
  assert.equal((await call(null, 'POST', '/auth/login', { email: 'admin@nexus.edu', password: 'nope' })).status, 401);
  assert.equal((await call(null, 'GET', '/me')).status, 401);
  assert.equal((await call('s', 'GET', '/admin/users?role=student')).status, 403);
  assert.equal((await call('s', 'GET', '/teacher/assignments')).status, 403);
  assert.equal((await call('t', 'GET', '/admin/overview')).status, 403);
  const good = tokens.s; tokens.bad = good.slice(0, -2) + 'xx';
  assert.equal((await call('bad', 'GET', '/me')).status, 401);
});

test('admin manages years, classes, subjects and people, with guards', async () => {
  const y = await call('admin', 'POST', '/admin/years', { name: '2040-41', startsOn: '2040-07-01', endsOn: '2041-06-30', active: false });
  const c = await call('admin', 'POST', '/admin/classes', { name: 'BCA 1-Z', level: 1, yearId: y.id, teacherIds: [] });
  assert.equal((await call('admin', 'DELETE', `/admin/years/${y.id}`)).status, 409);
  const t = await call('admin', 'POST', '/admin/users', { role: 'teacher', name: 'New Teacher', email: 'nt@nexus.edu' });
  assert.ok(t.password.length >= 8);
  assert.equal((await login('nt', 'nt@nexus.edu', t.password)).status, 200);
  const s = await call('admin', 'POST', '/admin/subjects', { name: 'Maths', code: 'm1', classId: c.id, teacherId: t.id });
  assert.equal(s.code, 'M1');
  const cls = (await call('admin', 'GET', '/admin/classes')).list.find((x) => x.id === c.id);
  assert.deepEqual(cls.teacherIds, [t.id]); // teaching a subject grants access to the class
  assert.equal((await call('admin', 'DELETE', `/admin/users/${t.id}`)).status, 409);
  const bad = await call('admin', 'POST', '/admin/students/import', { classId: c.id, text: 'Roll,Name,Email\nZ1,Asha,asha@nexus.edu\nZ1,Ravi,not-an-email' });
  assert.equal(bad.status, 400);
  assert.equal((await mod.store.db.list('users', { email: 'asha@nexus.edu' })).length, 0); // all or nothing
  const ok = await call('admin', 'POST', '/admin/students/import', { classId: c.id, text: 'Roll,Name,Email\nZ1,Asha,asha@nexus.edu\nZ2,Ravi,ravi@nexus.edu' });
  assert.equal(ok.created.length, 2);
  assert.equal((await login('asha', 'asha@nexus.edu', ok.created[0].password)).status, 200);
  assert.equal((await call('admin', 'DELETE', `/admin/classes/${c.id}`)).status, 409);
  const asha = (await mod.store.db.list('users', { email: 'asha@nexus.edu' }))[0];
  await call('admin', 'POST', `/admin/users/${asha.id}/reset-password`);
  assert.equal((await call('asha', 'GET', '/me')).status, 401); // reset signs the student out
  for (const u of [asha, (await mod.store.db.list('users', { email: 'ravi@nexus.edu' }))[0]]) assert.equal((await call('admin', 'DELETE', `/admin/users/${u.id}`)).status, 200);
});

test('teachers enroll students only in their own active classes', async () => {
  const classes = (await call('t', 'GET', '/teacher/classes')).list;
  const cls = classes[0];
  const body = { name:'QA Student', email:'enrolled@example.test', rollNo:'QA-2026', role:'admin', classId:'other-class' };
  assert.equal((await call('t2','POST',`/teacher/classes/${cls.id}/students`,body)).status,404);
  assert.equal((await call('s','POST',`/teacher/classes/${cls.id}/students`,body)).status,403);
  const made = await call('t','POST',`/teacher/classes/${cls.id}/students`,body);
  assert.equal(made.status,200); assert.equal(made.classId,cls.id); assert.ok(made.password.length>=12);
  const account = await login('enrolled',body.email,made.password);
  assert.equal(account.status,200); assert.equal(account.user.role,'student');
  assert.equal((await call('enrolled','GET','/teacher/assignments')).status,403);
  const roster = (await call('t','GET',`/teacher/classes/${cls.id}`)).students;
  assert.ok(roster.some(s=>s.id===made.id&&s.rollNo==='QA-2026'));
  assert.equal((await call('t','POST',`/teacher/classes/${cls.id}/students`,{...body,email:'different@example.test'})).status,409);
  assert.equal((await call('t','POST',`/teacher/classes/${cls.id}/students`,{...body,rollNo:'different'})).status,409);
  assert.equal((await call('t2','PUT',`/teacher/classes/${cls.id}/students/${made.id}`,{name:'No',rollNo:'NO'})).status,404);
  assert.equal((await call('t','PUT',`/teacher/classes/${cls.id}/students/${made.id}`,{name:'New Name',rollNo:'QA-2027',role:'admin',email:'different@example.test'})).status,200);
  const profile = await mod.store.db.get('users',made.id);
  assert.equal(profile.name,'New Name'); assert.equal(profile.email,body.email); assert.equal(profile.role,'student');
  assert.equal((await call('t','DELETE',`/teacher/classes/${cls.id}/students/${made.id}`)).status,200);
  assert.equal((await mod.store.db.get('users',made.id)).classId,null);
  assert.equal((await mod.store.db.get('users',made.id)).active,false);
  assert.equal((await call('enrolled','GET','/me')).status,401);
  assert.ok([401,403].includes((await login('removed',body.email,made.password)).status));
  const archived=(await call('admin','GET','/admin/users?role=student')).list.find(u=>u.id===made.id);
  assert.equal(archived.active,false);assert.equal(archived.classId,null);
  assert.ok(!(await call('t','GET',`/teacher/classes/${cls.id}`)).students.some(s=>s.id===made.id));
  assert.equal((await call('admin','GET','/admin/classes')).list.find(c=>c.id===cls.id).students,roster.length-1);
  // Admin can restore the same account instead of creating another identity.
  assert.equal((await call('admin','PUT',`/admin/users/${made.id}`,{name:profile.name,email:profile.email,rollNo:profile.rollNo,classId:cls.id,active:true})).status,200);
  assert.equal((await call('enrolled','GET','/me')).status,401);
  assert.equal((await login('restored',body.email,made.password)).status,200);
  assert.ok((await call('t','GET',`/teacher/classes/${cls.id}`)).students.some(s=>s.id===made.id));
  await call('admin','DELETE',`/admin/users/${made.id}`); // synthetic account only
});

test('teacher creates a class and sees only their own student directory', async () => {
  const setup = await call('t', 'GET', '/teacher/class-setup');
  assert.ok(setup.year.id);
  const body = { name: 'QA new class', level: 2, yearId: 'untrusted', teacherIds: ['other'] };
  assert.equal((await call('s','POST','/teacher/classes',body)).status,403);
  assert.equal((await call('t','POST','/teacher/classes',{...body,level:1.5})).status,400);
  const made = await call('t','POST','/teacher/classes',body);
  assert.equal(made.status,200); assert.equal(made.yearId,setup.year.id);
  const me = await call('t','GET','/me');
  assert.deepEqual(made.teacherIds,[me.user?.id ?? me.id]);
  assert.equal((await call('t2','GET',`/teacher/classes/${made.id}`)).status,404);
  assert.equal((await call('t2','POST','/teacher/classes',{...body,name:'qa NEW CLASS'})).status,409);
  const newStudent = await call('t','POST',`/teacher/classes/${made.id}/students`,{name:'Directory QA',email:'directory@example.test',rollNo:'DIR-001'});
  assert.equal(newStudent.status,200);
  const directory = (await call('t','GET','/teacher/students')).list;
  const group = directory.find(c=>c.id===made.id);
  assert.equal(group.students[0].email,'directory@example.test');
  assert.equal(group.students[0].classId,made.id);
  assert.equal(group.students[0].password,undefined);
  assert.equal(group.students[0].authId,undefined);
  assert.ok(!(await call('t2','GET','/teacher/students')).list.some(c=>c.id===made.id));
  assert.equal((await call('s','GET','/teacher/students')).status,403);
  await call('admin','DELETE',`/admin/users/${newStudent.id}`);
  await call('admin','DELETE',`/admin/classes/${made.id}`);
});

test('student self-registration stays inactive until the assigned teacher approves', async () => {
  const options = (await call(null,'GET','/auth/registration-classes')).list;
  assert.ok(options.length > 0);
  assert.ok(options.every(c => !c.teacherIds && !c.students));
  const teacherClasses=(await call('t','GET','/teacher/classes')).list;
  const cls=teacherClasses.find(c=>c.level===1);
  const data={name:'Self Registered QA',email:'signup-qa@example.test',rollNo:'SELF-QA',classId:cls.id,password:'synthetic-password',role:'admin',active:true,enrollmentStatus:'approved'};
  assert.equal((await call(null,'POST','/auth/student-signup',{...data,classId:'invalid'})).status,400);
  assert.equal((await call(null,'POST','/auth/student-signup',data)).status,200);
  assert.ok([401,403].includes((await login('newsignup',data.email,data.password)).status));
  assert.equal((await call('newsignup','GET','/student/assignments')).status,401);
  const pending=(await call('t','GET','/teacher/enrollments')).list.find(u=>u.email===data.email);
  assert.ok(pending);assert.equal(pending.classId,cls.id);assert.equal(pending.password,undefined);
  const student=await mod.store.db.get('users',pending.id);
  assert.equal(student.role,'student');assert.equal(student.active,false);assert.equal(student.enrollmentStatus,'pending');
  const collision = await call(null,'POST','/auth/student-signup',{...data,email:'other-qa@example.test',rollNo:'self-qa'});
  assert.equal(collision.status,409);
  assert.match(collision.error,/roll number already exists in the selected class/i);
  assert.ok(!collision.error.includes(data.email));
  const otherClass = options.find(c=>c.id!==cls.id && teacherClasses.some(tc=>tc.id===c.id));
  const other = {...data,email:'second-class-qa@example.test',classId:otherClass.id,rollNo:'self-qa'};
  // Same roll number is valid in another class; email is still globally unique.
  const emailCollision = await call(null,'POST','/auth/student-signup',{...other,email:data.email});
  assert.equal(emailCollision.status,409);
  assert.match(emailCollision.error,/email cannot be used/i);
  assert.ok(!emailCollision.error.includes(data.email));
  assert.equal((await call(null,'POST','/auth/student-signup',other)).status,200);
  const otherPending=(await call('t','GET','/teacher/enrollments')).list.find(u=>u.email===other.email);
  assert.equal(otherPending.classId,otherClass.id);
  assert.equal(otherPending.rollNo,pending.rollNo);
  assert.ok(!(await call('admin','GET','/admin/enrollments')).list.some(x=>x.id===pending.id));
  assert.equal((await call('admin','POST',`/admin/enrollments/${pending.id}`,{decision:'approve'})).status,404);
  assert.ok(!(await call('t2','GET','/teacher/enrollments')).list.some(x=>x.id===pending.id));
  assert.equal((await call('t2','POST',`/teacher/enrollments/${pending.id}`,{decision:'approve'})).status,404);
  assert.equal((await call('s','POST',`/teacher/enrollments/${pending.id}`,{decision:'approve'})).status,403);
  assert.equal((await call('admin','PUT',`/admin/users/${pending.id}`,{...data,active:true})).status,409);
  assert.equal((await call('t','POST',`/teacher/enrollments/${pending.id}`,{decision:'approve'})).status,200);
  assert.equal((await login('newsignup',data.email,data.password)).status,200);
  assert.equal((await call('t','POST',`/teacher/enrollments/${otherPending.id}`,{decision:'approve'})).status,200);
  assert.equal((await login('otherClassSignup',other.email,other.password)).status,200);
  // Manual creation and editing use the same class-scoped rule.
  const manual = await call('admin','POST','/admin/users',{...data,role:'student',email:'manual-scope-qa@example.test',rollNo:'scope-qa',classId:cls.id});
  assert.equal(manual.status,200);
  const manualOther = await call('admin','POST','/admin/users',{...data,role:'student',email:'manual-other-scope-qa@example.test',rollNo:'SCOPE-QA',classId:otherClass.id});
  assert.equal(manualOther.status,200);
  assert.equal((await call('admin','PUT',`/admin/users/${manualOther.id}`,{...data,email:'manual-other-scope-qa@example.test',rollNo:'scope-qa',classId:cls.id})).status,409);
  assert.equal((await call('t','PUT',`/teacher/classes/${cls.id}/students/${manual.id}`,{name:'QA edited',rollNo:data.rollNo})).status,409);
  await call('admin','DELETE',`/admin/users/${manual.id}`);
  await call('admin','DELETE',`/admin/users/${manualOther.id}`);
  assert.equal((await call('newsignup','GET','/student/assignments')).status,200);
  assert.equal((await call('newsignup','GET','/teacher/classes')).status,403);
  assert.equal((await call('t','POST',`/teacher/enrollments/${pending.id}`,{decision:'reject'})).status,409);
  const decline={...data,email:'decline-qa@example.test',rollNo:'DECLINE-QA'};
  assert.equal((await call(null,'POST','/auth/student-signup',decline)).status,200);
  const rejected=(await call('t','GET','/teacher/enrollments')).list.find(u=>u.email===decline.email);
  assert.equal((await call('t','POST',`/teacher/enrollments/${rejected.id}`,{decision:'reject'})).status,200);
  assert.ok([401,403].includes((await login('decline',decline.email,decline.password)).status));
  await call('admin','DELETE',`/admin/users/${pending.id}`);
  await call('admin','DELETE',`/admin/users/${otherPending.id}`);
  await call('admin','DELETE',`/admin/users/${rejected.id}`);
});

test('teacher self-registration requires admin approval; roles cannot approve each other', async () => {
  const [cls]=(await call('t','GET','/teacher/classes')).list;
  const setup=await call('t','GET','/teacher/class-setup');
  const data={name:'Teacher QA',email:'teacher-signup-qa@example.test',department:'Computing',password:'synthetic-password',
    role:'admin',active:true,classId:cls.id,teacherIds:[cls.id],enrollmentStatus:'approved'};
  assert.equal((await call(null,'POST','/auth/teacher-signup',{...data,department:''})).status,400);
  assert.equal((await call(null,'POST','/auth/teacher-signup',data)).status,200);
  assert.ok([401,403].includes((await login('pendingTeacher',data.email,data.password)).status));
  const pending=(await call('admin','GET','/admin/enrollments')).list.find(u=>u.email===data.email);
  assert.ok(pending); assert.equal(pending.department,data.department); assert.equal(pending.password,undefined);
  const profile=await mod.store.db.get('users',pending.id);
  assert.equal(profile.role,'teacher'); assert.equal(profile.active,false); assert.equal(profile.enrollmentStatus,'pending');
  assert.equal(profile.classId,undefined);
  assert.ok(!(await call('t','GET','/teacher/enrollments')).list.some(u=>u.id===pending.id));
  assert.equal((await call('t','POST',`/teacher/enrollments/${pending.id}`,{decision:'approve'})).status,404);
  assert.equal((await call('s','POST',`/admin/enrollments/${pending.id}`,{decision:'approve'})).status,403);
  assert.equal((await call('admin','PUT',`/admin/users/${pending.id}`,{...data,active:true})).status,409);
  assert.equal((await call('admin','POST','/admin/classes',{name:'Pending teacher blocked',level:1,yearId:setup.year.id,teacherIds:[pending.id]})).status,400);
  assert.equal((await call('admin','POST','/admin/subjects',{name:'Blocked',code:'BLOCK',classId:cls.id,teacherId:pending.id})).status,400);
  assert.equal((await call('admin','POST',`/admin/enrollments/${pending.id}`,{decision:'approve'})).status,200);
  const signed=await login('approvedTeacher',data.email,data.password);
  assert.equal(signed.status,200); assert.equal(signed.user.role,'teacher');
  assert.equal((await call('approvedTeacher','GET','/teacher/classes')).list.length,0);
  assert.equal((await call('approvedTeacher','GET','/admin/overview')).status,403);
  assert.equal((await call('admin','POST',`/admin/enrollments/${pending.id}`,{decision:'reject'})).status,409);
  const declined={...data,email:'declined-teacher-qa@example.test'};
  assert.equal((await call(null,'POST','/auth/teacher-signup',declined)).status,200);
  const rejected=(await call('admin','GET','/admin/enrollments')).list.find(u=>u.email===declined.email);
  assert.equal((await call('admin','POST',`/admin/enrollments/${rejected.id}`,{decision:'reject'})).status,200);
  assert.ok([401,403].includes((await login('declinedTeacher',declined.email,declined.password)).status));
  await call('admin','DELETE',`/admin/users/${pending.id}`);
  await call('admin','DELETE',`/admin/users/${rejected.id}`);
});

test('registration safely handles database and native Auth duplicate conflicts', async () => {
  const db = mod.store.db;
  const {registerStudent,openClasses}=await import('../src/services/enrollment.js');
  const [cls]=await openClasses();
  const data={name:'Conflict QA',email:'conflict-qa@example.test',rollNo:'CONFLICT-QA',classId:cls.id,password:'synthetic-password'};
  const origInsert=db.insert, origCreatePendingLogin=db.createPendingLogin;
  try {
    db.insert=async()=>{throw Object.assign(new Error('sensitive DB detail'),{code:'23505'});};
    await assert.rejects(()=>registerStudent(data),e=>e.status===409 && /email cannot be used/i.test(e.message) && !e.message.includes('sensitive'));
    db.insert=origInsert;
    db.createPendingLogin=async()=>{throw Object.assign(new Error('sensitive Auth detail'),{code:'email_exists'});};
    await assert.rejects(()=>registerStudent(data),e=>e.status===409 && /email cannot be used/i.test(e.message) && !e.message.includes('sensitive'));
    assert.equal((await db.list('users',{email:data.email})).length,0);
    db.createPendingLogin=async()=>{throw Object.assign(new Error('sensitive password detail'),{code:'weak_password'});};
    await assert.rejects(()=>registerStudent(data),e=>e.status===400 && /stronger NexusAssign password/.test(e.message) && !e.message.includes('sensitive'));
    assert.equal((await db.list('users',{email:data.email})).length,0);
    db.createPendingLogin=async()=>{throw Object.assign(new Error('sensitive email detail'),{code:'email_address_invalid'});};
    await assert.rejects(()=>registerStudent(data),e=>e.status===400 && /valid email address/.test(e.message) && !e.message.includes('sensitive'));
    assert.equal((await db.list('users',{email:data.email})).length,0);
  } finally {
    db.insert=origInsert;
    db.createPendingLogin=origCreatePendingLogin;
  }
});

test('demo analysis flags the copied essay and the shared handwriting, and nothing else', async () => {
  const pairs = (await call('t', 'GET', '/teacher/pairs')).list;
  const seen = pairs.map((p) => [[p.a.name, p.b.name].sort().join('+'), p.reasons.join()]).sort();
  assert.deepEqual(seen, [['Arjun Sharma+Simran Kaur', 'similar_handwriting'], ['Harpreet Singh+Simran Kaur', 'copied_text']]);
  const text = pairs.find((p) => p.reasons.includes('copied_text'));
  const d = await call('t', 'GET', `/teacher/pairs/${text.id}`);
  assert.ok(d.sideA.ranges.length && d.sideB.ranges.length);
  assert.equal((await call('t2', 'GET', `/teacher/pairs/${text.id}`)).status, 404);
  assert.equal((await call('t', 'PUT', `/teacher/pairs/${text.id}`, { status: 'confirmed', note: 'Spoke to both.' })).status, 200);
  const again = await call('t', 'POST', `/teacher/assignments/${text.assignmentId}/analyze`);
  assert.equal(again.pairs[0].status, 'confirmed'); // decision survives a re-run
});

// Build two distinct valid PDFs containing the same wording, without using
// real students' documents or relying on an external PDF generator.
function samplePdf(text, label) {
  const contents = `BT /F1 9 Tf 20 760 Td (${text}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 1200 800] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${Buffer.byteLength(contents)} >>\nstream\n${contents}\nendstream`,
    `<< /Title (${label}) >>`
  ];
  let pdf = '%PDF-1.4\n'; const offsets = [0];
  for (const [i, obj] of objects.entries()) { offsets.push(Buffer.byteLength(pdf)); pdf += `${i+1} 0 obj\n${obj}\nendobj\n`; }
  const start = Buffer.byteLength(pdf);
  return pdf + `xref\n0 ${offsets.length}\n0000000000 65535 f \n` + offsets.slice(1).map(x=>`${String(x).padStart(10,'0')} 00000 n \n`).join('') + `trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${start}\n%%EOF`;
}

test('distinct PDFs show matching text, current students and file details; stale review is blocked', async () => {
  const cls = (await call('t','GET','/teacher/classes')).list[1];
  const form = { subjectId: cls.subjects[0].id, title:'PDF comparison QA', instructions:'Explain the topic.', dueAt:ahead(48*H), maxMarks:20, graceHours:0, acceptLate:false, penaltyPerDay:0,maxPenaltyPct:0,allowedTypes:['pdf'] };
  const made = await call('t','POST','/teacher/assignments',form,[]);
  assert.equal(made.status,200);
  const words = 'The database index improves search performance by organizing entries into a structure that reduces unnecessary reads and lets a query locate matching rows without scanning every record in the relation when a suitable indexed column is used.';
  const first = samplePdf(words, 'PDF A'), second = samplePdf(words, 'PDF B');
  assert.notEqual(first,second);
  assert.equal((await call('s','POST',`/student/assignments/${made.id}/submit`,{},[['first.pdf',first]])).status,200);
  assert.equal((await call('s2','POST',`/student/assignments/${made.id}/submit`,{},[['second.pdf',second]])).status,200);
  await mod.sim.idle();
  const scan = await call('t','GET',`/teacher/assignments/${made.id}/pairs`);
  assert.equal(scan.pending,false);
  assert.equal(scan.submissions,2);
  assert.equal(scan.pairs.length,1);
  const pair = scan.pairs[0];
  assert.ok(pair.reasons.includes('copied_text'));
  assert.ok(!pair.reasons.includes('identical_file'));
  const detail = await call('t','GET',`/teacher/pairs/${pair.id}`);
  assert.ok(detail.a.name && detail.b.name && detail.a.rollNo && detail.b.rollNo);
  assert.deepEqual([detail.sideA.files[0].name,detail.sideB.files[0].name].sort(),['first.pdf','second.pdf']);
  assert.ok(detail.sideA.ranges.length && detail.sideB.ranges.length);
  assert.equal((await call('s','GET',`/teacher/pairs/${pair.id}`)).status,403);
  const uid = (await call('s','GET','/me')).id;
  const sub = await mod.store.db.get('submissions',`${made.id}_${uid}`);
  await mod.store.db.update('submissions',sub.id,{version:sub.version+1});
  const stale = await call('t','GET',`/teacher/assignments/${made.id}/pairs`);
  assert.equal(stale.pending,true); assert.deepEqual(stale.pairs,[]);
  assert.equal((await call('t','PUT',`/teacher/pairs/${pair.id}`,{status:'confirmed'})).status,409);
  assert.equal((await call('t','GET',`/teacher/pairs/${pair.id}`)).status,409);
  const checked = await call('t','POST',`/teacher/assignments/${made.id}/analyze`);
  assert.equal(checked.pending,false); assert.equal(checked.pairs[0].status,'open');
  await call('t','DELETE',`/teacher/assignments/${made.id}`);
});

test('failed assignment update preserves original references and cleans staged files', async () => {
  const cls = (await call('t','GET','/teacher/classes')).list[1];
  const form = { subjectId: cls.subjects[0].id, title:'Atomic reference QA', instructions:'Explain the topic.', dueAt:ahead(48*H), maxMarks:20, graceHours:0, acceptLate:false, penaltyPerDay:0,maxPenaltyPct:0,allowedTypes:['txt'] };
  const made = await call('t','POST','/teacher/assignments',form,[['original.txt','original reference']]);
  const before = await mod.store.db.get('assignments',made.id);
  const update = mod.store.db.update;
  mod.store.db.update = async function(table,id,patch) {
    if (table === 'assignments' && id === made.id) throw Error('synthetic commit failure');
    return update.call(this,table,id,patch);
  };
  try {
    assert.equal((await call('t','PUT',`/teacher/assignments/${made.id}`,{...form,keepFiles:[]},[['replacement.txt','new reference']])).status,500);
  } finally { mod.store.db.update = update; }
  const after = await mod.store.db.get('assignments',made.id);
  assert.deepEqual(after.files,before.files);
  assert.equal((await mod.store.db.getFile(before.files[0].id)).toString(),'original reference');
  assert.equal((await mod.store.db.list('files',{assignmentId:made.id})).length,1);
  const malformed = new FormData(); malformed.set('data','null');
  const response = await fetch(base + `/teacher/assignments/${made.id}`, {method:'PUT',headers:{authorization:`Bearer ${tokens.t}`},body:malformed});
  assert.equal(response.status,400);
  await call('t','DELETE',`/teacher/assignments/${made.id}`);
});

test('full assignment life cycle', async () => {
  const classes = (await call('t', 'GET', '/teacher/classes')).list;
  assert.deepEqual(classes.map((c) => c.level), [1, 2, 3]);
  const subject = classes[1].subjects[0];
  assert.ok((await call('t', 'GET', `/teacher/classes/${classes[1].id}`)).yearName);
  const form = { subjectId: subject.id, title: 'Joins', instructions: 'Explain joins.', dueAt: ahead(48 * H), maxMarks: 20, graceHours: 2, acceptLate: true, penaltyPerDay: 10, maxPenaltyPct: 50, allowedTypes: ['txt', 'pdf'] };
  assert.equal((await call('t2', 'POST', '/teacher/assignments', form, [])).status, 404); // not their subject
  assert.equal((await call('t', 'POST', '/teacher/assignments', { ...form, dueAt: ago(H) }, [])).status, 400);
  const { id } = await call('t', 'POST', '/teacher/assignments', form, [['notes – ਨੋਟ.txt', 'Reference notes about joins']]);
  const seen = await call('s', 'GET', `/student/assignments/${id}`);
  assert.equal(seen.state, 'pending'); assert.equal(seen.files[0].name, 'notes – ਨੋਟ.txt'); assert.equal(seen.analysis, undefined);
  assert.equal((await call('other', 'GET', `/student/assignments/${id}`)).status, 404); // other class
  // reference download
  const link = await call('s', 'POST', `/files/${seen.files[0].id}/link`, {});
  assert.equal(await (await fetch(base.replace('/api', '') + link.url)).text(), 'Reference notes about joins');
  assert.equal((await call('other', 'POST', `/files/${seen.files[0].id}/link`, {})).status, 404);
  // reminders: nothing 48 h ahead, one each inside 24 h, never twice
  await mod.rem.runReminders(); const at = Date.now() + 30 * H;
  assert.ok((await mod.rem.runReminders(at)) >= 6); assert.equal(await mod.rem.runReminders(at), 0);
  // extension
  assert.equal((await call('s', 'POST', `/student/assignments/${id}/extension`, { requestedDueAt: ahead(24 * H), reason: 'I have been unwell.' })).status, 400);
  assert.equal((await call('s', 'POST', `/student/assignments/${id}/extension`, { requestedDueAt: ahead(96 * H), reason: 'I have been unwell.' })).status, 200);
  assert.equal((await call('s', 'POST', `/student/assignments/${id}/extension`, { requestedDueAt: ahead(99 * H), reason: 'I have been unwell.' })).status, 409);
  const e = (await call('t', 'GET', '/teacher/extensions')).list.find((x) => x.assignmentId === id);
  assert.equal((await call('t2', 'POST', `/teacher/extensions/${e.id}`, { approve: true, newDueAt: ahead(96 * H) })).status, 404);
  assert.equal((await call('t', 'POST', `/teacher/extensions/${e.id}`, { approve: true, newDueAt: ahead(96 * H) })).status, 200);
  assert.equal((await call('s', 'GET', `/student/assignments/${id}`)).extended, true);
  // submit
  const essay = 'An inner join returns only the rows that match in both tables while a left join keeps every row of the left table and fills the missing columns with null values so that nothing is lost from the first relation in the query.';
  assert.equal((await call('s', 'POST', `/student/assignments/${id}/submit`, {}, [['a.docx', 'x']])).status, 400);
  assert.equal((await call('s', 'POST', `/student/assignments/${id}/submit`, {}, [['a.exe', 'x']])).status, 400);
  assert.equal((await call('s', 'POST', `/student/assignments/${id}/submit`, {}, [])).status, 400);
  assert.equal((await call('s', 'POST', `/student/assignments/${id}/submit`, { comment: 'Done' }, [['joins.txt', essay]])).status, 200);
  assert.equal((await call('s2', 'POST', `/student/assignments/${id}/submit`, {}, [['mine.txt', essay], ['broken.pdf', 'not a pdf']])).status, 200);
  await mod.sim.idle();
  const pairs = (await call('t', 'GET', `/teacher/assignments/${id}/pairs`)).pairs;
  assert.deepEqual([pairs.length, pairs[0].reasons.includes('identical_file'), pairs[0].duplicate], [1, true, 1]);
  // late submission: move this student's work two days past the class grace period
  await mod.store.db.update('assignments', id, { dueAt: ago(28 * H) });
  const row = (await call('t', 'GET', `/teacher/assignments/${id}`)).roster.find((x) => x.name === 'Simran Kaur');
  assert.deepEqual([row.timing, row.daysLate, row.penaltyPct], ['late', 2, 20]);
  const submittedFile = row.submission.files[0];
  assert.ok(submittedFile.id);
  const teacherLink = await call('t','POST',`/files/${submittedFile.id}/link`,{inline:true});
  assert.equal(teacherLink.status,200);
  const opened = await fetch(base.replace('/api','')+teacherLink.url);
  assert.equal(opened.status,200); assert.ok((await opened.arrayBuffer()).byteLength>0);
  assert.equal((await call('t2','POST',`/files/${submittedFile.id}/link`,{inline:true})).status,404);
  assert.equal((await call('other','POST',`/files/${submittedFile.id}/link`,{inline:true})).status,404);

  const own = (await call('t', 'GET', `/teacher/assignments/${id}`)).roster.find((x) => x.name === 'Harpreet Singh');
  assert.equal(own.timing, 'on_time'); // protected by the extension
  // grade
  assert.equal((await call('t', 'PUT', `/teacher/submissions/${row.submission.id}/grade`, { version: 1, marks: 25 })).status, 400);
  assert.equal((await call('t', 'PUT', `/teacher/submissions/${row.submission.id}/grade`, { version: 9, marks: 10 })).status, 409);
  assert.equal((await call('t2', 'PUT', `/teacher/submissions/${row.submission.id}/grade`, { version: 1, marks: 10 })).status, 404);
  assert.equal((await call('t', 'PUT', `/teacher/submissions/${row.submission.id}/grade`, { version: 1, marks: 15, feedback: '=cmd()' })).status, 200);
  const got = await call('s2', 'GET', `/student/assignments/${id}`);
  assert.deepEqual([got.state, got.submission.marks, got.submission.final], ['graded', 15, 12]);
  assert.equal((await call('s2', 'POST', `/student/assignments/${id}/submit`, {}, [['b.txt', 'x']])).status, 409);
  // exports
  const x = await call('t', 'POST', `/teacher/assignments/${id}/export`, { kind: 'csv' });
  const sheet = await (await fetch(base.replace('/api', '') + x.url)).text();
  assert.match(sheet, /Simran Kaur.*15,20,12,'=cmd\(\)/);
  const z = await call('t', 'POST', `/teacher/assignments/${id}/export`, { kind: 'zip' });
  const zip = Buffer.from(await (await fetch(base.replace('/api', '') + z.url)).arrayBuffer());
  assert.equal(zip.subarray(0, 2).toString(), 'PK');
  // closed
  await call('t', 'PUT', `/teacher/assignments/${id}`, { ...form, dueAt: ago(28 * H), acceptLate: false, keepFiles: [] }, []);
  await login('k', 'karan.malhotra@nexus.edu');
  assert.equal((await call('k', 'POST', `/student/assignments/${id}/submit`, {}, [['b.txt', 'x']])).status, 403);
  assert.equal((await call('t', 'DELETE', `/teacher/assignments/${id}`)).status, 200);
  assert.equal((await mod.store.db.list('submissions', { assignmentId: id })).length, 0);
});

test('changing a password signs out other sessions', async () => {
  tokens.old = tokens.other;
  assert.equal((await call('other', 'POST', '/me/password', { current: 'wrong', next: 'newpass123' })).status, 400);
  const r = await call('other', 'POST', '/me/password', { current: 'demo1234', next: 'newpass123' });
  assert.equal(r.status, 200);
  assert.equal((await call('old', 'GET', '/me')).status, 401);
  assert.equal((await login('other', 'tanvi.arora@nexus.edu', 'newpass123')).status, 200);
});

test('teachers can enroll only students in their own active classes', async () => {
  const [cls] = (await call('t', 'GET', '/teacher/classes')).list;
  const path = `/teacher/classes/${cls.id}/students`;
  const data = { name: 'Test Student', rollNo: 'ENROLL01', email: 'NewStudent@nexus.edu' };
  assert.equal((await call('s', 'POST', path, data)).status, 403);
  assert.equal((await call('t2', 'POST', path, data)).status, 404);
  const year = await mod.store.db.insert('years', { name: 'Archived', active: false });
  const inactive = await mod.store.db.insert('classes', { yearId: year.id, teacherIds: cls.teacherIds });
  assert.equal((await call('t', 'POST', `/teacher/classes/${inactive.id}/students`, data)).status, 409);
  const bad = await call('t', 'POST', path, { ...data, password: 'short' });
  assert.equal(bad.status, 400);
  assert.match(bad.error, /8 to 100/);
  const created = await call('t', 'POST', path, { ...data, role: 'admin', active: false, classId: inactive.id });
  assert.equal(created.status, 200);
  assert.ok(created.password.length >= 12);
  const { user } = await login('new', created.email, created.password);
  assert.equal(user.role, 'student');
  assert.equal(user.className, cls.name);
  const roster = (await call('t', 'GET', `/teacher/classes/${cls.id}`)).students;
  const row = roster.find((r) => r.id === created.id);
  assert.equal(row.email, 'newstudent@nexus.edu');
  assert.equal(row.password, undefined);
  assert.equal((await mod.store.db.get('users', created.id)).password, undefined);
  assert.match((await call('t', 'POST', path, data)).error, /email|newstudent@nexus.edu/i);
  const other = { ...data, email: 'another@nexus.edu', password: 'Custom-password7' };
  assert.match((await call('t', 'POST', path, other)).error, /roll number/i);
  const second = await call('t', 'POST', path, { ...other, rollNo: 'ENROLL02' });
  assert.equal(second.password, other.password);
  assert.equal((await login('another', other.email, other.password)).status, 200);
});

test('parallel native session verification still requires the linked active profile and signed session version', async () => {
  const db = mod.store.db;
  const user = (await db.list('users',{email:'teacher@nexus.edu'}))[0];
  const orig = user.authId ?? null;
  const {makeToken} = await import('../src/auth.js');
  await db.update('users', user.id, {authId:'test-auth-link'});
  let checks = 0;
  db.verifyTokenSession = async p => { checks++; return p.authId === 'test-auth-link' || p.authId === 'other-auth-link'; };
  try {
    tokens.parallel = makeToken({uid:user.id,v:user.sessionV||0,authId:'test-auth-link'},60);
    assert.equal((await call('parallel','GET','/me')).status,200);
    tokens.parallel = makeToken({uid:user.id,v:user.sessionV||0,authId:'other-auth-link'},60);
    assert.equal((await call('parallel','GET','/me')).status,401);
    tokens.parallel = makeToken({uid:user.id,v:(user.sessionV||0)+1,authId:'test-auth-link'},60);
    assert.equal((await call('parallel','GET','/me')).status,401);
    tokens.parallel = makeToken({uid:user.id,v:user.sessionV||0,authId:'banned'},60);
    assert.equal((await call('parallel','GET','/me')).status,401);
    assert.equal(checks,4);
  } finally { delete db.verifyTokenSession; await db.update('users',user.id,{authId:orig}); }
});
