-- Additive migration; existing accounts remain unchanged.
alter table public.users add column if not exists enrollmentstatus text
  check (enrollmentstatus in ('pending','approved','rejected') and (enrollmentstatus = 'approved' or active is false));
create index if not exists nexusassign_pending_enrollment_idx
  on public.users (classid) where enrollmentstatus = 'pending';
