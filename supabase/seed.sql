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
