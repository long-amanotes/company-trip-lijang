-- Build version allocation for Vercel preview and production deployments.
-- Keeps a per-day sequence by channel so runtime version metadata is stable.

create table if not exists public.app_build_counters (
  channel text not null,
  base_version text not null,
  date_code text not null,
  timezone_name text not null default 'Asia/Ho_Chi_Minh',
  last_sequence integer not null default 0 check (last_sequence >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (channel, base_version, date_code)
);

comment on table public.app_build_counters is 'Daily build version counters partitioned by deployment channel.';

drop trigger if exists app_build_counters_updated_at on public.app_build_counters;
create trigger app_build_counters_updated_at
before update on public.app_build_counters
for each row execute function public.set_updated_at();

alter table public.app_build_counters enable row level security;

create or replace function public.allocate_app_build_version(p_base_version text, p_channel text, p_tz text default 'Asia/Ho_Chi_Minh')
returns table (
  version text,
  base_version text,
  date_code text,
  sequence integer,
  channel text
)
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized_base_version text := nullif(trim(p_base_version), '');
  normalized_channel text := nullif(trim(p_channel), '');
  normalized_timezone text := coalesce(nullif(trim(p_tz), ''), 'Asia/Ho_Chi_Minh');
  next_date_code text;
  next_sequence integer;
begin
  if normalized_base_version is null then
    raise exception 'base_version is required';
  end if;

  if normalized_channel is null then
    raise exception 'channel is required';
  end if;

  next_date_code := to_char(now() at time zone normalized_timezone, 'YYMMDD');

  insert into public.app_build_counters (
    channel,
    base_version,
    date_code,
    timezone_name,
    last_sequence
  )
  values (
    normalized_channel,
    normalized_base_version,
    next_date_code,
    normalized_timezone,
    1
  )
  on conflict (channel, base_version, date_code) do update
    set last_sequence = public.app_build_counters.last_sequence + 1,
        timezone_name = excluded.timezone_name,
        updated_at = now()
  returning public.app_build_counters.last_sequence into next_sequence;

  return query
  select
    normalized_base_version || '-' || next_date_code || lpad(next_sequence::text, 2, '0'),
    normalized_base_version,
    next_date_code,
    next_sequence,
    normalized_channel;
end;
$$;

revoke all on function public.allocate_app_build_version(text, text, text) from public;
grant execute on function public.allocate_app_build_version(text, text, text) to service_role;
