-- =============================================================================
-- Lijiang 2026 – Production seed (run in Supabase SQL Editor)
-- Source: Glean MCP (2026 $5M Trip INFO DECK). Run once against production.
-- =============================================================================

-- 1. Flights (real Lijiang 2026 legs – SGN→HPH→LJG outbound, LJG→HPH→SGN return)
-- Idempotent: ON CONFLICT (code) DO UPDATE so re-run is safe.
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
  -- Outbound leg 1: SGN → HPH
  (
    'VJ272',
    'departure',
    'SGN',
    'HPH',
    'VietJet Air',
    '2026-04-14 06:00:00+07',
    '2026-04-14 08:10:00+07',
    'Outbound leg 1 – transit Hai Phong'
  ),
  -- Outbound leg 2: HPH → LJG
  (
    '8L876',
    'departure',
    'HPH',
    'LJG',
    'Lucky Air',
    '2026-04-14 13:20:00+07',
    '2026-04-14 16:10:00+08',
    'Outbound leg 2 – arrive Lijiang'
  ),
  -- Return leg 1: LJG → HPH
  (
    '8L875',
    'return',
    'LJG',
    'HPH',
    'Lucky Air',
    '2026-04-18 11:30:00+08',
    '2026-04-18 12:20:00+07',
    'Return leg 1 – transit Hai Phong'
  ),
  -- Return leg 2: HPH → SGN
  (
    'VJ277',
    'return',
    'HPH',
    'SGN',
    'VietJet Air',
    '2026-04-18 16:35:00+07',
    '2026-04-18 18:35:00+07',
    'Return leg 2 – arrive HCMC'
  )
on conflict (code) do update set
  direction = excluded.direction,
  origin_airport = excluded.origin_airport,
  destination_airport = excluded.destination_airport,
  airline = excluded.airline,
  departure_time = excluded.departure_time,
  arrival_time = excluded.arrival_time,
  notes = excluded.notes,
  updated_at = now();

-- =============================================================================
-- 2. user_allocations / user_submissions (template – fill from your export)
-- Match participants by profiles.email. Run after profiles exist (Auth0 sync).
-- Uncomment and replace email / flight codes / room / bus with real data.
-- =============================================================================

/*
-- Example: one participant (replace with real email from PARTICIPANT LIST)
insert into public.user_allocations (user_id, outbound_flight_id, return_flight_id, bus_number, hotel_room_number)
select
  p.id,
  (select id from public.flights where code = '8L876' limit 1),   -- outbound: last leg to LJG
  (select id from public.flights where code = '8L875' limit 1),   -- return: first leg from LJG
  'Bus 01',
  '302'
from public.profiles p
where p.email = 'primary.email@amanotes.com'
on conflict (user_id) do update set
  outbound_flight_id = excluded.outbound_flight_id,
  return_flight_id = excluded.return_flight_id,
  bus_number = excluded.bus_number,
  hotel_room_number = excluded.hotel_room_number,
  updated_at = now();

-- Example: user_submissions (passport/visa/doc status from DOCUMENT SUBMIT column)
insert into public.user_submissions (user_id, passport_status, visa_status, required_documents_status, dietary_notes, notes)
select
  p.id,
  'SUBMITTED',
  null,
  'SUBMITTED',
  null,
  null
from public.profiles p
where p.email = 'primary.email@amanotes.com'
on conflict (user_id) do update set
  passport_status = coalesce(excluded.passport_status, user_submissions.passport_status),
  visa_status = coalesce(excluded.visa_status, user_submissions.visa_status),
  required_documents_status = coalesce(excluded.required_documents_status, user_submissions.required_documents_status),
  dietary_notes = coalesce(excluded.dietary_notes, user_submissions.dietary_notes),
  notes = coalesce(excluded.notes, user_submissions.notes),
  updated_at = now();
*/

-- =============================================================================
-- Bulk pattern (if you have a list of emails + flight/room/bus in CSV)
-- 1. Export PARTICIPANT LIST to CSV with columns: Primary Email, Outbound, Return, Room, Bus
-- 2. Generate INSERTs or use a script to loop and call the above pattern per row.
-- See docs/data-ingestion-mapping.md for column mapping.
-- =============================================================================

-- Initialize the Journey projection after flights and schedule source data are present.
select public.bootstrap_journey_from_sources();
