create table public.analytics_funnel_definitions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  steps_json jsonb not null default '[]'::jsonb,
  is_default boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.analytics_metric_configs (
  metric_key text primary key,
  config_json jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index analytics_funnel_definitions_default_idx on public.analytics_funnel_definitions(is_default);
create index analytics_metric_configs_updated_at_idx on public.analytics_metric_configs(updated_at desc);

comment on table public.analytics_funnel_definitions is 'Admin-managed funnel definitions used by the analytics proxy and dashboards.';
comment on table public.analytics_metric_configs is 'Admin-managed scoring weights and analytics thresholds.';

create trigger analytics_funnel_definitions_updated_at
before update on public.analytics_funnel_definitions
for each row execute function public.set_updated_at();

create trigger analytics_metric_configs_updated_at
before update on public.analytics_metric_configs
for each row execute function public.set_updated_at();

alter table public.analytics_funnel_definitions enable row level security;
alter table public.analytics_metric_configs enable row level security;

create policy analytics_funnel_definitions_admin_read on public.analytics_funnel_definitions
for select to authenticated
using (public.is_admin());

create policy analytics_funnel_definitions_admin_manage on public.analytics_funnel_definitions
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy analytics_metric_configs_admin_read on public.analytics_metric_configs
for select to authenticated
using (public.is_admin());

create policy analytics_metric_configs_admin_manage on public.analytics_metric_configs
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into public.analytics_metric_configs (
  metric_key,
  config_json
)
values
  (
    'feature_interest_weights',
    jsonb_build_object(
      'unique_viewers', 0.35,
      'repeat_opens', 0.20,
      'normalized_dwell_time', 0.25,
      'meaningful_cta_ctr', 0.20
    )
  ),
  (
    'top_content_weights',
    jsonb_build_object(
      'unique_opens', 0.45,
      'repeat_opens', 0.20,
      'downstream_action_rate', 0.35
    )
  ),
  (
    'session_quality_thresholds',
    jsonb_build_object(
      'low_quality_duration_ms', 30000,
      'low_quality_meaningful_events', 3
    )
  ),
  (
    'tracking_health_thresholds',
    jsonb_build_object(
      'volume_anomaly_pct', 0.50,
      'volume_anomaly_abs', 20,
      'duplicate_rate', 0.05
    )
  )
on conflict (metric_key) do nothing;

insert into public.analytics_funnel_definitions (
  slug,
  name,
  description,
  steps_json,
  is_default
)
values
  (
    'trip_readiness',
    'Trip Readiness',
    'Core onboarding flow for travel readiness.',
    jsonb_build_array(
      jsonb_build_object('id', 'login', 'label', 'User Login', 'event', 'login_succeeded'),
      jsonb_build_object('id', 'profile', 'label', 'View Profile', 'event', 'profile_viewed'),
      jsonb_build_object('id', 'passport', 'label', 'View Passport Status', 'event', 'passport_status_viewed')
    ),
    true
  ),
  (
    'community_engagement',
    'Community Engagement',
    'Discovery to participation flow for traveler discussions.',
    jsonb_build_array(
      jsonb_build_object('id', 'home', 'label', 'Home Viewed', 'event', 'home_viewed'),
      jsonb_build_object('id', 'qna', 'label', 'Q&A Viewed', 'event', 'qna_viewed'),
      jsonb_build_object('id', 'question', 'label', 'Question Created', 'event', 'question_created')
    ),
    true
  )
on conflict (slug) do nothing;
