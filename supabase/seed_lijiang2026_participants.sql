-- =============================================================================
-- Lijiang 2026 – All participants + passport/document status (from Glean)
-- Run in Supabase SQL Editor AFTER profiles exist (Auth0 sync).
-- Idempotent: ON CONFLICT (user_id) DO UPDATE.
-- Source: docs/glean_lijiang2026_participants.md
-- =============================================================================

-- user_submissions: all 67 participants with RSVP=YES and DOCUMENT SUBMIT=SUBMITTED
insert into public.user_submissions (
  user_id,
  passport_status,
  visa_status,
  required_documents_status,
  dietary_notes,
  notes
)
select
  p.id,
  'SUBMITTED',
  null,
  'SUBMITTED',
  null,
  null
from public.profiles p
where p.email in (
  'tram.nh@amanotes.com',
  'son.tb@amanotes.com',
  'phong.nt2@amanotes.com',
  'hien.pt@amanotes.com',
  'nga.htt@amanotes.com',
  'thao.nt@amanotes.com',
  'hang.pt@amanotes.com',
  'nguyen.ttt@amanotes.com',
  'tran.nnb@amanotes.com',
  'huong.dnt@amanotes.com',
  'minh.ntm@amanotes.com',
  'vu.hoang@amanotes.com',
  'nhon.tm@amanotes.com',
  'tha.hv@amanotes.com',
  'nhi.htt@amanotes.com',
  'ngan.nk@amanotes.com',
  'ha.ntn@amanotes.com',
  'truc.pdt@amanotes.com',
  'nam.nh@amanotes.com',
  'thai.nb@amanotes.com',
  'dang.lh@amanotes.com',
  'anh.pham@amanotes.com',
  'long.nh@amanotes.com',
  'thuan.dlc@amanotes.com',
  'hoang.la@amanotes.com',
  'dien.duong@amanotes.com',
  'quoc.nhk@amanotes.com',
  'son.nm@amanotes.com',
  'bao.tt@amanotes.com',
  'quoc.th@amanotes.com',
  'tuyen.ttk@amanotes.com',
  'loc.vt@amanotes.com',
  'loc.th@amanotes.com',
  'vu.hxa@amanotes.com',
  'diep.tth@amanotes.com',
  'uyen.tnm@amanotes.com',
  'bao.ttb@amanotes.com',
  'tien.ta@amanotes.com',
  'ngan.dmb@amanotes.com',
  'phu.h@amanotes.com',
  'khoa.tta@amanotes.com',
  'dan.tt2@amanotes.com',
  'son.la@amanotes.com',
  'oanh.ttp@amanotes.com',
  'linh.dt2@amanotes.com',
  'nhi.pth@amanotes.com',
  'trung.dq@amanotes.com',
  'thach.ln@amanotes.com',
  'quynh.lh@amanotes.com',
  'khanh.pvn@amanotes.com',
  'phuc.lv@amanotes.com',
  'trung.bui@amanotes.com',
  'tuan.dh@amanotes.com',
  'long.lh@amanotes.com',
  'thuan.nv@amanotes.com',
  'phong.ttk@amanotes.com',
  'nam.dh@amanotes.com',
  'nghi.ct@amanotes.com',
  'duc.nh@amanotes.com',
  'long.lnt@amanotes.com',
  'anh.th@amanotes.com',
  'ngan.dtt@amanotes.com',
  'tam.nt2@amanotes.com',
  'mai.vu@amanotes.com',
  'thinh.pp@amanotes.com',
  'sy.do@amanotes.com',
  'loi.ddl@amanotes.com'
)
on conflict (user_id) do update set
  passport_status = coalesce(excluded.passport_status, user_submissions.passport_status),
  visa_status = coalesce(excluded.visa_status, user_submissions.visa_status),
  required_documents_status = coalesce(excluded.required_documents_status, user_submissions.required_documents_status),
  dietary_notes = coalesce(excluded.dietary_notes, user_submissions.dietary_notes),
  notes = coalesce(excluded.notes, user_submissions.notes),
  updated_at = now();

-- Optional: user_allocations (same participants, default outbound/return flight; room/bus TBD)
-- Uncomment and run after flights VJ272/8L876/8L875/VJ277 exist (see seed_lijiang2026_production.sql).
/*
insert into public.user_allocations (
  user_id,
  outbound_flight_id,
  return_flight_id,
  bus_number,
  hotel_room_number
)
select
  p.id,
  (select id from public.flights where code = '8L876' limit 1),
  (select id from public.flights where code = '8L875' limit 1),
  null,
  null
from public.profiles p
where p.email in (
  'tram.nh@amanotes.com', 'son.tb@amanotes.com', 'phong.nt2@amanotes.com', 'hien.pt@amanotes.com',
  'nga.htt@amanotes.com', 'thao.nt@amanotes.com', 'hang.pt@amanotes.com', 'nguyen.ttt@amanotes.com',
  'tran.nnb@amanotes.com', 'huong.dnt@amanotes.com', 'minh.ntm@amanotes.com', 'vu.hoang@amanotes.com',
  'nhon.tm@amanotes.com', 'tha.hv@amanotes.com', 'nhi.htt@amanotes.com', 'ngan.nk@amanotes.com',
  'ha.ntn@amanotes.com', 'truc.pdt@amanotes.com', 'nam.nh@amanotes.com', 'thai.nb@amanotes.com',
  'dang.lh@amanotes.com', 'anh.pham@amanotes.com', 'long.nh@amanotes.com', 'thuan.dlc@amanotes.com',
  'hoang.la@amanotes.com', 'dien.duong@amanotes.com', 'quoc.nhk@amanotes.com', 'son.nm@amanotes.com',
  'bao.tt@amanotes.com', 'quoc.th@amanotes.com', 'tuyen.ttk@amanotes.com', 'loc.vt@amanotes.com',
  'loc.th@amanotes.com', 'vu.hxa@amanotes.com', 'diep.tth@amanotes.com', 'uyen.tnm@amanotes.com',
  'bao.ttb@amanotes.com', 'tien.ta@amanotes.com', 'ngan.dmb@amanotes.com', 'phu.h@amanotes.com',
  'khoa.tta@amanotes.com', 'dan.tt2@amanotes.com', 'son.la@amanotes.com', 'oanh.ttp@amanotes.com',
  'linh.dt2@amanotes.com', 'nhi.pth@amanotes.com', 'trung.dq@amanotes.com', 'thach.ln@amanotes.com',
  'quynh.lh@amanotes.com', 'khanh.pvn@amanotes.com', 'phuc.lv@amanotes.com', 'trung.bui@amanotes.com',
  'tuan.dh@amanotes.com', 'long.lh@amanotes.com', 'thuan.nv@amanotes.com', 'phong.ttk@amanotes.com',
  'nam.dh@amanotes.com', 'nghi.ct@amanotes.com', 'duc.nh@amanotes.com', 'long.lnt@amanotes.com',
  'anh.th@amanotes.com', 'ngan.dtt@amanotes.com', 'tam.nt2@amanotes.com', 'mai.vu@amanotes.com',
  'thinh.pp@amanotes.com', 'sy.do@amanotes.com', 'loi.ddl@amanotes.com'
)
on conflict (user_id) do update set
  outbound_flight_id = coalesce(excluded.outbound_flight_id, user_allocations.outbound_flight_id),
  return_flight_id = coalesce(excluded.return_flight_id, user_allocations.return_flight_id),
  bus_number = coalesce(excluded.bus_number, user_allocations.bus_number),
  hotel_room_number = coalesce(excluded.hotel_room_number, user_allocations.hotel_room_number),
  updated_at = now();
*/
