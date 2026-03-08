-- Allow adding admin by email before the user has signed in.
-- When they first log in, auth0-callback will grant admin if email is in this table.

create table if not exists public.pending_admin_emails (
  email text primary key,
  created_at timestamptz not null default now(),
  created_by uuid references public.profiles(id) on delete set null
);

comment on table public.pending_admin_emails is 'Emails designated as admin before first login; cleared when user signs in and role is granted.';

alter table public.pending_admin_emails enable row level security;

create policy pending_admin_emails_admin_only on public.pending_admin_emails
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Prevent duplicate emails (different case)
create unique index pending_admin_emails_email_lower_key on public.pending_admin_emails (lower(email));
