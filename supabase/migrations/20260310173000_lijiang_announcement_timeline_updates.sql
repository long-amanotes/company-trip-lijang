do $$
declare
  announcement_author_id uuid;
  welcome_post_id uuid;
  passport_post_id uuid;
  welcome_title constant text := '[Lijiang Trip 2026: Welcome & visa preparation session] :airplane:';
  passport_title constant text := '[Lijiang Trip 2026: Passport & Profile Photo Session Details] :camera_with_flash::airplane:';
  welcome_content constant text := $welcome$
Hi Amanoters ơi @channel

Welcome mọi người đến với kênh chính thức của Lijiang Trip 2026 – $5M Special Trip! :snow_capped_mountain: :sparkles:
Đây sẽ là channel cập nhật tất cả thông tin “nóng hổi” nhất cho chuyến đi vào tháng 4 tới của chúng mình.

> Đầu tiên, để hoàn tất thủ tục visa, mọi người vui lòng lưu ý các thông tin và thực hiện theo hướng dẫn bên dưới nhé:

1. **Tham gia buổi chụp hình Passport & Profile photo**
   - :alarm_clock: Thời gian: 9:30 AM - 12:00 - Thứ Tư, ngày 11.03.2026
   - :dress: Khuyến khích mọi người mặc gọn gàng, chỉn chu để có ảnh visa đẹp nhất nhé.

2. **Kiểm tra xem bạn thuộc nhóm nào dưới đây:**
   - :white_check_mark: **GROUP A - TEAM "PASSPORT READY"**
     - Kiểm tra trạng thái chứng từ của bạn tại :identification_card: PARTICIPANT LIST
     - Nếu đã cung cấp thông tin, chỉ cần mang passport gốc đến đúng giờ buổi chụp hình để hoàn tất hồ sơ.
     - Nếu chưa cung cấp thông tin passport, direct message ngay cho @Michelle / @viiiiiii để cập nhật trước buổi chụp hình.
     - Hãy tự kiểm tra hạn passport của mình. Nếu hạn dưới 6 tháng (hết hạn trước 31/10/2026), bạn thuộc GROUP B và cần làm mới Passport.
   - :loading: **GROUP B - TEAM "PASSPORT ĐANG TRÊN ĐƯỜNG VỀ"**
     - Vẫn cần có mặt tại văn phòng để chụp ảnh chân dung profile.
     - Nếu gặp khó khăn về quy trình hoặc lo lắng không kịp timeline, liên hệ ngay @Minh Hanh để được hỗ trợ qua Agency.

> :pushpin: Lưu ý quan trọng: Nếu bạn/người thân của bạn không tham gia được buổi chụp hình, vui lòng tự chủ động scan passport, chụp ảnh profile để hoàn thiện hồ sơ visa và gửi lại cho @pc_comm không muộn hơn Sunday, 15.03.2026.

Mọi thắc mắc mọi người cứ comment ngay tại this thread hoặc direct message @pc_comm nhen.
Countdown & let's get ready for Lijiang!~ :pepe:
$welcome$;
  passport_content constant text := $passport$
Hi @channel

Để chuẩn bị cho buổi Passport scanning & chụp hình profile, team gửi đến mọi người thông tin chi tiết như sau:
- :alarm_clock: Thời gian: 9:30 AM - 11:30 AM | Thứ Tư, 11.03.2026
- :round_pushpin: Địa điểm: Game Zone + Studio Room (tầng thượng)
- :dress: Trang phục: Khuyến khích mặc gọn gàng, áo có cổ, chỉn chu. (Lưu ý: Tránh mặc áo trắng để không bị trùng màu nền ảnh thẻ).

Chi tiết khung giờ của từng Team: [LINK_INFO_DECK], https://docs.google.com/spreadsheets/d/1G0afiYeBg9XaSPR4o3YAF2kRZIVJc3PDN6n9qepHUX0/edit?gid=285453353#gid=285453353. Mọi người nhớ vui lòng có mặt đúng khung giờ để tránh phải chờ đợi lâu nhé:

- **9:00** People & Culture
- **9:30** BOD Support, Data & Insights, Licensing, Marketing
- **10:00** FALAS, Tech
- **10:30** Game - LiveOps
- **11:00** Game - COE, Game - New Games

