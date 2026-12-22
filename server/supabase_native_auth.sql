-- Supabase Auth cutover: durable profiles, native credentials, no plaintext or
-- password hashes in application tables. Existing academic data is preserved.
begin;
alter table public.users add column if not exists authid uuid references auth.users(id) on delete set null;
create unique index if not exists idx_nexus_users_authid on public.users(authid) where authid is not null;
-- Binding is performed by the project owner in the SQL editor after creating
-- a native Auth user. No browser or untrusted request can assign roles.
revoke all on table public.users from public, anon, authenticated;
grant select,insert,update,delete on table public.users to service_role;
alter table public.users enable row level security;
-- Stop the obsolete, placeholder-only custom login repair from being called.
revoke all on table public._logins from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
