-- Source: Glean employee directory + Amanotes Org Chart, retrieved on 2026-03-10.
-- Purpose: keep announcement CTA team drawers populated from verified org-unit members.

create or replace function public.announcement_team_member_sync_source()
returns table(team_handle text, email text)
language sql
stable
as $$
  select source.team_handle, lower(source.email)
  from (
    values
      ('bod_support', 'ly.dang@amanotes.com'),
      ('bod_support', 'tram.nh@amanotes.com'),
      ('bod_support', 'thu.tran@amanotes.com'),

      ('data_insights', 'anh.hh@amanotes.com'),
      ('data_insights', 'nghi.nguyen@amanotes.com'),
      ('data_insights', 'phong.nt2@amanotes.com'),
      ('data_insights', 'son.tb@amanotes.com'),
      ('data_insights', 'tin.nh@amanotes.com'),
      ('data_insights', 'vu.tp@amanotes.com'),

      ('falas', 'hang.pt@amanotes.com'),
      ('falas', 'hien.pt@amanotes.com'),
      ('falas', 'huong.dnt@amanotes.com'),
      ('falas', 'linh.tm@amanotes.com'),
      ('falas', 'minh.ntm@amanotes.com'),
      ('falas', 'nga.htt@amanotes.com'),
      ('falas', 'nguyen.ttt@amanotes.com'),
      ('falas', 'thanh.nnh@amanotes.com'),
      ('falas', 'thao.nt@amanotes.com'),
      ('falas', 'tran.nnb@amanotes.com'),

      ('game_coe', 'anh.pham@amanotes.com'),
      ('game_coe', 'bao.tt@amanotes.com'),
      ('game_coe', 'dang.lh@amanotes.com'),
      ('game_coe', 'dien.duong@amanotes.com'),
      ('game_coe', 'ha.ntn@amanotes.com'),
      ('game_coe', 'hoang.la@amanotes.com'),
      ('game_coe', 'loc.th@amanotes.com'),
      ('game_coe', 'loc.vt@amanotes.com'),
      ('game_coe', 'long.nh@amanotes.com'),
      ('game_coe', 'luan.nn@amanotes.com'),
      ('game_coe', 'nam.nh@amanotes.com'),
      ('game_coe', 'ngan.nk@amanotes.com'),
      ('game_coe', 'nhi.htt@amanotes.com'),
      ('game_coe', 'nhon.tm@amanotes.com'),
      ('game_coe', 'phuc.ph@amanotes.com'),
      ('game_coe', 'quoc.nhk@amanotes.com'),
      ('game_coe', 'quoc.th@amanotes.com'),
      ('game_coe', 'son.nm@amanotes.com'),
      ('game_coe', 'tha.hv@amanotes.com'),
      ('game_coe', 'thai.nb@amanotes.com'),
      ('game_coe', 'thuan.dlc@amanotes.com'),
      ('game_coe', 'truc.pdt@amanotes.com'),
      ('game_coe', 'trung.ndt@amanotes.com'),
      ('game_coe', 'trung.nq@amanotes.com'),
      ('game_coe', 'tuan.dinh@amanotes.com'),
      ('game_coe', 'tuyen.ttk@amanotes.com'),
      ('game_coe', 'vu.hoang@amanotes.com'),
      ('game_coe', 'vu.hxa@amanotes.com'),

      ('game_liveops', 'bao.ttb@amanotes.com'),
      ('game_liveops', 'dan.tt2@amanotes.com'),
      ('game_liveops', 'diep.tth@amanotes.com'),
      ('game_liveops', 'ha.ttt@amanotes.com'),
      ('game_liveops', 'khanh.pvn@amanotes.com'),
      ('game_liveops', 'khoa.tta@amanotes.com'),
      ('game_liveops', 'linh.dt2@amanotes.com'),
      ('game_liveops', 'linh.dt@amanotes.com'),
      ('game_liveops', 'loan.dnt@amanotes.com'),
      ('game_liveops', 'long.lh@amanotes.com'),
      ('game_liveops', 'luong.pham@amanotes.com'),
      ('game_liveops', 'nam.dh@amanotes.com'),
      ('game_liveops', 'ngan.dmb@amanotes.com'),
      ('game_liveops', 'nhi.pth@amanotes.com'),
      ('game_liveops', 'nhu.le@amanotes.com'),
      ('game_liveops', 'oanh.ttp@amanotes.com'),
      ('game_liveops', 'phong.ttk@amanotes.com'),
      ('game_liveops', 'phu.h@amanotes.com'),
      ('game_liveops', 'phuc.lv@amanotes.com'),
      ('game_liveops', 'phuong.truong@amanotes.com'),
      ('game_liveops', 'quynh.lh@amanotes.com'),
      ('game_liveops', 'son.la@amanotes.com'),
      ('game_liveops', 'thach.ln@amanotes.com'),
      ('game_liveops', 'thuan.nv@amanotes.com'),
      ('game_liveops', 'tien.ta@amanotes.com'),
      ('game_liveops', 'tien.tk@amanotes.com'),
      ('game_liveops', 'toan.nm2@amanotes.com'),
      ('game_liveops', 'trung.bui@amanotes.com'),
      ('game_liveops', 'trung.dq@amanotes.com'),
      ('game_liveops', 'tuan.dh@amanotes.com'),
      ('game_liveops', 'uyen.tnm@amanotes.com'),

      ('game_new_games', 'anh.dn@amanotes.com'),
      ('game_new_games', 'anh.th@amanotes.com'),
      ('game_new_games', 'duc.nh@amanotes.com'),
      ('game_new_games', 'hai.nd@amanotes.com'),
      ('game_new_games', 'loi.ddd@amanotes.com'),
      ('game_new_games', 'long.lnt@amanotes.com'),
      ('game_new_games', 'mai.vu@amanotes.com'),
      ('game_new_games', 'minh.hn@amanotes.com'),
      ('game_new_games', 'ngan.dtt@amanotes.com'),
      ('game_new_games', 'nghi.ct@amanotes.com'),
      ('game_new_games', 'reza@amanotes.com'),
      ('game_new_games', 'sy.do@amanotes.com'),
      ('game_new_games', 'tam.nt2@amanotes.com'),
      ('game_new_games', 'thinh.pp@amanotes.com'),

      ('licensing', 'anh.tvh@amanotes.com'),
      ('licensing', 'mai.lnt@amanotes.com'),
      ('licensing', 'truong.pk@amanotes.com'),

      ('marketing', 'an.lph@amanotes.com'),
      ('marketing', 'an.lq@amanotes.com'),
      ('marketing', 'anh.ltl@amanotes.com'),
      ('marketing', 'anh.ntb@amanotes.com'),
      ('marketing', 'bao.ddg@amanotes.com'),
      ('marketing', 'dat.ot@amanotes.com'),
      ('marketing', 'duc.tm@amanotes.com'),
      ('marketing', 'duc.vtt@amanotes.com'),
      ('marketing', 'duy.vt@amanotes.com'),
      ('marketing', 'huyen.mtt@amanotes.com'),
      ('marketing', 'loc.nv@amanotes.com'),
      ('marketing', 'loi.tt@amanotes.com'),
      ('marketing', 'mai.nth@amanotes.com'),
      ('marketing', 'my.bui@amanotes.com'),
      ('marketing', 'nhi.ntp@amanotes.com'),
      ('marketing', 'tien.pd@amanotes.com'),
      ('marketing', 'tien.tt@amanotes.com'),
      ('marketing', 'trang.tt@amanotes.com'),
      ('marketing', 'trinh.btv@amanotes.com'),

      ('pc_comm', 'ha.nguyen@amanotes.com'),
      ('pc_comm', 'hanh.lm@amanotes.com'),
      ('pc_comm', 'vi.truong@amanotes.com'),

      ('people_culture', 'anh.pht@amanotes.com'),
      ('people_culture', 'ha.nguyen@amanotes.com'),
      ('people_culture', 'hanh.lm@amanotes.com'),
      ('people_culture', 'hao.lnn@amanotes.com'),
      ('people_culture', 'ngoc.hb@amanotes.com'),
      ('people_culture', 'thu.tran@amanotes.com'),
      ('people_culture', 'vi.truong@amanotes.com'),

      ('tech', 'anh.vh@amanotes.com'),
      ('tech', 'buu.lq@amanotes.com'),
      ('tech', 'dung.nq2@amanotes.com'),
      ('tech', 'hai.dothanh@amanotes.com'),
      ('tech', 'hieu.nvm@amanotes.com'),
      ('tech', 'hoang.nk@amanotes.com'),
      ('tech', 'hung.ml@amanotes.com'),
      ('tech', 'khoa.htd@amanotes.com'),
      ('tech', 'nghi.nguyen@amanotes.com'),
      ('tech', 'nguyen.lph@amanotes.com'),
      ('tech', 'phuong.nt@amanotes.com'),
      ('tech', 'quang.trannhat@amanotes.com'),
      ('tech', 'sang.phan@amanotes.com'),
      ('tech', 'tan.vq@amanotes.com'),
      ('tech', 'thuan.dt@amanotes.com'),
      ('tech', 'thu.nguyenvu@amanotes.com'),
      ('tech', 'toan.ht@amanotes.com'),
      ('tech', 'tran.tn@amanotes.com'),
      ('tech', 'tu.lg@amanotes.com'),
      ('tech', 'tuan.tm@amanotes.com'),
      ('tech', 'ty.tv@amanotes.com')
  ) as source(team_handle, email);
$$;

create or replace function public.sync_announcement_team_memberships_for_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is null or btrim(new.email) = '' then
    return new;
  end if;

  insert into public.team_memberships (team_id, profile_id)
  select t.id, new.id
  from public.announcement_team_member_sync_source() as source
  join public.teams as t
    on t.handle = source.team_handle
  where source.email = lower(new.email)
  on conflict (team_id, profile_id) do nothing;

  return new;
end;
$$;

drop trigger if exists profiles_sync_announcement_team_memberships on public.profiles;
create trigger profiles_sync_announcement_team_memberships
after insert or update of email on public.profiles
for each row execute function public.sync_announcement_team_memberships_for_profile();

insert into public.team_memberships (team_id, profile_id)
select distinct
  t.id,
  p.id
from public.announcement_team_member_sync_source() as source
join public.teams as t
  on t.handle = source.team_handle
join public.profiles as p
  on lower(p.email) = source.email
on conflict (team_id, profile_id) do nothing;
