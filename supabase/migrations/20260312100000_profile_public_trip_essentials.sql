-- Public profile surface for traveler directory content.
-- Keeps private profile rows locked down while exposing a curated subset
-- needed by the profile page for other authenticated travelers.

create table if not exists public.profile_public_details (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  display_name text,
  avatar_url text,
  trip_essentials_markdown text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.sync_profile_public_details()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profile_public_details (
    profile_id,
    display_name,
    avatar_url,
    created_at,
    updated_at
  )
  values (
    new.id,
    new.display_name,
    new.avatar_url,
    coalesce(new.created_at, now()),
    now()
  )
  on conflict (profile_id) do update
    set display_name = excluded.display_name,
        avatar_url = excluded.avatar_url,
        updated_at = now();

  return new;
end;
$$;

insert into public.profile_public_details (
  profile_id,
  display_name,
  avatar_url,
  created_at,
  updated_at
)
select
  id,
  display_name,
  avatar_url,
  created_at,
  now()
from public.profiles
on conflict (profile_id) do update
  set display_name = excluded.display_name,
      avatar_url = excluded.avatar_url,
      updated_at = now();

drop trigger if exists profile_public_details_updated_at on public.profile_public_details;
create trigger profile_public_details_updated_at
before update on public.profile_public_details
for each row execute function public.set_updated_at();

drop trigger if exists profiles_sync_profile_public_details on public.profiles;
create trigger profiles_sync_profile_public_details
after insert or update of display_name, avatar_url on public.profiles
for each row execute function public.sync_profile_public_details();

alter table public.profile_public_details enable row level security;

drop policy if exists profile_public_details_authenticated_read on public.profile_public_details;
create policy profile_public_details_authenticated_read on public.profile_public_details
for select to authenticated
using (true);

drop policy if exists profile_public_details_admin_manage on public.profile_public_details;
create policy profile_public_details_admin_manage on public.profile_public_details
for all to authenticated
using (public.is_admin())
with check (public.is_admin());
