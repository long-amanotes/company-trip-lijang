alter table public.teams
  add column if not exists org_chart_name text,
  add column if not exists canonical_email text,
  add column if not exists slack_alias text,
  add column if not exists summary text,
  add column if not exists org_chart_url text,
  add column if not exists is_active boolean not null default true;

create table if not exists public.announcement_mentions (
  id uuid primary key default gen_random_uuid(),
  handle text not null unique,
  label text not null,
  entity_type text not null,
  team_id uuid references public.teams(id) on delete set null,
  profile_id uuid references public.profiles(id) on delete set null,
  title text,
  summary text,
  canonical_email text,
  org_chart_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint announcement_mentions_entity_type_check check (entity_type in ('team', 'person'))
);

create index if not exists announcement_mentions_team_id_idx
on public.announcement_mentions (team_id);

create index if not exists announcement_mentions_profile_id_idx
on public.announcement_mentions (profile_id);

create unique index if not exists announcement_mentions_handle_ci_idx
on public.announcement_mentions (lower(handle));

drop trigger if exists announcement_mentions_updated_at on public.announcement_mentions;
create trigger announcement_mentions_updated_at
before update on public.announcement_mentions
for each row execute function public.set_updated_at();

alter table public.announcement_mentions enable row level security;

drop policy if exists announcement_mentions_authenticated_read on public.announcement_mentions;
create policy announcement_mentions_authenticated_read on public.announcement_mentions
for select to authenticated
using (is_active = true);

drop policy if exists announcement_mentions_admin_manage on public.announcement_mentions;
create policy announcement_mentions_admin_manage on public.announcement_mentions
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

update public.teams
set
  org_chart_name = data.org_chart_name,
  canonical_email = data.canonical_email,
  slack_alias = data.slack_alias,
  summary = data.summary,
  org_chart_url = data.org_chart_url,
  is_active = true,
  updated_at = now()
