import { db } from '../store/index.js';
import { fail, str, email, password } from '../http.js';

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
  if ((await db.list('users',{email:mail})).length || (await db.list('users',{role:'student'})).some(u=>u.rollNo?.toUpperCase()===rollNo && (u.active || u.enrollmentStatus==='pending')))
    throw fail(409,'An existing account may already use these details. Ask your administrator.');
  const u = await db.insert('users',{name,email:mail,rollNo,classId:cls.id,role:'student',active:false,enrollmentStatus:'pending',sessionV:0,createdAt:new Date().toISOString()});
  try { await db.createPendingLogin(u.id,mail,pass); }
  catch (err) {
    // Only remove a known-new profile whose native login is demonstrably unlinked.
    const profile = await db.get('users',u.id).catch(()=>undefined);
    if (profile && !profile.authId) await db.remove('users',u.id);
    if (['email_exists','user_already_exists','auth/email-already-exists'].includes(err.code)) throw fail(409,'An existing account may already use these details. Ask your administrator.');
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
    if ((await db.list('users',{role:'student',active:true})).some(u=>u.id!==student.id&&u.rollNo?.toUpperCase()===student.rollNo?.toUpperCase())) throw fail(409,'This roll number belongs to an approved student.');
    await db.approvePendingLogin(student);
  }
  if (!(await db.commitEnrollmentDecision(student.id,{enrollmentStatus:decision==='approve'?'approved':'rejected',active:decision==='approve',sessionV:(student.sessionV||0)+1}))) throw fail(409,'Another reviewer has already decided this request. Refresh the list.');
  return {ok:true};
}
