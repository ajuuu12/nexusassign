import { db } from '../store/index.js';
import { fail, str, email, password } from '../http.js';

// Roll numbers identify a student within a class, not across the college.
// Keep inactive/pending records reserved until resolved, but allow a rejected
// enrollment's roll to be used by a different, legitimate applicant.
export async function studentRollExists(classId, rollNo, exceptId) {
  const normalized = rollNo.trim().toUpperCase();
  const rows = await db.list('users', { role: 'student', classId: classId ?? null });
  return rows.some(u => u.id !== exceptId && u.enrollmentStatus !== 'rejected' &&
    u.rollNo?.trim().toUpperCase() === normalized);
}
const rollConflict = () => fail(409, 'This roll number already exists in the selected class. Check your roll number or contact your teacher.');
// Identify the email field without exposing account identity or approval status.
const emailConflict = () => fail(409, 'This email cannot be used to register. If you already have an account or pending request, contact your teacher or sign in if approved.');
const duplicateEmail = err => ['23505','email_exists','user_already_exists','auth/email-already-exists'].includes(err?.code);

export const registrationAvailable = () => db.supportsRegistration === true;
export async function openClasses() {
  if (!registrationAvailable()) return [];
  const [yearRows, classes] = await Promise.all([db.list('years',{active:true}),db.list('classes')]);
  const years = new Map(yearRows.map(y=>[y.id,y]));
  return classes.filter(c=>years.has(c.yearId)).map(c=>({id:c.id,name:c.name,level:c.level,yearName:years.get(c.yearId).name}))
    .sort((a,b)=>a.level-b.level || a.name.localeCompare(b.name));
}
export async function registerStudent(body) {
  if (!registrationAvailable()) throw fail(503,'Student registration is not configured yet. Ask your administrator.');
  const name = str(body?.name,'Full name',{max:80});
  const mail = email(body?.email), pass = password(body?.password);
  const rollNo = str(body?.rollNo,'Roll number',{max:30}).toUpperCase();
  const cls = (await openClasses()).find(c=>c.id===body?.classId);
  if (!cls) throw fail(400,'Choose an active class.');
  const [existing, rollTaken] = await Promise.all([
    db.list('users',{email:mail}), studentRollExists(cls.id,rollNo),
  ]);
  if (rollTaken) throw rollConflict();
  if (existing.length) throw emailConflict();
  let u;
  try {
    u = await db.insert('users',{name,email:mail,rollNo,classId:cls.id,role:'student',active:false,enrollmentStatus:'pending',sessionV:0,createdAt:new Date().toISOString()});
  } catch (err) {
    // A simultaneous request can hit the database's unique email constraint.
    if (duplicateEmail(err)) throw emailConflict();
    throw err;
  }
  try { await db.createPendingLogin(u.id,mail,pass); }
  catch (err) {
    // Only remove a known-new profile whose native login is demonstrably unlinked.
    const profile = await db.get('users',u.id).catch(()=>undefined);
    if (profile && !profile.authId) await db.remove('users',u.id);
    if (duplicateEmail(err)) throw emailConflict();
    if (err.code === 'weak_password') throw fail(400,'Choose a stronger NexusAssign password, with a mix of letters, numbers and symbols.');
    if (err.code === 'email_address_invalid') throw fail(400,'Enter a valid email address that you own.');
    throw err;
  }
  return {pending:true};
}
export async function pendingEnrollments(user) {
  if (!registrationAvailable()) return [];
  const [classRows, pending] = await Promise.all([db.list('classes'),db.list('users',{role:'student',enrollmentStatus:'pending',active:false})]);
  const classes = new Map(classRows.filter(c=>user.role==='admin'||c.teacherIds?.includes(user.id)).map(c=>[c.id,c]));
  return pending.filter(u=>classes.has(u.classId)).map(u=>({
    id:u.id,name:u.name,email:u.email,rollNo:u.rollNo,classId:u.classId,className:classes.get(u.classId).name,requestedAt:u.createdAt,
  }));
}
export async function decideEnrollment(user,id,decision) {
  if (!registrationAvailable()) throw fail(503,'Student registration is not configured.');
  if (!['approve','reject'].includes(decision)) throw fail(400,'Unknown enrollment decision.');
  const student = await db.get('users',id), cls = student && await db.get('classes',student.classId);
  if (!student || student.role!=='student'||!cls || (user.role!=='admin'&&!cls.teacherIds?.includes(user.id))) throw fail(404,'Enrollment request not found.');
  if (student.active || student.enrollmentStatus!=='pending') throw fail(409,'This request is no longer pending.');
  if (decision==='approve') {
    if (!(await db.get('years',cls.yearId))?.active) throw fail(409,'The class academic year is not active.');
    if (await studentRollExists(cls.id,student.rollNo,student.id)) throw fail(409,'This roll number is already in use in this class. Resolve the conflicting enrollment first.');
    await db.approvePendingLogin(student);
  }
  if (!(await db.commitEnrollmentDecision(student.id,{enrollmentStatus:decision==='approve'?'approved':'rejected',active:decision==='approve',sessionV:(student.sessionV||0)+1}))) throw fail(409,'Another reviewer has already decided this request. Refresh the list.');
  return {ok:true};
}
