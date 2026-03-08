drop policy if exists profiles_select_self_or_admin on public.profiles;
create policy profiles_authenticated_read on public.profiles
for select to authenticated
using (true);

drop policy if exists user_allocations_select_self_or_admin on public.user_allocations;
create policy user_allocations_authenticated_read on public.user_allocations
for select to authenticated
using (true);