from (
  values
    (
      'people_culture',
      'People & Culture',
      'pc@amanotes.com',
      '@pc',
      'People engagement including recruitment, training and development, compensation and benefits, employee relations, and company culture.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'bod_support',
      'BOD Support and AmaVentures',
      null,
      null,
      'Corporate strategy, CEO support, and operations enablement for leadership initiatives.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'data_insights',
      'Data & Insights',
      null,
      null,
      'Data enablement, analytics, and scientific models that support business decision-making.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'licensing',
      'Licensing',
      'licensing.team@amanotes.com',
      '@licensing',
      'Licensing direction, licensing operations, and competitor defense across the Amanotes ecosystem.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'marketing',
      'Marketing',
      'marketing@amanotes.com',
      '@marketing',
      'Distribution through UA, Creative, Ad Operations, and alternative platform channels.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'falas',
      'Finance (FALAS)',
      null,
      null,
      'Budgeting, financial reporting, legal compliance, administrative operations, and long-term growth planning.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'tech',
      'Tech',
      null,
      null,
      'Core technology solutions, SDKs, platform services, and Tech Operations that empower Amanoters to excel in their roles.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'game_liveops',
      'Game - LiveOps',
      'game-liops@amanotes.com',
      '@game_liops',
      'Owns and optimizes live titles, including game units, data and monetization, and live operations technology.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'game_coe',
      'Game - COE',
      'game-coe@amanotes.com',
      '@game_coe',
      'Center of Excellence for art, music, design, QC, and game solutions across the Game Division.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'game_new_games',
      'Game - New Games',
      'game-newgames@amanotes.com',
      '@game_newgames',
      'New game incubation across core, rush, and spin-off initiatives in the Game Division.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    ),
    (
      'pc_comm',
      'People & Culture - Communication and Culture',
      'pc@amanotes.com',
      '@pc',
      'Communication and Culture team: Michelle (lead), Vi Truong, and Minh Hanh.',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg'
    )
) as data(handle, org_chart_name, canonical_email, slack_alias, summary, org_chart_url)
where public.teams.handle = data.handle;

do $$
declare
  michelle_id uuid;
  vi_id uuid;
  hanh_id uuid;
  pc_comm_team_id uuid;
begin
  select id into michelle_id from public.profiles where lower(email) = 'ha.nguyen@amanotes.com' limit 1;
  select id into vi_id from public.profiles where lower(email) = 'vi.truong@amanotes.com' limit 1;
  select id into hanh_id from public.profiles where lower(email) = 'hanh.lm@amanotes.com' limit 1;
  select id into pc_comm_team_id from public.teams where handle = 'pc_comm' limit 1;

  insert into public.announcement_mentions (
    handle,
    label,
    entity_type,
    team_id,
    profile_id,
    title,
    summary,
    canonical_email,
    org_chart_url,
    sort_order,
    is_active
  )
  values
    ('pc_comm', '@pc_comm', 'team', pc_comm_team_id, null, null, null, 'pc@amanotes.com', 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 10, true),
    ('People & Culture', '@People & Culture', 'team', (select id from public.teams where handle = 'people_culture'), null, null, null, 'pc@amanotes.com', 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 20, true),
    ('BOD Support', '@BOD Support', 'team', (select id from public.teams where handle = 'bod_support'), null, null, null, null, 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 30, true),
    ('Data & Insights', '@Data & Insights', 'team', (select id from public.teams where handle = 'data_insights'), null, null, null, null, 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 40, true),
    ('Licensing', '@Licensing', 'team', (select id from public.teams where handle = 'licensing'), null, null, null, 'licensing.team@amanotes.com', 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 50, true),
    ('Marketing', '@Marketing', 'team', (select id from public.teams where handle = 'marketing'), null, null, null, 'marketing@amanotes.com', 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 60, true),
    ('FALAS', '@FALAS', 'team', (select id from public.teams where handle = 'falas'), null, null, null, null, 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 70, true),
    ('Tech', '@Tech', 'team', (select id from public.teams where handle = 'tech'), null, null, null, null, 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 80, true),
    ('Game - LiveOps', '@Game - LiveOps', 'team', (select id from public.teams where handle = 'game_liveops'), null, null, null, 'game-liops@amanotes.com', 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 90, true),
    ('Game - COE', '@Game - COE', 'team', (select id from public.teams where handle = 'game_coe'), null, null, null, 'game-coe@amanotes.com', 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 100, true),
    ('Game - New Games', '@Game - New Games', 'team', (select id from public.teams where handle = 'game_new_games'), null, null, null, 'game-newgames@amanotes.com', 'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg', 110, true)
  on conflict (handle) do update
  set
    label = excluded.label,
    entity_type = excluded.entity_type,
    team_id = excluded.team_id,
    canonical_email = excluded.canonical_email,
    org_chart_url = excluded.org_chart_url,
    sort_order = excluded.sort_order,
    is_active = excluded.is_active,
    updated_at = now();

  if michelle_id is not null then
    insert into public.announcement_mentions (
      handle,
      label,
      entity_type,
      team_id,
      profile_id,
      title,
      summary,
      canonical_email,
      org_chart_url,
      sort_order,
      is_active
    )
    values (
      'Michelle',
      '@Michelle',
      'person',
      pc_comm_team_id,
      michelle_id,
      'Communication and Culture Lead',
      'Preferred name Michelle. Leads Communication and Culture in People & Culture and manages the internal comms flow for Lijiang Trip.',
      'ha.nguyen@amanotes.com',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg',
      120,
      true
    )
    on conflict (handle) do update
    set
      label = excluded.label,
      entity_type = excluded.entity_type,
      team_id = excluded.team_id,
      profile_id = excluded.profile_id,
      title = excluded.title,
      summary = excluded.summary,
      canonical_email = excluded.canonical_email,
      org_chart_url = excluded.org_chart_url,
      sort_order = excluded.sort_order,
      is_active = excluded.is_active,
      updated_at = now();
  end if;

  if vi_id is not null then
    insert into public.announcement_mentions (
      handle,
      label,
      entity_type,
      team_id,
      profile_id,
      title,
      summary,
      canonical_email,
      org_chart_url,
      sort_order,
      is_active
    )
    values (
      'viiiiiii',
      '@viiiiiii',
      'person',
      pc_comm_team_id,
      vi_id,
      'Engagement and Internal Communication Specialist',
      'Vi Truong supports internal communication and engagement programs in the Communication and Culture team.',
      'vi.truong@amanotes.com',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg',
      130,
      true
    )
    on conflict (handle) do update
    set
      label = excluded.label,
      entity_type = excluded.entity_type,
      team_id = excluded.team_id,
      profile_id = excluded.profile_id,
      title = excluded.title,
      summary = excluded.summary,
      canonical_email = excluded.canonical_email,
      org_chart_url = excluded.org_chart_url,
      sort_order = excluded.sort_order,
      is_active = excluded.is_active,
      updated_at = now();
  end if;

  if hanh_id is not null then
    insert into public.announcement_mentions (
      handle,
      label,
      entity_type,
      team_id,
      profile_id,
      title,
      summary,
      canonical_email,
      org_chart_url,
      sort_order,
      is_active
    )
    values (
      'Minh Hanh',
      '@Minh Hanh',
      'person',
      pc_comm_team_id,
      hanh_id,
      'Office Operations Specialist',
      'Minh Hanh supports office operations and on-ground coordination in the Communication and Culture team.',
      'hanh.lm@amanotes.com',
      'https://docs.google.com/presentation/d/1tvLnm0GMgDDp_cH7KaU6tGRL0fMNFVLVajeWENg6HAg',
      140,
      true
    )
    on conflict (handle) do update
    set
      label = excluded.label,
      entity_type = excluded.entity_type,
      team_id = excluded.team_id,
      profile_id = excluded.profile_id,
      title = excluded.title,
      summary = excluded.summary,
      canonical_email = excluded.canonical_email,
      org_chart_url = excluded.org_chart_url,
      sort_order = excluded.sort_order,
      is_active = excluded.is_active,
      updated_at = now();
  end if;
end
$$;
