-- User presence: tracks the current page/post/thread each user is viewing.
-- Row per user (upserted); TTL enforced by the query (last_seen_at within N seconds).
create table public.user_active_views (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  page_path text not null,
  page_label text,
  context jsonb not null default '{}'::jsonb,
  last_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.user_active_views is
  'Live presence: one row per authenticated user, upserted on route change / heartbeat. '
  'context may include post_id, profile_id, question_id for granular grouping.';

create index user_active_views_last_seen_at_idx on public.user_active_views (last_seen_at desc);
create index user_active_views_page_path_last_seen_idx on public.user_active_views (page_path, last_seen_at desc);

create trigger user_active_views_updated_at
before update on public.user_active_views
for each row execute function public.set_updated_at();

alter table public.user_active_views enable row level security;

-- Users can upsert their own row
create policy user_active_views_self_upsert on public.user_active_views
for all to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

-- Admins can read all rows (for the presence dashboard)
create policy user_active_views_admin_select on public.user_active_views
for select to authenticated
using (public.is_admin());
