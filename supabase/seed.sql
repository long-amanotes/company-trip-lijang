do $$
begin
  insert into auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token,
    is_super_admin
  )
  values
    (
      '11111111-1111-4111-8111-111111111111',
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'admin@lijiang.local',
      crypt('password123', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('display_name', 'Trip Admin'),
      now(),
      now(),
      '',
      '',
      '',
      '',
      false
    ),
    (
      '22222222-2222-4222-8222-222222222222',
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'traveler@lijiang.local',
      crypt('password123', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('display_name', 'Minh Chau'),
      now(),
      now(),
      '',
      '',
      '',
      '',
      false
    ),
    (
      '33333333-3333-4333-8333-333333333333',
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'producer@lijiang.local',
      crypt('password123', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('display_name', 'Bao Tran'),
      now(),
      now(),
      '',
      '',
      '',
      '',
      false
    )
  on conflict (id) do nothing;
end
$$;

insert into public.profiles (id, email, display_name, avatar_url)
values
  (
    '11111111-1111-4111-8111-111111111111',
    'admin@lijiang.local',
    'Trip Admin',
    'https://api.dicebear.com/9.x/adventurer/svg?seed=TripAdmin'
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    'traveler@lijiang.local',
    'Minh Chau',
    'https://api.dicebear.com/9.x/adventurer/svg?seed=MinhChau'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    'producer@lijiang.local',
    'Bao Tran',
    'https://api.dicebear.com/9.x/adventurer/svg?seed=BaoTran'
  )
on conflict (id) do update
set
  email = excluded.email,
  display_name = excluded.display_name,
  avatar_url = excluded.avatar_url;

insert into public.user_roles (user_id, role)
values
  ('11111111-1111-4111-8111-111111111111', 'admin'),
  ('22222222-2222-4222-8222-222222222222', 'user'),
  ('33333333-3333-4333-8333-333333333333', 'user')
on conflict (user_id) do update
set role = excluded.role;

insert into public.flights (
  id,
  code,
  direction,
  origin_airport,
  destination_airport,
  airline,
  departure_time,
  arrival_time,
  notes
)
values
  (
    '41000000-0000-0000-0000-000000000001',
    'VN1889',
    'departure',
    'SGN',
    'LJG',
    'Vietnam Airlines',
    '2026-04-14T07:35:00+07:00',
    '2026-04-14T12:10:00+08:00',
    'Group check-in counter opens 05:30'
  ),
  (
    '41000000-0000-0000-0000-000000000002',
    'VN1890',
    'return',
    'LJG',
    'SGN',
    'Vietnam Airlines',
    '2026-04-18T14:15:00+08:00',
    '2026-04-18T18:40:00+07:00',
    'Return transfer departs hotel 10:30'
  )
on conflict (id) do nothing;

insert into public.announcements (id, title, content, severity, is_pinned, is_public, published_at)
values
  (
    '51000000-0000-0000-0000-000000000001',
    'Passport check at hotel lobby',
    'Please bring your original passport to the hotel lobby by 20:00 on arrival day for group check-in.',
    'warning',
    true,
    true,
    '2026-03-07T08:30:00+07:00'
  ),
  (
    '51000000-0000-0000-0000-000000000002',
    'Welcome dinner moved earlier',
    'Welcome dinner now starts at 18:15. Please regroup in the lobby at 17:45 for a short briefing.',
    'info',
    true,
    true,
    '2026-03-06T18:00:00+07:00'
  )
on conflict (id) do nothing;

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
  created_at,
  updated_at,
  legacy_announcement_id
)
values
  (
    '61000000-0000-0000-0000-000000000001',
    '11111111-1111-4111-8111-111111111111',
    'announcement',
    'Passport check at hotel lobby',
    'Please bring your original passport to the hotel lobby by 20:00 on arrival day for group check-in.',
    'authenticated',
    true,
    100,
    'published',
    '2026-03-07T08:30:00+07:00',
    '2026-03-07T08:30:00+07:00',
    '2026-03-07T08:30:00+07:00',
    '51000000-0000-0000-0000-000000000001'
  ),
  (
    '61000000-0000-0000-0000-000000000002',
    '11111111-1111-4111-8111-111111111111',
    'announcement',
    'Welcome dinner moved earlier',
    'Welcome dinner now starts at 18:15. Please regroup in the lobby at 17:45 for a short briefing.',
    'authenticated',
    true,
    90,
    'published',
    '2026-03-06T18:00:00+07:00',
    '2026-03-06T18:00:00+07:00',
    '2026-03-06T18:00:00+07:00',
    '51000000-0000-0000-0000-000000000002'
  ),
  (
    '61000000-0000-0000-0000-000000000003',
    '22222222-2222-4222-8222-222222222222',
    'normal',
    'Scarf tips for the old town evening',
    'Temperature drops quickly after sunset. A scarf and a light jacket are enough if you plan to walk around after dinner.',
    'authenticated',
    false,
    0,
    'published',
    '2026-03-08T09:00:00+07:00',
    '2026-03-08T09:00:00+07:00',
    '2026-03-08T09:00:00+07:00',
    null
  ),
  (
    '61000000-0000-0000-0000-000000000004',
    '33333333-3333-4333-8333-333333333333',
    'normal',
    'Caffeine stop near the hotel',
    'Found a quiet cafe 5 minutes from the hotel with solid coffee and enough tables for a small team sync.',
    'authenticated',
    false,
    0,
    'published',
    '2026-03-07T12:15:00+07:00',
    '2026-03-07T12:15:00+07:00',
    '2026-03-07T12:15:00+07:00',
    null
  ),
  (
    '61000000-0000-0000-0000-000000000005',
    '22222222-2222-4222-8222-222222222222',
    'photo',
    'Morning light in Lijiang Old Town',
    'A first look at the streets we will probably keep revisiting all week.',
    'authenticated',
    false,
    0,
    'published',
    '2026-03-08T07:40:00+07:00',
    '2026-03-08T07:40:00+07:00',
    '2026-03-08T07:40:00+07:00',
    null
  ),
  (
    '61000000-0000-0000-0000-000000000006',
    '33333333-3333-4333-8333-333333333333',
    'photo',
    'Team scouting walk',
    'A few location snaps from the afternoon scouting route.',
    'authenticated',
    false,
    0,
    'published',
    '2026-03-06T15:45:00+07:00',
    '2026-03-06T15:45:00+07:00',
    '2026-03-06T15:45:00+07:00',
    null
  ),
  (
    '61000000-0000-0000-0000-000000000007',
    '11111111-1111-4111-8111-111111111111',
    'system',
    'Airport check-in reminder',
    'System reminder: please arrive at the SGN group check-in counter no later than 05:30 on departure day.',
    'authenticated',
    false,
    0,
    'published',
    '2026-03-05T10:00:00+07:00',
    '2026-03-05T10:00:00+07:00',
    '2026-03-05T10:00:00+07:00',
    null
  )
on conflict (id) do update
set
  post_type = excluded.post_type,
  title = excluded.title,
  content = excluded.content,
  visibility = excluded.visibility,
  is_pinned = excluded.is_pinned,
  pin_priority = excluded.pin_priority,
  status = excluded.status,
  published_at = excluded.published_at,
  updated_at = excluded.updated_at,
  legacy_announcement_id = excluded.legacy_announcement_id;

insert into public.post_media (id, post_id, media_type, media_url, thumbnail_url, sort_order)
values
  (
    '71000000-0000-0000-0000-000000000001',
    '61000000-0000-0000-0000-000000000005',
    'image',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=600&q=60',
    0
  ),
  (
    '71000000-0000-0000-0000-000000000002',
    '61000000-0000-0000-0000-000000000006',
    'image',
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=60',
    0
  ),
  (
    '71000000-0000-0000-0000-000000000003',
    '61000000-0000-0000-0000-000000000006',
    'image',
    'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=600&q=60',
    1
  ),
  (
    '71000000-0000-0000-0000-000000000004',
    '61000000-0000-0000-0000-000000000006',
    'image',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=60',
    2
  )
on conflict (id) do update
set
  media_url = excluded.media_url,
  thumbnail_url = excluded.thumbnail_url,
  sort_order = excluded.sort_order;

insert into public.post_comments (id, post_id, author_id, parent_comment_id, content, created_at, updated_at)
values
  (
    '81000000-0000-0000-0000-000000000001',
    '61000000-0000-0000-0000-000000000003',
    '33333333-3333-4333-8333-333333333333',
    null,
    'Good call. I am also packing a thin scarf because the wind gets stronger near the square.',
    '2026-03-08T09:18:00+07:00',
    '2026-03-08T09:18:00+07:00'
  ),
  (
    '81000000-0000-0000-0000-000000000002',
    '61000000-0000-0000-0000-000000000005',
    '11111111-1111-4111-8111-111111111111',
    null,
    'Keep these references. We can use them in the arrival guide.',
    '2026-03-08T08:10:00+07:00',
    '2026-03-08T08:10:00+07:00'
  ),
  (
    '81000000-0000-0000-0000-000000000003',
    '61000000-0000-0000-0000-000000000001',
    '22222222-2222-4222-8222-222222222222',
    null,
    'Received. I will keep the passport in my carry-on for day 1.',
    '2026-03-07T08:45:00+07:00',
    '2026-03-07T08:45:00+07:00'
  )
on conflict (id) do update
set
  content = excluded.content,
  updated_at = excluded.updated_at;

insert into public.post_reactions (id, post_id, user_id, reaction_type, created_at)
values
  (
    '91000000-0000-0000-0000-000000000001',
    '61000000-0000-0000-0000-000000000001',
    '22222222-2222-4222-8222-222222222222',
    'like',
    '2026-03-07T08:46:00+07:00'
  ),
  (
    '91000000-0000-0000-0000-000000000002',
    '61000000-0000-0000-0000-000000000003',
    '11111111-1111-4111-8111-111111111111',
    'love',
    '2026-03-08T09:20:00+07:00'
  ),
  (
    '91000000-0000-0000-0000-000000000003',
    '61000000-0000-0000-0000-000000000005',
    '33333333-3333-4333-8333-333333333333',
    'love',
    '2026-03-08T08:12:00+07:00'
  ),
  (
    '91000000-0000-0000-0000-000000000004',
    '61000000-0000-0000-0000-000000000006',
    '22222222-2222-4222-8222-222222222222',
    'like',
    '2026-03-06T16:00:00+07:00'
  )
on conflict (id) do update
set reaction_type = excluded.reaction_type;

insert into public.landing_media (type, image_url, storage_path, title, sort_order, is_active)
values
  ('hero_background', 'https://images8.alphacoders.com/560/thumb-1920-560909.jpg', 'external/lijiang-pagoda-reflections.jpg', 'Lijiang Pagoda Reflections', 1, true),
  ('hero_background', 'https://images7.alphacoders.com/573/thumb-1920-573227.jpg', 'external/lijiang-village-twilight.jpg', 'Lijiang Village Twilight', 2, true),
  ('hero_background', 'https://images5.alphacoders.com/573/thumb-1920-573228.jpg', 'external/lijiang-night-elegance.jpg', 'Lijiang Night Elegance', 3, true),
  ('hero_background', 'https://images5.alphacoders.com/573/thumb-1920-573225.jpg', 'external/lijiang-village-rooftops.jpg', 'Lijiang Village Rooftops', 4, true)
on conflict do nothing;

create or replace function pg_temp.seed_uuid(seed text)
returns uuid
language sql
immutable
as $$
  select (
    substr(md5(seed), 1, 8) || '-' ||
    substr(md5(seed), 9, 4) || '-4' ||
    substr(md5(seed), 14, 3) || '-8' ||
    substr(md5(seed), 18, 3) || '-' ||
    substr(md5(seed), 21, 12)
  )::uuid;
$$;

create or replace function pg_temp.pick(items text[], item_index integer)
returns text
language sql
immutable
as $$
  select items[1 + mod(greatest(item_index, 1) - 1, array_length(items, 1))];
$$;

create or replace function pg_temp.profile_uuid(profile_index integer)
returns uuid
language sql
immutable
as $$
  select case
    when profile_index = 1 then '11111111-1111-4111-8111-111111111111'::uuid
    when profile_index = 2 then '22222222-2222-4222-8222-222222222222'::uuid
    when profile_index = 3 then '33333333-3333-4333-8333-333333333333'::uuid
    else pg_temp.seed_uuid('profile:' || (profile_index - 3)::text)
  end;
$$;

do $seed$
declare
  first_names text[] := array[
    'An', 'Bao', 'Binh', 'Chi', 'Dao', 'Duc', 'Giang', 'Ha', 'Hanh', 'Hieu', 'Khanh', 'Lam',
    'Lan', 'Linh', 'Long', 'Mai', 'Minh', 'Ngan', 'Ngoc', 'Nhi', 'Phuc', 'Quang', 'Trang', 'Vy'
  ];
  last_names text[] := array[
    'Nguyen', 'Tran', 'Le', 'Pham', 'Hoang', 'Phan', 'Vu', 'Vo', 'Dang', 'Bui', 'Do', 'Ly'
  ];
  airport_codes text[] := array['SGN', 'HAN', 'DAD', 'CXR', 'PQC', 'BKK', 'SIN', 'KUL', 'PNH', 'HKG'];
  airlines text[] := array['Vietnam Airlines', 'VietJet Air', 'Bamboo Airways', 'China Eastern', 'AirAsia', 'Singapore Airlines'];
  location_names text[] := array[
    'Hotel lobby',
    'Old Town North Gate',
    'Black Dragon Pool',
    'Jade Dragon Snow Mountain base',
    'Baisha village studio',
    'Team shuttle bay',
    'Rooftop briefing room',
    'Moonlight plaza',
    'Culture walk checkpoint',
    'South coach parking',
    'Tea house terrace',
    'Operations desk'
  ];
  schedule_titles text[] := array[
    'Breakfast briefing',
    'Transit to venue',
    'Walkthrough checkpoint',
    'Photo stop',
    'Production sync',
    'Team dinner',
    'Check-in window',
    'Bus regroup',
    'Market exploration',
    'Recap session',
    'Vendor alignment',
    'Crew handoff'
  ];
  schedule_descriptions text[] := array[
    'Use this block to align timing, transport, and owner handoff before movement.',
    'Designed to stress-test list rendering and image association in local QA.',
    'Keep a compact layer and charger ready because weather and battery drain shift quickly.',
    'This slot intentionally mirrors a realistic trip cadence with room for spillover.',
    'Helpful for verifying admin CRUD, sort order behavior, and empty-state transitions.',
    'Use this record to validate long descriptions, text wrapping, and mobile layout density.'
  ];
  announcement_topics text[] := array[
    'Passport copy reminder',
    'Lobby regroup timing',
    'Weather shift update',
    'Cable car readiness',
    'Evening transport note',
    'Breakfast voucher reminder',
    'Badge pickup window',
    'Photography etiquette',
    'Altitude adjustment tip',
    'Bus departure gate',
    'Check-out packing notice',
    'Dinner seating update'
  ];
  post_titles text[] := array[
    'Quiet coffee stop',
    'Packing layer check',
    'Old town crowd pattern',
    'Shuttle timing note',
    'Snack restock tip',
    'Sunrise photo angle',
    'Good tea corner',
    'Rain cover reminder',
    'Walking shoe verdict',
    'Cable car queue snapshot',
    'Market route shortcut',
    'Night stroll mood'
  ];
  post_bodies text[] := array[
    'Crowd flow was smoother than expected and the stop felt manageable even with a full group.',
    'This is the kind of update that helps when checking feed density, truncation, and card balance.',
    'Worth keeping in the local dataset because it mixes practical detail with enough copy for layout testing.',
    'I would keep a small buffer before the next movement block because the transfer path is slower than it looks.',
    'The lighting changed quickly, so this makes a good dummy record for verifying photo-first posts.',
    'Useful reference for seeing how repeated community updates stack inside the home feed.'
  ];
  question_stems text[] := array[
    'Will there be a backup power strip near',
    'Can we leave luggage at',
    'Is the team dinner vegetarian-friendly at',
    'What time should we regroup after',
    'Do we need printed IDs for',
    'Will there be spare jackets on',
    'Can we shoot extra footage around',
    'Is there a faster route back from',
    'Should we expect rain before',
    'Are there quiet work corners near',
    'Can we charge cameras during',
    'Will medical support be nearby at'
  ];
  reply_stems text[] := array[
    'Ops confirmed there is enough buffer for this block.',
    'Please assume the stricter timing and regroup 10 minutes early.',
    'Yes, but keep the team lead posted before anyone breaks away.',
    'We will publish a pinned reminder if the route changes again.',
    'Local crew has already reserved a fallback option for this case.',
    'If weather shifts, the indoor backup route becomes the default.'
  ];
  poll_stems text[] := array[
    'Which dinner slot feels best after',
    'What content focus should lead the recap after',
    'Which transfer buffer is safest before',
    'What pace should the old town walk follow after',
    'Which meeting format works best near',
    'Where should the next team photo happen after'
  ];
  content_topics text[] := array[
    'Arrival checklist',
    'Weather pack list',
    'Team etiquette',
    'Admin escalation route',
    'Room coordination',
    'Transit fallback',
    'Health support',
    'Photo guidance',
    'Meeting ritual',
    'Content capture',
    'Route backup',
    'Departure prep'
  ];
  page_paths text[] := array[
    '/',
    '/dashboard',
    '/flights',
    '/schedule',
    '/home',
    '/admin/posts',
    '/admin/schedule',
    '/admin/flights',
    '/admin/content',
    '/public'
  ];
  image_bases text[] := array[
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4',
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c',
    'https://images.unsplash.com/photo-1493246507139-91e8fad9978e',
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee',
    'https://images.unsplash.com/photo-1501785888041-af3ef285b470',
    'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b',
    'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e'
  ];
  generated_profiles integer := 48;
  total_profiles integer := 51;
  total_participants integer := 50;
  total_schedule_items integer := 60;
  total_posts integer := 84;
  total_public_questions integer := 72;
  total_polls integer := 15;
  base_trip_start timestamptz := date_trunc('day', now()) + interval '35 days';
  display_name text;
  email text;
  profile_id uuid;
  flight_id uuid;
  schedule_item_id uuid;
  post_id uuid;
  question_id uuid;
  poll_id uuid;
  option_id uuid;
  author_id uuid;
  outbound_flight_id uuid;
  return_flight_id uuid;
  ts timestamptz;
  slot integer;
  media_count integer;
  option_count integer;
  is_guest_question boolean;
  generated_title text;
  generated_content text;
begin
  for i in 1..generated_profiles loop
    display_name := format(
      '%s %s',
      pg_temp.pick(first_names, i),
      pg_temp.pick(last_names, (i * 2) - 1)
    );
    email := lower(replace(display_name, ' ', '.')) || '.' || lpad(i::text, 2, '0') || '@lijiang.local';
    profile_id := pg_temp.profile_uuid(i + 3);
    ts := now() - ((generated_profiles - i + 1) * interval '6 hours');

    insert into auth.users (
      id,
      instance_id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token,
      is_super_admin
    )
    values (
      profile_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      email,
      crypt('password123', gen_salt('bf')),
      ts,
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('display_name', display_name),
      ts,
      ts,
      '',
      '',
      '',
      '',
      false
    )
    on conflict (id) do update
    set
      email = excluded.email,
      raw_user_meta_data = excluded.raw_user_meta_data,
      updated_at = excluded.updated_at;

    insert into public.profiles (id, email, display_name, avatar_url, created_at, updated_at)
    values (
      profile_id,
      email,
      display_name,
      format('https://api.dicebear.com/9.x/adventurer/svg?seed=%s', replace(display_name, ' ', '')),
      ts,
      ts
    )
    on conflict (id) do update
    set
      email = excluded.email,
      display_name = excluded.display_name,
      avatar_url = excluded.avatar_url,
      updated_at = excluded.updated_at;

    insert into public.user_roles (user_id, role, created_at)
    values (profile_id, 'user', ts)
    on conflict (user_id) do update
    set role = excluded.role;
  end loop;

  for i in 1..60 loop
    flight_id := pg_temp.seed_uuid('flight:' || i::text);
    ts := base_trip_start
      + ((i - 1) % 10) * interval '6 hours'
      + ((i - 1) / 10) * interval '1 day';

    insert into public.flights (
      id,
      code,
      direction,
      origin_airport,
      destination_airport,
      airline,
      departure_time,
      arrival_time,
      notes,
      created_at,
      updated_at
    )
    values (
      flight_id,
      format('LJ%s', lpad((1800 + i)::text, 4, '0')),
      case when i <= 30 then 'departure'::public.flight_direction else 'return'::public.flight_direction end,
      case when i <= 30 then pg_temp.pick(airport_codes, i) else 'LJG' end,
      case when i <= 30 then 'LJG' else pg_temp.pick(airport_codes, i) end,
      pg_temp.pick(airlines, i),
      ts,
      ts + interval '4 hours 25 minutes',
      format('Seat block %s. Buffer check opens 45 minutes before departure.', ((i - 1) % 6) + 1),
      ts - interval '14 days',
      ts - interval '14 days'
    )
    on conflict (id) do update
    set
      code = excluded.code,
      direction = excluded.direction,
      origin_airport = excluded.origin_airport,
      destination_airport = excluded.destination_airport,
      airline = excluded.airline,
      departure_time = excluded.departure_time,
      arrival_time = excluded.arrival_time,
      notes = excluded.notes,
      updated_at = excluded.updated_at;
  end loop;

  for i in 2..total_profiles loop
    outbound_flight_id := case
      when i <= 3 then '41000000-0000-0000-0000-000000000001'::uuid
      else pg_temp.seed_uuid('flight:' || (((i - 2) % 30) + 1)::text)
    end;
    return_flight_id := case
      when i <= 3 then '41000000-0000-0000-0000-000000000002'::uuid
      else pg_temp.seed_uuid('flight:' || (((i - 2) % 30) + 31)::text)
    end;
    ts := now() - ((i - 1) * interval '3 hours');

    insert into public.user_allocations (
      id,
      user_id,
      outbound_flight_id,
      return_flight_id,
      bus_number,
      hotel_room_number,
      created_at,
      updated_at
    )
    values (
      pg_temp.seed_uuid('allocation:' || i::text),
      pg_temp.profile_uuid(i),
      outbound_flight_id,
      return_flight_id,
      format('Bus-%s', lpad((((i - 2) % 8) + 1)::text, 2, '0')),
      format('%s%s', chr(64 + (((i - 2) % 5) + 1)), 300 + i),
      ts,
      ts
    )
    on conflict (user_id) do update
    set
      outbound_flight_id = excluded.outbound_flight_id,
      return_flight_id = excluded.return_flight_id,
      bus_number = excluded.bus_number,
      hotel_room_number = excluded.hotel_room_number,
      updated_at = excluded.updated_at;

    insert into public.user_submissions (
      id,
      user_id,
      passport_status,
      visa_status,
      required_documents_status,
      notes,
      created_at,
      updated_at
    )
    values (
      pg_temp.seed_uuid('submission:' || i::text),
      pg_temp.profile_uuid(i),
      case when i % 9 = 0 then 'pending re-check' else 'submitted' end,
      case when i % 7 = 0 then 'not required' else 'approved' end,
      case when i % 8 = 0 then 'needs signature' else 'complete' end,
      format('Local dummy submission set %s for admin workflow review.', lpad((i - 1)::text, 2, '0')),
      ts,
      ts
    )
    on conflict (user_id) do update
    set
      passport_status = excluded.passport_status,
      visa_status = excluded.visa_status,
      required_documents_status = excluded.required_documents_status,
      notes = excluded.notes,
      updated_at = excluded.updated_at;
  end loop;

  for i in 1..240 loop
    ts := now() - (i * interval '35 minutes');
    insert into public.page_views (id, user_id, page_path, viewed_at, metadata)
    values (
      pg_temp.seed_uuid('page-view:' || i::text),
      case when i % 11 = 0 then null else pg_temp.profile_uuid(((i - 1) % total_profiles) + 1) end,
      pg_temp.pick(page_paths, i),
      ts,
      jsonb_build_object(
        'source', case when i % 4 = 0 then 'mobile-web' else 'desktop-web' end,
        'seed_batch', 'dense-local-fixture',
        'sequence', i
      )
    )
    on conflict (id) do update
    set
      user_id = excluded.user_id,
      page_path = excluded.page_path,
      viewed_at = excluded.viewed_at,
      metadata = excluded.metadata;
  end loop;

  for i in 1..total_schedule_items loop
    slot := ((i - 1) % 6) + 1;
    schedule_item_id := pg_temp.seed_uuid('schedule-item:' || i::text);
    ts := base_trip_start + (((i - 1) / 6) * interval '1 day');

    insert into public.schedule_items (
      id,
      day_number,
      time_block,
      title,
      location,
      time_range,
      description,
      sort_order,
      created_at,
      updated_at
    )
    values (
      schedule_item_id,
      least(10, ((i - 1) / 6) + 1),
      case
        when slot <= 2 then 'morning'::public.time_block
        when slot <= 4 then 'afternoon'::public.time_block
        else 'evening'::public.time_block
      end,
      format('%s #%s', pg_temp.pick(schedule_titles, i), lpad(i::text, 2, '0')),
      pg_temp.pick(location_names, i),
      case slot
        when 1 then '07:00 - 08:20'
        when 2 then '09:00 - 10:30'
        when 3 then '12:30 - 14:00'
        when 4 then '15:00 - 16:30'
        when 5 then '18:00 - 19:30'
        else '20:00 - 21:30'
      end,
      format(
        '%s Focus area: %s. Owner lane: %s.',
        pg_temp.pick(schedule_descriptions, i),
        pg_temp.pick(content_topics, i),
        pg_temp.pick(location_names, i + 4)
      ),
      slot,
      ts,
      ts
    )
    on conflict (id) do update
    set
      day_number = excluded.day_number,
      time_block = excluded.time_block,
      title = excluded.title,
      location = excluded.location,
      time_range = excluded.time_range,
      description = excluded.description,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at;
  end loop;

  for i in 1..90 loop
    schedule_item_id := pg_temp.seed_uuid('schedule-item:' || (((i - 1) % total_schedule_items) + 1)::text);

    insert into public.schedule_item_images (
      id,
      schedule_item_id,
      image_url,
      sort_order,
      source_type,
      created_at
    )
    values (
      pg_temp.seed_uuid('schedule-image:' || i::text),
      schedule_item_id,
      format(
        '%s?auto=format&fit=crop&w=1400&q=80&sig=schedule-%s',
        pg_temp.pick(image_bases, i),
        i
      ),
      (i - 1) / total_schedule_items,
      case when i % 4 = 0 then 'fallback'::public.image_source else 'admin'::public.image_source end,
      now() - (i * interval '5 hours')
    )
    on conflict (id) do update
    set
      schedule_item_id = excluded.schedule_item_id,
      image_url = excluded.image_url,
      sort_order = excluded.sort_order,
      source_type = excluded.source_type;
  end loop;

  for i in 1..60 loop
    ts := now() - (i * interval '4 hours');
    insert into public.content_blocks (
      id,
      slug,
      title,
      content_markdown,
      sort_order,
      created_at,
      updated_at
    )
    values (
      pg_temp.seed_uuid('content-block:' || i::text),
      format('guide-section-%s', lpad(i::text, 2, '0')),
      format('%s #%s', pg_temp.pick(content_topics, i), lpad(i::text, 2, '0')),
      format(
        '### %s' || E'\n\n' ||
        '- Focus: %s' || E'\n' ||
        '- Owner: %s' || E'\n' ||
        '- Local QA note: generated seed for dense CMS testing.' || E'\n\n' ||
        '%s',
        pg_temp.pick(content_topics, i),
        pg_temp.pick(location_names, i),
        pg_temp.pick(first_names, i),
        pg_temp.pick(schedule_descriptions, i)
      ),
      i,
      ts,
      ts
    )
    on conflict (id) do update
    set
      slug = excluded.slug,
      title = excluded.title,
      content_markdown = excluded.content_markdown,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at;
  end loop;

  for i in 1..60 loop
    generated_title := format('%s #%s', pg_temp.pick(announcement_topics, i), lpad((i + 2)::text, 2, '0'));
    generated_content := format(
      '%s Please use %s as the main checkpoint and keep a 10-minute safety buffer before %s.',
      pg_temp.pick(schedule_descriptions, i),
      pg_temp.pick(location_names, i),
      pg_temp.pick(schedule_titles, i + 1)
    );
    ts := now() - (i * interval '6 hours');

    insert into public.announcements (
      id,
      title,
      content,
      severity,
      is_pinned,
      is_public,
      published_at,
      created_at,
      updated_at,
      expires_at
    )
    values (
      pg_temp.seed_uuid('announcement:' || i::text),
      generated_title,
      generated_content,
      case
        when i % 10 = 0 then 'critical'::public.announcement_severity
        when i % 3 = 0 then 'warning'::public.announcement_severity
        else 'info'::public.announcement_severity
      end,
      i <= 8,
      i <= 48,
      ts,
      ts,
      ts,
      case when i % 4 = 0 then ts + interval '5 days' else null end
    )
    on conflict (id) do update
    set
      title = excluded.title,
      content = excluded.content,
      severity = excluded.severity,
      is_pinned = excluded.is_pinned,
      is_public = excluded.is_public,
      published_at = excluded.published_at,
      updated_at = excluded.updated_at,
      expires_at = excluded.expires_at;
  end loop;

  for i in 1..total_posts loop
    post_id := pg_temp.seed_uuid('post:' || i::text);
    author_id := pg_temp.profile_uuid(((i - 1) % total_profiles) + 1);
    ts := now() - (i * interval '2 hours');

    if i <= 12 then
      generated_title := format('%s #%s', pg_temp.pick(announcement_topics, i), lpad((i + 10)::text, 2, '0'));
      generated_content := format(
        'Pinned local announcement sample %s. Main regroup point: %s. Keep backup transport aligned before %s.',
        lpad(i::text, 2, '0'),
        pg_temp.pick(location_names, i),
        pg_temp.pick(schedule_titles, i + 2)
      );
    else
      generated_title := format('%s #%s', pg_temp.pick(post_titles, i), lpad(i::text, 2, '0'));
      generated_content := format(
        '%s %s Reference point: %s.',
        pg_temp.pick(post_bodies, i),
        pg_temp.pick(schedule_descriptions, i + 2),
        pg_temp.pick(location_names, i + 3)
      );
    end if;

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
      created_at,
      updated_at,
      legacy_announcement_id
    )
    values (
      post_id,
      author_id,
      case
        when i <= 12 then 'announcement'
        when i % 5 = 0 then 'photo'
        when i % 9 = 0 then 'system'
        else 'normal'
      end,
      generated_title,
      generated_content,
      case when i % 11 = 0 then 'admin' else 'authenticated' end,
      i <= 6,
      case when i <= 6 then 70 - i else 0 end,
      case
        when i > 72 and i % 2 = 0 then 'draft'
        when i > 72 then 'archived'
        else 'published'
      end,
      case when i > 72 and i % 2 = 0 then null else ts end,
      ts,
      ts,
      case when i <= 12 then pg_temp.seed_uuid('announcement:' || i::text) else null end
    )
    on conflict (id) do update
    set
      author_id = excluded.author_id,
      post_type = excluded.post_type,
      title = excluded.title,
      content = excluded.content,
      visibility = excluded.visibility,
      is_pinned = excluded.is_pinned,
      pin_priority = excluded.pin_priority,
      status = excluded.status,
      published_at = excluded.published_at,
      updated_at = excluded.updated_at,
      legacy_announcement_id = excluded.legacy_announcement_id;

    if i > 12 and i % 5 = 0 then
      media_count := 1 + (i % 3);
      for j in 1..media_count loop
        insert into public.post_media (
          id,
          post_id,
          media_type,
          media_url,
          thumbnail_url,
          sort_order,
          created_at
        )
        values (
          pg_temp.seed_uuid(format('post-media:%s:%s', i, j)),
          post_id,
          'image',
          format(
            '%s?auto=format&fit=crop&w=1400&q=80&sig=post-%s-%s',
            pg_temp.pick(image_bases, i + j),
            i,
            j
          ),
          format(
            '%s?auto=format&fit=crop&w=600&q=60&sig=post-thumb-%s-%s',
            pg_temp.pick(image_bases, i + j + 1),
            i,
            j
          ),
          j - 1,
          ts
        )
        on conflict (id) do update
        set
          media_url = excluded.media_url,
          thumbnail_url = excluded.thumbnail_url,
          sort_order = excluded.sort_order;
      end loop;
    end if;
  end loop;

  for i in 1..120 loop
    insert into public.post_comments (
      id,
      post_id,
      author_id,
      parent_comment_id,
      content,
      created_at,
      updated_at
    )
    values (
      pg_temp.seed_uuid('post-comment-root:' || i::text),
      pg_temp.seed_uuid('post:' || (((i - 1) % 72) + 1)::text),
      pg_temp.profile_uuid(((i + 1) % total_profiles) + 1),
      null,
      format(
        'Root comment %s for local feed testing. %s',
        lpad(i::text, 3, '0'),
        pg_temp.pick(post_bodies, i)
      ),
      now() - (i * interval '75 minutes'),
      now() - (i * interval '75 minutes')
    )
    on conflict (id) do update
    set
      content = excluded.content,
      updated_at = excluded.updated_at;
  end loop;

  for i in 1..40 loop
    insert into public.post_comments (
      id,
      post_id,
      author_id,
      parent_comment_id,
      content,
      created_at,
      updated_at
    )
    values (
      pg_temp.seed_uuid('post-comment-reply:' || i::text),
      pg_temp.seed_uuid('post:' || (((i - 1) % 72) + 1)::text),
      pg_temp.profile_uuid(((i + 9) % total_profiles) + 1),
      pg_temp.seed_uuid('post-comment-root:' || (((i - 1) % 120) + 1)::text),
      format(
        'Reply thread %s. %s',
        lpad(i::text, 2, '0'),
        pg_temp.pick(reply_stems, i)
      ),
      now() - (i * interval '55 minutes'),
      now() - (i * interval '55 minutes')
    )
    on conflict (id) do update
    set
      content = excluded.content,
      updated_at = excluded.updated_at;
  end loop;

  for i in 1..216 loop
    insert into public.post_reactions (id, post_id, user_id, reaction_type, created_at)
    values (
      pg_temp.seed_uuid('post-reaction:' || i::text),
      pg_temp.seed_uuid('post:' || (((i - 1) % 18) + 1)::text),
      pg_temp.profile_uuid(((i - 1) / 18) + 2),
      case
        when i % 3 = 0 then 'haha'
        when i % 2 = 0 then 'love'
        else 'like'
      end,
      now() - (i * interval '20 minutes')
    )
    on conflict do nothing;
  end loop;

  for i in 1..total_public_questions loop
    question_id := pg_temp.seed_uuid('qa-question:' || i::text);
    is_guest_question := (i % 4 = 0);
    ts := now() - (i * interval '90 minutes');

    insert into public.qa_questions (
      id,
      author_id,
      guest_email,
      guest_name,
      content,
      is_anonymous,
      is_pinned,
      is_public,
      created_at,
      updated_at
    )
    values (
      question_id,
      case when is_guest_question then null else pg_temp.profile_uuid(((i + 2) % total_profiles) + 1) end,
      case when is_guest_question and i % 2 = 0 then format('guest%s@lijiang.local', lpad(i::text, 2, '0')) else null end,
      case when is_guest_question then format('%s Guest', pg_temp.pick(first_names, i)) else null end,
      format(
        '%s %s?',
        pg_temp.pick(question_stems, i),
        lower(pg_temp.pick(location_names, i + 1))
      ),
      is_guest_question,
      i <= 6,
      i % 9 <> 0,
      ts,
      ts
    )
    on conflict (id) do update
    set
      author_id = excluded.author_id,
      guest_email = excluded.guest_email,
      guest_name = excluded.guest_name,
      content = excluded.content,
      is_anonymous = excluded.is_anonymous,
      is_pinned = excluded.is_pinned,
      is_public = excluded.is_public,
      updated_at = excluded.updated_at;
  end loop;

  for i in 1..120 loop
    insert into public.qa_replies (
      id,
      question_id,
      parent_reply_id,
      author_id,
      content,
      depth,
      created_at,
      updated_at
    )
    values (
      pg_temp.seed_uuid('qa-reply:' || i::text),
      pg_temp.seed_uuid('qa-question:' || (((i - 1) % total_public_questions) + 1)::text),
      null,
      pg_temp.profile_uuid(case when i % 5 = 0 then 1 else ((i + 5) % total_profiles) + 1 end),
      format(
        'Reply %s. %s',
        lpad(i::text, 3, '0'),
        pg_temp.pick(reply_stems, i)
      ),
      0,
      now() - (i * interval '70 minutes'),
      now() - (i * interval '70 minutes')
    )
    on conflict (id) do update
    set
      content = excluded.content,
      updated_at = excluded.updated_at;
  end loop;

  for i in 1..192 loop
    insert into public.qa_likes (id, question_id, user_id, created_at)
    values (
      pg_temp.seed_uuid('qa-like:' || i::text),
      pg_temp.seed_uuid('qa-question:' || (((i - 1) % 12) + 1)::text),
      pg_temp.profile_uuid(((i - 1) / 12) + 2),
      now() - (i * interval '25 minutes')
    )
    on conflict do nothing;
  end loop;

  for i in 1..total_polls loop
    poll_id := pg_temp.seed_uuid('qa-poll:' || i::text);
    ts := now() - (i * interval '5 hours');

    insert into public.qa_polls (id, question, created_by, created_at, updated_at)
    values (
      poll_id,
      format(
        '%s %s?',
        pg_temp.pick(poll_stems, i),
        lower(pg_temp.pick(location_names, i + 2))
      ),
      pg_temp.profile_uuid(case when i % 4 = 0 then 1 else ((i + 7) % total_profiles) + 1 end),
      ts,
      ts
    )
    on conflict (id) do update
    set
      question = excluded.question,
      created_by = excluded.created_by,
      updated_at = excluded.updated_at;

    option_count := 4;
    for j in 1..option_count loop
      option_id := pg_temp.seed_uuid(format('qa-poll-option:%s:%s', i, j));
      insert into public.qa_poll_options (id, poll_id, text, sort_order, created_at)
      values (
        option_id,
        poll_id,
        format(
          '%s option %s',
          pg_temp.pick(content_topics, i + j),
          j
        ),
        j - 1,
        ts
      )
      on conflict (id) do update
      set
        text = excluded.text,
        sort_order = excluded.sort_order;
    end loop;
  end loop;

  for i in 1..180 loop
    insert into public.qa_poll_votes (id, poll_option_id, user_id, created_at)
    values (
      pg_temp.seed_uuid('qa-poll-vote:' || i::text),
      pg_temp.seed_uuid(
        format(
          'qa-poll-option:%s:%s',
          (((i - 1) % total_polls) + 1),
          (((i - 1) / total_polls) % 4) + 1
        )
      ),
      pg_temp.profile_uuid(((i - 1) % 18) + 2),
      now() - (i * interval '18 minutes')
    )
    on conflict do nothing;
  end loop;

  for i in 5..12 loop
    ts := now() - (i * interval '10 hours');
    insert into public.landing_media (
      id,
      type,
      image_url,
      storage_path,
      title,
      sort_order,
      is_active,
      created_at,
      updated_at
    )
    values (
      pg_temp.seed_uuid('landing-media:' || i::text),
      'hero_background',
      format(
        '%s?auto=format&fit=crop&w=1800&q=80&sig=landing-%s',
        pg_temp.pick(image_bases, i),
        i
      ),
      format('external/generated-landing-%s.jpg', lpad(i::text, 2, '0')),
      format('Generated Landing Scene %s', lpad(i::text, 2, '0')),
      i,
      true,
      ts,
      ts
    )
    on conflict (id) do update
    set
      image_url = excluded.image_url,
      storage_path = excluded.storage_path,
      title = excluded.title,
      sort_order = excluded.sort_order,
      is_active = excluded.is_active,
      updated_at = excluded.updated_at;
  end loop;
end
$seed$;

select public.bootstrap_journey_from_sources();
