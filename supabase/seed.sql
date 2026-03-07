insert into public.flights (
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
    'VN1890',
    'return',
    'LJG',
    'SGN',
    'Vietnam Airlines',
    '2026-04-18T14:15:00+08:00',
    '2026-04-18T18:40:00+07:00',
    'Return transfer departs hotel 10:30'
  )
on conflict do nothing;

insert into public.announcements (title, content, severity, is_pinned)
values
  (
    'Bring your original passport',
    'Hotel check-in requires original passport. Please keep it with you on day 1.',
    'warning',
    true
  )
on conflict do nothing;


-- Landing page hero background images
insert into public.landing_media (type, image_url, storage_path, title, sort_order, is_active)
values
  ('hero_background', 'https://images8.alphacoders.com/560/thumb-1920-560909.jpg', 'external/lijiang-pagoda-reflections.jpg', 'Lijiang Pagoda Reflections', 1, true),
  ('hero_background', 'https://images7.alphacoders.com/573/thumb-1920-573227.jpg', 'external/lijiang-village-twilight.jpg', 'Lijiang Village Twilight', 2, true),
  ('hero_background', 'https://images5.alphacoders.com/573/thumb-1920-573228.jpg', 'external/lijiang-night-elegance.jpg', 'Lijiang Night Elegance', 3, true),
  ('hero_background', 'https://images5.alphacoders.com/573/thumb-1920-573225.jpg', 'external/lijiang-village-rooftops.jpg', 'Lijiang Village Rooftops', 4, true)
on conflict do nothing;
