do $$
declare
  participant_list_url constant text := 'https://docs.google.com/spreadsheets/d/1G0afiYeBg9XaSPR4o3YAF2kRZIVJc3PDN6n9qepHUX0/edit?gid=285453353#gid=285453353';
  welcome_title constant text := '[Lijiang Trip 2026: Welcome & visa preparation session] :airplane:';
begin
  update public.posts
  set
    content = replace(
      content,
      'Kiểm tra trạng thái chứng từ của bạn tại :identification_card: PARTICIPANT LIST',
      'Kiểm tra trạng thái chứng từ của bạn tại :identification_card: [PARTICIPANT LIST], ' || participant_list_url
    ),
    updated_at = now()
  where post_type = 'announcement'
    and title = welcome_title
    and content like '%Kiểm tra trạng thái chứng từ của bạn tại :identification_card: PARTICIPANT LIST%'
    and content not like '%[PARTICIPANT LIST], ' || participant_list_url || '%';
end
$$;
