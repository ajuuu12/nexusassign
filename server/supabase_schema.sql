-- Supabase schema for NexusAssign
-- Run this in the Supabase SQL Editor, then create a Storage bucket named `uploads`.
-- Set DATA_DRIVER=supabase in server/.env with SUPABASE_URL, SUPABASE_SERVICE_KEY, SUPABASE_BUCKET=uploads

create extension if not exists pgcrypto;

create table if not exists users (
  id text primary key,
  name text,
  email text unique,
  role text,
  active boolean default true,
  sessionV integer default 0,
  createdAt text,
  department text,
  rollNo text,
  classId text
);

create table if not exists years (
  id text primary key,
  name text,
  startsOn text,
  endsOn text,
  active boolean default false
);

create table if not exists classes (
  id text primary key,
  name text,
  level integer,
  yearId text,
  teacherIds text[] default '{}'
);

create table if not exists subjects (
  id text primary key,
  name text,
  code text,
  classId text,
  teacherId text
);

create table if not exists assignments (
  id text primary key,
  title text,
  instructions text,
  dueAt text,
  maxMarks integer default 20,
  graceHours integer default 0,
  acceptLate boolean default false,
  penaltyPerDay integer default 0,
  maxPenaltyPct integer default 0,
  allowedTypes text[] default '{}',
  subjectId text,
  classId text,
  teacherId text,
  files jsonb default '[]',
  analysis jsonb,
  createdAt text
);

create table if not exists submissions (
  id text primary key,
  assignmentId text,
  studentId text,
  files jsonb default '[]',
  comment text default '',
  submittedAt text,
  version integer default 1,
  marks integer,
  feedback text default '',
  waived boolean default false,
  gradedAt text
);

create table if not exists files (
  id text primary key,
  name text,
  ext text,
  size integer,
  sha text,
  at text,
  kind text,
  assignmentId text,
  ownerId text
);

create table if not exists features (
  id text primary key,
  version integer,
  error text
);

create table if not exists extensions (
  id text primary key,
  assignmentId text,
  studentId text,
  reason text,
  requestedDueAt text,
  status text default 'pending',
  newDueAt text,
  note text default '',
  at text,
  decidedAt text
);

create table if not exists notifications (
  id text primary key,
  userId text,
  title text,
  body text,
  kind text,
  link text,
  read boolean default false,
  at text
);

create table if not exists pairs (
  id text primary key,
  assignmentId text,
  a text,
  b text,
  status text,
  note text,
  reviewedAt text
);

create table if not exists reminders (
  id text primary key,
  at text
);

create table if not exists _logins (
  uid text primary key,
  salt text,
  hash text
);

-- Helpful indexes for the where-clauses the app uses
create index if not exists idx_users_email on users(email);
create index if not exists idx_users_role on users(role);
create index if not exists idx_users_classId on users(classId);
create index if not exists idx_classes_yearId on classes(yearId);
create index if not exists idx_subjects_classId on subjects(classId);
create index if not exists idx_subjects_teacherId on subjects(teacherId);
create index if not exists idx_assignments_teacherId on assignments(teacherId);
create index if not exists idx_assignments_subjectId on assignments(subjectId);
create index if not exists idx_assignments_classId on assignments(classId);
create index if not exists idx_submissions_assignmentId on submissions(assignmentId);
create index if not exists idx_submissions_studentId on submissions(studentId);
create index if not exists idx_files_assignmentId on files(assignmentId);
create index if not exists idx_extensions_assignmentId on extensions(assignmentId);
create index if not exists idx_extensions_studentId on extensions(studentId);
create index if not exists idx_notifications_userId on notifications(userId);
create index if not exists idx_pairs_assignmentId on pairs(assignmentId);

-- Storage bucket (run separately in the Storage UI or via API):
-- insert into storage.buckets (id, name, public) values ('uploads', 'uploads', false);
