do $$
begin
  if not exists (
    select 1
    from pg_type
    where typnamespace = 'public'::regnamespace
      and typname = 'content_format'
  ) then
    create type public.content_format as enum ('plain_text', 'mrkdwn');
  end if;
end
$$;

alter table public.posts
  add column if not exists content_format public.content_format not null default 'plain_text',
  add column if not exists announcement_severity public.announcement_severity not null default 'info',
  add column if not exists public_preview_enabled boolean not null default false;

update public.posts
set
  content_format = 'plain_text',
  announcement_severity = 'info',
  public_preview_enabled = false
where content_format is null
   or announcement_severity is null
   or public_preview_enabled is null;

update public.posts as p
set
  announcement_severity = coalesce(a.severity, p.announcement_severity),
  public_preview_enabled = coalesce(a.is_public, p.public_preview_enabled)
from public.announcements as a
where p.legacy_announcement_id = a.id;

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  handle text not null unique,
  name text not null,
  kind text not null default 'department',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint teams_kind_check check (kind in ('department', 'alias'))
);

create table if not exists public.team_memberships (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.teams(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint team_memberships_unique unique (team_id, profile_id)
);

create index if not exists team_memberships_profile_id_idx
on public.team_memberships (profile_id);

drop trigger if exists teams_updated_at on public.teams;
create trigger teams_updated_at
before update on public.teams
for each row execute function public.set_updated_at();

alter table public.teams enable row level security;
alter table public.team_memberships enable row level security;

drop policy if exists teams_authenticated_read on public.teams;
create policy teams_authenticated_read on public.teams
for select to authenticated
using (true);

drop policy if exists teams_admin_manage on public.teams;
create policy teams_admin_manage on public.teams
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists team_memberships_authenticated_read on public.team_memberships;
create policy team_memberships_authenticated_read on public.team_memberships
for select to authenticated
using (true);

drop policy if exists team_memberships_admin_manage on public.team_memberships;
create policy team_memberships_admin_manage on public.team_memberships
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

alter table public.announcements
  add column if not exists source_post_id uuid references public.posts(id) on delete cascade;

create unique index if not exists announcements_source_post_id_key
on public.announcements (source_post_id)
where source_post_id is not null;

drop policy if exists announcements_public_read on public.announcements;
drop policy if exists announcements_projected_read on public.announcements;
create policy announcements_projected_read on public.announcements
for select to anon, authenticated
using (is_public = true and source_post_id is not null);

insert into public.teams (slug, handle, name, kind)
values
  ('people-culture', 'people_culture', 'People & Culture', 'department'),
  ('bod-support', 'bod_support', 'BOD Support', 'department'),
  ('data-insights', 'data_insights', 'Data & Insights', 'department'),
  ('licensing', 'licensing', 'Licensing', 'department'),
  ('marketing', 'marketing', 'Marketing', 'department'),
  ('falas', 'falas', 'FALAS', 'department'),
  ('tech', 'tech', 'Tech', 'department'),
  ('game-liveops', 'game_liveops', 'Game - LiveOps', 'department'),
  ('game-coe', 'game_coe', 'Game - COE', 'department'),
  ('game-new-games', 'game_new_games', 'Game - New Games', 'department'),
  ('pc-comm', 'pc_comm', 'pc_comm', 'alias')
on conflict (slug) do update
set
  handle = excluded.handle,
  name = excluded.name,
  kind = excluded.kind,
  updated_at = now();

insert into public.team_memberships (team_id, profile_id)
select
  t.id,
  p.id
from public.teams as t
join public.profiles as p
  on lower(p.email) in (
    'ha.nguyen@amanotes.com',
    'vi.truong@amanotes.com',
    'hanh.lm@amanotes.com'
  )
where t.handle = 'pc_comm'
on conflict (team_id, profile_id) do nothing;

create or replace function public.sync_projected_announcement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.announcements
    where source_post_id = old.id;

    return old;
  end if;

  if new.post_type = 'announcement'
     and new.status = 'published'
     and new.is_pinned = true
     and new.public_preview_enabled = true then
    insert into public.announcements (
      id,
      source_post_id,
      title,
      content,
      severity,
      is_pinned,
      is_public,
      published_at,
      active_from,
      expires_at,
      created_at,
      updated_at,
      updated_by
    )
    values (
      new.id,
      new.id,
      coalesce(new.title, 'Announcement'),
      '',
      new.announcement_severity,
      true,
      true,
      coalesce(new.published_at, new.created_at, now()),
      coalesce(new.published_at, new.created_at, now()),
      null,
      coalesce(new.created_at, now()),
      now(),
      new.author_id
    )
    on conflict (source_post_id) do update set
      title = excluded.title,
      content = excluded.content,
      severity = excluded.severity,
      is_pinned = excluded.is_pinned,
      is_public = excluded.is_public,
      published_at = excluded.published_at,
      active_from = excluded.active_from,
      expires_at = excluded.expires_at,
      updated_at = excluded.updated_at,
      updated_by = excluded.updated_by;
  else
    delete from public.announcements
    where source_post_id = new.id;
  end if;

  return new;
end;
$$;

drop trigger if exists posts_sync_projected_announcement on public.posts;
create trigger posts_sync_projected_announcement
after insert or update or delete on public.posts
for each row execute function public.sync_projected_announcement();

insert into public.announcements (
  id,
  source_post_id,
  title,
  content,
  severity,
  is_pinned,
  is_public,
  published_at,
  active_from,
  expires_at,
  created_at,
  updated_at,
  updated_by
)
select
  p.id,
  p.id,
  coalesce(p.title, 'Announcement'),
  '',
  p.announcement_severity,
  true,
  true,
  coalesce(p.published_at, p.created_at, now()),
  coalesce(p.published_at, p.created_at, now()),
  null,
  coalesce(p.created_at, now()),
  now(),
  p.author_id
from public.posts as p
where p.post_type = 'announcement'
  and p.status = 'published'
  and p.is_pinned = true
  and p.public_preview_enabled = true
on conflict (source_post_id) do update set
  title = excluded.title,
  content = excluded.content,
  severity = excluded.severity,
  is_pinned = excluded.is_pinned,
  is_public = excluded.is_public,
  published_at = excluded.published_at,
  active_from = excluded.active_from,
  expires_at = excluded.expires_at,
  updated_at = excluded.updated_at,
  updated_by = excluded.updated_by;

delete from public.announcements
where source_post_id is not null
  and source_post_id not in (
    select id
    from public.posts
    where post_type = 'announcement'
      and status = 'published'
      and is_pinned = true
      and public_preview_enabled = true
  );

insert into public.posts (
  id,
  author_id,
  post_type,
  title,
  content,
  visibility,
  is_pinned,
  pin_priority,
  status,
  published_at,
  mentions,
  content_format,
  announcement_severity,
  public_preview_enabled
)
select
  '11111111-1111-4111-8111-111111111111'::uuid,
  p.id,
  'announcement',
  '[Lijiang Trip 2026: Passport & Profile Photo Session Details] :camera_with_flash::airplane:',
  E'Hi @channel\n\nĐể chuẩn bị cho buổi Passport scanning & chụp hình profile, team gửi đến mọi người thông tin chi tiết như sau:\n:alarm_clock: Thời gian: 9:30 AM – 11:30 AM | Thứ Tư, 11.03.2026\n:round_pushpin: Địa điểm: Game Zone + Studio Room (tầng thượng)\n:dress: Trang phục: Khuyến khích mặc gọn gàng, áo có cổ, chỉn chu. (Lưu ý: Tránh mặc áo trắng để không bị trùng màu nền ảnh thẻ).\n\nChi tiết khung giờ của từng Team: [LINK INFO DECK](https://docs.google.com/spreadsheets/d/1G0afiYeBg9XaSPR4o3YAF2kRZIVJc3PDN6n9qepHUX0/edit?gid=285453353#gid=285453353), mọi người nhớ vui lòng có mặt đúng khung giờ để tránh phải chờ đợi lâu nhé:\n\n9:00 People & Culture\n9:30 BOD Support, Data & Insights, Licensing, Marketing\n10:00 FALAS, Tech\n10:30 Game - LiveOps\n11:00 Game - COE, Game - New Games\n\n:point_right: Đừng quên mang theo Passport\n:point_right: Đừng quên mang theo Passport\n:point_right: Đừng quên mang theo Passport bản gốc (của bạn và người thân đi cùng nếu có).\n\n---\n\n:warning: Lưu ý quan trọng trong trường hợp bạn hoặc người thân (+1) không thể tham gia buổi chụp hình tập trung này, vui lòng thực hiện các bước sau:\n\n1. Tự chủ động scan trang đầu của Passport gốc (file PDF) và chụp ảnh Profile đúng tiêu chuẩn Visa (4x6, nền trắng, rõ mặt).\n2. Gửi lại file cho @pc_comm để hoàn thiện hồ sơ.\n3. Deadline: Không muộn hơn Chủ Nhật này, ngày 15.03.2026.\n\nTeam BTC sẽ có mặt tại Game Zone để hỗ trợ mọi người trong suốt buổi chụp. Mọi thắc mắc mọi người nhắn cho @pc_comm nhé, see ya :pepe-love:',
  'authenticated',
  true,
  500,
  'published',
  '2026-03-09T10:10:00Z'::timestamptz,
  array['channel:all', 'team:pc_comm'],
  'mrkdwn',
  'info',
  true
from public.profiles as p
where lower(p.email) = 'ha.nguyen@amanotes.com'
on conflict (id) do update set
  author_id = excluded.author_id,
  post_type = excluded.post_type,
  title = excluded.title,
  content = excluded.content,
  visibility = excluded.visibility,
  is_pinned = excluded.is_pinned,
  pin_priority = excluded.pin_priority,
  status = excluded.status,
  published_at = excluded.published_at,
  mentions = excluded.mentions,
  content_format = excluded.content_format,
  announcement_severity = excluded.announcement_severity,
  public_preview_enabled = excluded.public_preview_enabled,
  updated_at = now();