:point_right: Đừng quên mang theo Passport
:point_right: Đừng quên mang theo Passport
:point_right: Đừng quên mang theo Passport bản gốc (của bạn và người thân đi cùng nếu có).

---

> :warning: Lưu ý quan trọng trong trường hợp bạn hoặc người thân (+1) không thể tham gia buổi chụp hình tập trung này, vui lòng thực hiện các bước sau:

1. Tự chủ động scan trang đầu của Passport gốc (file PDF) và chụp ảnh Profile đúng tiêu chuẩn Visa (4x6, nền trắng, rõ mặt).
2. Gửi lại file cho @pc_comm để hoàn thiện hồ sơ.
3. **Deadline:** Không muộn hơn Chủ Nhật này, ngày 15.03.2026.

Team BTC sẽ có mặt tại Game Zone để hỗ trợ mọi người trong suốt buổi chụp. Mọi thắc mắc mọi người nhắn cho @pc_comm nhé, see ya :pepe-love:
$passport$;
begin
  select id
  into announcement_author_id
  from public.profiles
  where lower(email) = 'ha.nguyen@amanotes.com'
  limit 1;

  if announcement_author_id is null then
    raise notice 'Skipped Lijiang announcement timeline seed because ha.nguyen@amanotes.com was not found in profiles.';
    return;
  end if;

  select id
  into welcome_post_id
  from public.posts
  where author_id = announcement_author_id
    and title = welcome_title
  limit 1;

  if welcome_post_id is null then
    insert into public.posts (
      author_id,
      post_type,
      title,
      content,
      content_format,
      announcement_severity,
      visibility,
      is_pinned,
      pin_priority,
      mentions,
      public_preview_enabled,
      status,
      published_at,
      created_at,
      updated_at
    )
    values (
      announcement_author_id,
      'announcement',
      welcome_title,
      welcome_content,
      'mrkdwn',
      'info',
      'authenticated',
      true,
      300,
      array['channel:all', 'team:pc_comm'],
      true,
      'published',
      '2026-03-03T08:57:00+00:00',
      '2026-03-03T08:57:00+00:00',
      '2026-03-03T08:57:00+00:00'
    )
    returning id into welcome_post_id;
  else
    update public.posts
    set
      content = welcome_content,
      content_format = 'mrkdwn',
      announcement_severity = 'info',
      visibility = 'authenticated',
      is_pinned = true,
      pin_priority = 300,
      mentions = array['channel:all', 'team:pc_comm'],
      public_preview_enabled = true,
      status = 'published',
      published_at = '2026-03-03T08:57:00+00:00',
      created_at = '2026-03-03T08:57:00+00:00',
      updated_at = '2026-03-03T08:57:00+00:00'
    where id = welcome_post_id;
  end if;

  select id
  into passport_post_id
  from public.posts
  where author_id = announcement_author_id
    and title = passport_title
  limit 1;

  if passport_post_id is null then
    insert into public.posts (
      author_id,
      post_type,
      title,
      content,
      content_format,
      announcement_severity,
      visibility,
      is_pinned,
      pin_priority,
      mentions,
      public_preview_enabled,
      status,
      published_at,
      created_at,
      updated_at
    )
    values (
      announcement_author_id,
      'announcement',
      passport_title,
      passport_content,
      'mrkdwn',
      'info',
      'authenticated',
      true,
      400,
      array['channel:all', 'team:pc_comm'],
      true,
      'published',
      '2026-03-10T10:10:00+00:00',
      '2026-03-10T10:10:00+00:00',
      '2026-03-10T10:10:00+00:00'
    )
    returning id into passport_post_id;
  else
    update public.posts
    set
      content = passport_content,
      content_format = 'mrkdwn',
      announcement_severity = 'info',
      visibility = 'authenticated',
      is_pinned = true,
      pin_priority = 400,
      mentions = array['channel:all', 'team:pc_comm'],
      public_preview_enabled = true,
      status = 'published',
      published_at = '2026-03-10T10:10:00+00:00',
      created_at = '2026-03-10T10:10:00+00:00',
      updated_at = '2026-03-10T10:10:00+00:00'
    where id = passport_post_id;
  end if;
end
$$;
