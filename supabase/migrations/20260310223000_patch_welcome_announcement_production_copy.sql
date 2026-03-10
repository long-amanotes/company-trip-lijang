do $$
declare
  welcome_title constant text := '[Lijiang Trip 2026: Welcome & visa preparation session] :airplane:';
  welcome_content constant text := $welcome$
Hi Amanoters ơi @channel

Welcome mọi người đến với kênh chính thức của Lijiang Trip 2026 - $5M Special Trip! :snow_capped_mountain: :sparkles:
Đây sẽ là channel cập nhật tất cả thông tin “nóng hổi” nhất cho chuyến đi vào tháng 4 tới của chúng mình.

Đầu tiên, để hoàn tất thủ tục visa, mọi người vui lòng lưu ý các thông tin và thực hiện theo hướng dẫn bên dưới nhé:

1- Tham gia buổi chụp hình Passport & Profile photo
> :alarm_clock: Thời gian: 9:30 AM - 12:00 - Thứ Tư, ngày 11.03.2026
> :dress: Khuyến khích mọi người mặc gọn gàng, chỉn chu để có ảnh visa đẹp nhất nhé.

2- Kiểm tra xem bạn thuộc nhóm nào dưới đây:

:white_check_mark: GROUP A - TEAM “PASSPORT READY”
- Kiểm tra trạng thái chứng từ của bạn tại :identification_card: [PARTICIPANT LIST](https://docs.google.com/spreadsheets/d/1G0afiYeBg9XaSPR4o3YAF2kRZIVJc3PDN6n9qepHUX0/edit?gid=285453353#gid=285453353)
  - Nếu đã cung cấp thông tin, chỉ cần mang passport gốc đến đúng giờ buổi chụp hình để hoàn tất hồ sơ.
  - Nếu chưa cung cấp thông tin passport, direct message ngay cho @Michelle / @viiiiiii để cập nhật trước buổi chụp hình.
  - Hãy tự kiểm tra hạn passport của mình. Nếu hạn dưới 6 tháng (hết hạn trước 31/10/2026), bạn thuộc GROUP B & cần làm mới Passport.

:loading: GROUP B - TEAM “PASSPORT ĐANG TRÊN ĐƯỜNG VỀ”
- Vẫn cần có mặt tại văn phòng để chụp ảnh chân dung profile.
- Nếu gặp khó khăn về quy trình hoặc lo lắng không kịp timeline, liên hệ ngay @Minh Hanh để được hỗ trợ qua Agency.

:pushpin: Lưu ý quan trọng: Nếu bạn/người thân của bạn không tham gia được buổi chụp hình, vui lòng tự chủ động scan passport, chụp ảnh profile để hoàn thiện hồ sơ visa và gửi lại cho @pc_comm không muộn hơn Sunday, 15.03.2026.

Mọi thắc mắc mọi người cứ comment ngay tại this thread hoặc direct message @pc_comm nhen.
Countdown & let's get ready for Lijiang!~ :pepe:
$welcome$;
  rows_updated integer := 0;
begin
  update public.posts
  set
    content = welcome_content,
    content_format = 'mrkdwn',
    mentions = (
      select array_agg(mention_key)
      from unnest(
        array[
          'channel:all'::text,
          'team:pc_comm'::text,
          (
            select case
              when profile_id is not null then 'person:' || profile_id::text
              else null
            end
            from public.announcement_mentions
            where lower(handle) = lower('Michelle')
            limit 1
          ),
          (
            select case
              when profile_id is not null then 'person:' || profile_id::text
              else null
            end
            from public.announcement_mentions
            where lower(handle) = lower('viiiiiii')
            limit 1
          ),
          (
            select case
              when profile_id is not null then 'person:' || profile_id::text
              else null
            end
            from public.announcement_mentions
            where lower(handle) = lower('Minh Hanh')
            limit 1
          )
        ]::text[]
      ) as mention_key
      where mention_key is not null
    ),
    updated_at = now()
  where post_type = 'announcement'
    and title = welcome_title;

  get diagnostics rows_updated = row_count;

  if rows_updated = 0 then
    raise notice 'Skipped welcome announcement content patch because no post matched title %.', welcome_title;
  end if;
end
$$;
