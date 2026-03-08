-- Migration: Lijiang schema & RLS updates (plan implementation)
-- - Add dietary_notes to user_submissions
-- - Revert profiles and user_allocations RLS to select own or admin only
-- No seat_layout changes; no new tables.
--
-- RLS: Non-admins see only their own profile and user_allocations rows.
-- Admins see all via is_admin(). See docs/RLS.md for full explanation.

-- 1. user_submissions: add dietary_notes
alter table public.user_submissions
  add column if not exists dietary_notes text;

comment on column public.user_submissions.dietary_notes is 'Dietary restrictions or special requests from participant';

-- 2. RLS: revert profiles to select self or admin only
drop policy if exists profiles_authenticated_read on public.profiles;
create policy profiles_select_self_or_admin on public.profiles
for select to authenticated
using (id = auth.uid() or public.is_admin());

-- 3. RLS: revert user_allocations to select own or admin only
drop policy if exists user_allocations_authenticated_read on public.user_allocations;
create policy user_allocations_select_self_or_admin on public.user_allocations
for select to authenticated
using (user_id = auth.uid() or public.is_admin());
