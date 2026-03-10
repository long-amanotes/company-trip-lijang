alter table if exists public.announcement_mentions
  add column if not exists slack_user_id text,
  add column if not exists slack_subteam_id text,
  add column if not exists slack_channel_id text;

do $$
begin
  if to_regclass('public.announcement_mentions') is null then
    return;
  end if;

  execute $sql$
    create unique index if not exists announcement_mentions_slack_user_id_idx
    on public.announcement_mentions (slack_user_id)
    where slack_user_id is not null
  $sql$;

  execute $sql$
    create unique index if not exists announcement_mentions_slack_subteam_id_idx
    on public.announcement_mentions (slack_subteam_id)
    where slack_subteam_id is not null
  $sql$;

  execute $sql$
    create unique index if not exists announcement_mentions_slack_channel_id_idx
    on public.announcement_mentions (slack_channel_id)
    where slack_channel_id is not null
  $sql$;

  update public.announcement_mentions
  set
    slack_subteam_id = 'S08UHTLJUCX',
    updated_at = now()
  where lower(handle) = lower('pc_comm');

  update public.announcement_mentions
  set
    slack_subteam_id = 'S08UV7QAJ21',
    updated_at = now()
  where lower(handle) = lower('People & Culture');

  update public.announcement_mentions
  set
    slack_user_id = 'U011Q5212R3',
    updated_at = now()
  where lower(handle) = lower('Michelle');

  update public.announcement_mentions
  set
    slack_user_id = 'UBXM5MDN0',
    updated_at = now()
  where lower(handle) = lower('viiiiiii');

  update public.announcement_mentions
  set
    slack_user_id = 'U073J7TDMQ8',
    updated_at = now()
  where lower(handle) = lower('Minh Hanh');
end
$$;
