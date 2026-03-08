create type public.journey_item_type as enum ('flight', 'transfer', 'activity', 'stay', 'note');
create type public.transport_mode as enum ('plane', 'bus', 'car', 'walk', 'other');
create type public.location_type as enum ('airport', 'hotel', 'attraction', 'pickup', 'other');
create type public.journey_version_status as enum ('draft', 'published', 'archived');

alter table public.flights
  add column if not exists departure_terminal text,
  add column if not exists arrival_terminal text,
  add column if not exists departure_gate text,
  add column if not exists arrival_gate text,
  add column if not exists baggage_info text,
  add column if not exists duration_minutes integer,
  add column if not exists boarding_time timestamptz,
  add column if not exists seat_number text,
  add column if not exists seat_map_url text;

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  short_label text,
  type public.location_type not null default 'other',
  latitude double precision,
  longitude double precision,
  address text,
  airport_code text,
  city text,
  country text,
  cover_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  phone text not null,
  email text,
  whatsapp_url text,
  notes text,
  is_hotline boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.journey_versions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status public.journey_version_status not null default 'draft',
  version_number integer not null,
  created_by uuid references public.profiles(id) on delete set null,
  published_by uuid references public.profiles(id) on delete set null,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.journey_items (
  id uuid primary key default gen_random_uuid(),
  journey_version_id uuid not null references public.journey_versions(id) on delete cascade,
  trip_day integer check (trip_day between 1 and 30),
  sort_order integer not null default 0,
  type public.journey_item_type not null,
  transport_mode public.transport_mode,
  title text not null,
  subtitle text,
  starts_at timestamptz,
  ends_at timestamptz,
  primary_location_id uuid references public.locations(id) on delete set null,
  from_location_id uuid references public.locations(id) on delete set null,
  to_location_id uuid references public.locations(id) on delete set null,
  primary_contact_id uuid references public.contacts(id) on delete set null,
  flight_id uuid references public.flights(id) on delete set null,
  schedule_item_id uuid references public.schedule_items(id) on delete set null,
  is_visible boolean not null default true,
  is_highlight boolean not null default false,
  notes text,
  admin_notes text,
  metadata_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index locations_airport_code_idx on public.locations(airport_code) where airport_code is not null;
create index contacts_active_idx on public.contacts(is_active, is_hotline);
create unique index journey_versions_single_draft_idx on public.journey_versions(status) where status = 'draft';
create index journey_versions_status_idx on public.journey_versions(status, published_at desc nulls last, updated_at desc);
create index journey_items_version_sort_idx on public.journey_items(journey_version_id, trip_day, sort_order, starts_at);
create index journey_items_flight_idx on public.journey_items(flight_id) where flight_id is not null;
create index journey_items_schedule_idx on public.journey_items(schedule_item_id) where schedule_item_id is not null;

comment on table public.locations is 'Normalized map points used by Journey and admin composition.';
comment on table public.contacts is 'Admin-managed operational contacts and hotlines.';
comment on table public.journey_versions is 'Draft/published snapshots for the unified Journey experience.';
comment on table public.journey_items is 'Ordered Journey projection items referencing flights, schedule items, and manual stops.';

create or replace function public.ensure_draft_journey_version()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  draft_id uuid;
  next_version integer;
begin
  select id
  into draft_id
  from public.journey_versions
  where status = 'draft'
  order by updated_at desc
  limit 1;

  if draft_id is not null then
    return draft_id;
  end if;

  select coalesce(max(version_number), 0) + 1
  into next_version
  from public.journey_versions;

  insert into public.journey_versions (
    name,
    status,
    version_number,
    created_by
  )
  values (
    format('Journey Draft v%s', next_version),
    'draft',
    next_version,
    auth.uid()
  )
  returning id into draft_id;

  return draft_id;
end;
$$;

create or replace function public.bootstrap_journey_from_sources()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  draft_id uuid;
  published_id uuid;
  next_version integer;
  last_trip_day integer;
begin
  if auth.uid() is not null and not public.is_admin() then
    raise exception 'Only admins can bootstrap the journey.';
  end if;

  select public.ensure_draft_journey_version() into draft_id;

  if exists (
    select 1
    from public.journey_items
    where journey_version_id = draft_id
  ) then
    return draft_id;
  end if;

  insert into public.locations (
    name,
    short_label,
    type,
    latitude,
    longitude,
    airport_code,
    city,
    country,
    cover_image_url
  )
  select
    case airport.code
      when 'SGN' then 'Tan Son Nhat International Airport'
      when 'HPH' then 'Cat Bi International Airport'
      when 'LJG' then 'Lijiang Sanyi Airport'
      else airport.code || ' Airport'
    end,
    airport.code,
    'airport'::public.location_type,
    case airport.code
      when 'SGN' then 10.8188
      when 'HPH' then 20.819
      when 'LJG' then 26.6791
      else null
    end,
    case airport.code
      when 'SGN' then 106.6519
      when 'HPH' then 106.724
      when 'LJG' then 100.246
      else null
    end,
    airport.code,
    case airport.code
      when 'SGN' then 'Ho Chi Minh City'
      when 'HPH' then 'Hai Phong'
      when 'LJG' then 'Lijiang'
      else null
    end,
    case airport.code
      when 'LJG' then 'China'
      else 'Vietnam'
    end,
    case airport.code
      when 'LJG' then 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80'
      else null
    end
  from (
    select distinct origin_airport as code
    from public.flights
    union
    select distinct destination_airport as code
    from public.flights
  ) airport
  where airport.code is not null
    and not exists (
      select 1
      from public.locations existing
      where existing.airport_code = airport.code
    );

  insert into public.locations (
    name,
    short_label,
    type
  )
  select distinct
    schedule.location,
    schedule.location,
    case
      when coalesce(schedule.location, '') ilike '%airport%' then 'airport'::public.location_type
      when coalesce(schedule.location, '') ilike '%hotel%' or coalesce(schedule.title, '') ilike '%check-in%' then 'hotel'::public.location_type
      when coalesce(schedule.location, '') ilike '%pickup%' then 'pickup'::public.location_type
      else 'attraction'::public.location_type
    end
  from public.schedule_items schedule
  where coalesce(schedule.location, '') <> ''
    and not exists (
      select 1
      from public.locations existing
      where lower(existing.name) = lower(schedule.location)
    );

  if not exists (select 1 from public.contacts) then
    insert into public.contacts (
      name,
      role,
      phone,
      notes,
      is_hotline,
      is_active
    )
    values
      ('Tour Director', 'Journey hotline', '+1 (555) 902-1044', 'Default seeded contact. Replace with real hotline before launch.', true, true),
      ('Local Support', 'Ground logistics', '+1 (555) 332-1900', 'Default seeded contact. Replace with real hotline before launch.', true, true),
      ('Insurance', 'Emergency insurance support', '+1 (555) 887-2201', 'Default seeded contact. Replace with real hotline before launch.', true, true);
  end if;

  select coalesce(max(day_number), 1)
  into last_trip_day
  from public.schedule_items;

  insert into public.journey_items (
    journey_version_id,
    trip_day,
    sort_order,
    type,
    transport_mode,
    title,
    subtitle,
    starts_at,
    ends_at,
    primary_location_id,
    from_location_id,
    to_location_id,
    flight_id,
    is_visible,
    is_highlight,
    notes,
    metadata_json
  )
  select
    draft_id,
    case
      when flight.direction = 'departure' then 1
      else last_trip_day
    end,
    row_number() over (
      partition by case
        when flight.direction = 'departure' then 1
        else last_trip_day
      end
      order by flight.departure_time
    ) * 10,
    'flight'::public.journey_item_type,
    'plane'::public.transport_mode,
    format('Flight %s', flight.code),
    format('%s → %s', flight.origin_airport, flight.destination_airport),
    flight.departure_time,
    flight.arrival_time,
    destination_location.id,
    origin_location.id,
    destination_location.id,
    flight.id,
    true,
    row_number() over (order by flight.departure_time) = 1,
    flight.notes,
    jsonb_strip_nulls(
      jsonb_build_object(
        'airline', flight.airline,
        'origin_airport', flight.origin_airport,
        'destination_airport', flight.destination_airport,
        'departure_terminal', flight.departure_terminal,
        'arrival_terminal', flight.arrival_terminal,
        'departure_gate', flight.departure_gate,
        'arrival_gate', flight.arrival_gate,
        'baggage_info', flight.baggage_info,
        'duration_minutes', flight.duration_minutes,
        'boarding_time', flight.boarding_time,
        'seat_number', flight.seat_number,
        'seat_map_url', flight.seat_map_url
      )
    )
  from public.flights flight
  left join public.locations origin_location on origin_location.airport_code = flight.origin_airport
  left join public.locations destination_location on destination_location.airport_code = flight.destination_airport
  order by flight.departure_time;

  insert into public.journey_items (
    journey_version_id,
    trip_day,
    sort_order,
    type,
    transport_mode,
    title,
    subtitle,
    primary_location_id,
    schedule_item_id,
    is_visible,
    is_highlight,
    notes,
    metadata_json
  )
  select
    draft_id,
    schedule.day_number,
    100 + coalesce(schedule.sort_order, 0),
    case
      when coalesce(schedule.title, '') ilike '%check-in%' or coalesce(schedule.location, '') ilike '%hotel%' then 'stay'::public.journey_item_type
      when coalesce(schedule.title, '') ilike '%transfer%' or coalesce(schedule.title, '') ilike '%airport%' or coalesce(schedule.description, '') ilike '%bus%' then 'transfer'::public.journey_item_type
      when coalesce(schedule.title, '') ilike '%note%' then 'note'::public.journey_item_type
      else 'activity'::public.journey_item_type
    end,
    case
      when coalesce(schedule.title, '') ilike '%walk%' then 'walk'::public.transport_mode
      when coalesce(schedule.title, '') ilike '%bus%' or coalesce(schedule.description, '') ilike '%bus%' then 'bus'::public.transport_mode
      when coalesce(schedule.title, '') ilike '%transfer%' or coalesce(schedule.description, '') ilike '%car%' then 'car'::public.transport_mode
      else null
    end,
    schedule.title,
    coalesce(schedule.time_range, schedule.location),
    location_match.id,
    schedule.id,
    true,
    false,
    schedule.description,
    jsonb_strip_nulls(
      jsonb_build_object(
        'time_block', schedule.time_block,
        'time_range', schedule.time_range,
        'description', schedule.description
      )
    )
  from public.schedule_items schedule
  left join public.locations location_match on lower(location_match.name) = lower(schedule.location)
  order by schedule.day_number, schedule.sort_order, schedule.created_at;

  if not exists (
    select 1
    from public.journey_versions
    where status = 'published'
  ) and exists (
    select 1
    from public.journey_items
    where journey_version_id = draft_id
  ) then
    select coalesce(max(version_number), 0) + 1
    into next_version
    from public.journey_versions;

    insert into public.journey_versions (
      name,
      status,
      version_number,
      created_by,
      published_at
    )
    values (
      format('Journey Published v%s', next_version),
      'published',
      next_version,
      null,
      now()
    )
    returning id into published_id;

    insert into public.journey_items (
      journey_version_id,
      trip_day,
      sort_order,
      type,
      transport_mode,
      title,
      subtitle,
      starts_at,
      ends_at,
      primary_location_id,
      from_location_id,
      to_location_id,
      primary_contact_id,
      flight_id,
      schedule_item_id,
      is_visible,
      is_highlight,
      notes,
      admin_notes,
      metadata_json
    )
    select
      published_id,
      trip_day,
      sort_order,
      type,
      transport_mode,
      title,
      subtitle,
      starts_at,
      ends_at,
      primary_location_id,
      from_location_id,
      to_location_id,
      primary_contact_id,
      flight_id,
      schedule_item_id,
      is_visible,
      is_highlight,
      notes,
      admin_notes,
      metadata_json
    from public.journey_items
    where journey_version_id = draft_id
    order by trip_day, sort_order, starts_at;
  end if;

  return draft_id;
end;
$$;

create or replace function public.publish_journey_draft()
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  draft_id uuid;
  published_id uuid;
  next_version integer;
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Only admins can publish the journey.';
  end if;

  select id
  into draft_id
  from public.journey_versions
  where status = 'draft'
  order by updated_at desc
  limit 1;

  if draft_id is null then
    raise exception 'Draft journey version not found.';
  end if;

  if not exists (
    select 1
    from public.journey_items
    where journey_version_id = draft_id
  ) then
    raise exception 'Draft journey has no items to publish.';
  end if;

  update public.journey_versions
  set
    status = 'archived',
    updated_at = now()
  where status = 'published';

  select coalesce(max(version_number), 0) + 1
  into next_version
  from public.journey_versions;

  insert into public.journey_versions (
    name,
    status,
    version_number,
    created_by,
    published_by,
    published_at
  )
  select
    format('Journey Published v%s', next_version),
    'published',
    next_version,
    created_by,
    auth.uid(),
    now()
  from public.journey_versions
  where id = draft_id
  returning id into published_id;

  insert into public.journey_items (
    journey_version_id,
    trip_day,
    sort_order,
    type,
    transport_mode,
    title,
    subtitle,
    starts_at,
    ends_at,
    primary_location_id,
    from_location_id,
    to_location_id,
    primary_contact_id,
    flight_id,
    schedule_item_id,
    is_visible,
    is_highlight,
    notes,
    admin_notes,
    metadata_json
  )
  select
    published_id,
    trip_day,
    sort_order,
    type,
    transport_mode,
    title,
    subtitle,
    starts_at,
    ends_at,
    primary_location_id,
    from_location_id,
    to_location_id,
    primary_contact_id,
    flight_id,
    schedule_item_id,
    is_visible,
    is_highlight,
    notes,
    admin_notes,
    metadata_json
  from public.journey_items
  where journey_version_id = draft_id
  order by trip_day, sort_order, starts_at;

  return published_id;
end;
$$;

create trigger locations_updated_at
before update on public.locations
for each row execute function public.set_updated_at();

create trigger contacts_updated_at
before update on public.contacts
for each row execute function public.set_updated_at();

create trigger journey_versions_updated_at
before update on public.journey_versions
for each row execute function public.set_updated_at();

create trigger journey_items_updated_at
before update on public.journey_items
for each row execute function public.set_updated_at();

alter table public.locations enable row level security;
alter table public.contacts enable row level security;
alter table public.journey_versions enable row level security;
alter table public.journey_items enable row level security;

create policy locations_public_read on public.locations
for select to anon, authenticated
using (true);

create policy locations_admin_manage on public.locations
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy contacts_public_read on public.contacts
for select to anon, authenticated
using (true);

create policy contacts_admin_manage on public.contacts
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy journey_versions_public_read on public.journey_versions
for select to anon, authenticated
using (status = 'published');

create policy journey_versions_admin_manage on public.journey_versions
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy journey_items_public_read on public.journey_items
for select to anon, authenticated
using (
  is_visible
  and exists (
    select 1
    from public.journey_versions version
    where version.id = journey_version_id
      and version.status = 'published'
  )
);

create policy journey_items_admin_manage on public.journey_items
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

revoke all on function public.ensure_draft_journey_version() from public;
revoke all on function public.bootstrap_journey_from_sources() from public;
revoke all on function public.publish_journey_draft() from public;

grant execute on function public.ensure_draft_journey_version() to authenticated;
grant execute on function public.bootstrap_journey_from_sources() to authenticated;
grant execute on function public.publish_journey_draft() to authenticated;

do $$
begin
  perform public.bootstrap_journey_from_sources();
exception
  when others then
    raise notice 'Journey bootstrap skipped: %', sqlerrm;
end;
$$;
