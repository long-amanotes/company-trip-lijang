-- Publish all non-admin announcement titles to the public landing widget.
-- The widget itself limits display to the 3 most recent items.

drop trigger if exists posts_ensure_single_public_announcement_preview on public.posts;
drop function if exists public.ensure_single_public_announcement_preview();
drop index if exists posts_single_public_announcement_preview_idx;
drop index if exists announcements_single_public_projection_idx;

create or replace function public.normalize_public_announcement_preview()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.public_preview_enabled := (
    new.post_type = 'announcement'
    and coalesce(new.visibility, 'authenticated') <> 'admin'
  );

  return new;
end;
$$;

drop trigger if exists posts_normalize_public_announcement_preview on public.posts;
create trigger posts_normalize_public_announcement_preview
before insert or update of post_type, visibility, public_preview_enabled
on public.posts
for each row execute function public.normalize_public_announcement_preview();

update public.posts
set
  public_preview_enabled = (
    post_type = 'announcement'
    and coalesce(visibility, 'authenticated') <> 'admin'
  ),
  updated_at = now()
where public_preview_enabled is distinct from (
  post_type = 'announcement'
  and coalesce(visibility, 'authenticated') <> 'admin'
);

create or replace function public.sync_projected_announcement()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.announcements
    where source_post_id = old.id;

    return old;
  end if;

  if new.post_type = 'announcement'
     and new.status = 'published'
     and coalesce(new.visibility, 'authenticated') <> 'admin' then
    insert into public.announcements (
      id,
      source_post_id,
      title,
      content,
      severity,
      is_pinned,
      is_public,
      published_at,
      active_from,
      expires_at,
      created_at,
      updated_at,
      updated_by
    )
    values (
      new.id,
      new.id,
      coalesce(new.title, 'Announcement'),
      '',
      new.announcement_severity,
      new.is_pinned,
      true,
      coalesce(new.published_at, new.created_at, now()),
      coalesce(new.published_at, new.created_at, now()),
      null,
      coalesce(new.created_at, now()),
      now(),
      new.author_id
    )
    on conflict (source_post_id) do update set
      title = excluded.title,
      content = excluded.content,
      severity = excluded.severity,
      is_pinned = excluded.is_pinned,
      is_public = excluded.is_public,
      published_at = excluded.published_at,
      active_from = excluded.active_from,
      expires_at = excluded.expires_at,
      updated_at = excluded.updated_at,
      updated_by = excluded.updated_by;
  else
    delete from public.announcements
    where source_post_id = new.id;
  end if;

  return new;
end;
$$;

insert into public.announcements (
  id,
  source_post_id,
  title,
  content,
  severity,
  is_pinned,
  is_public,
  published_at,
  active_from,
  expires_at,
  created_at,
  updated_at,
  updated_by
)
select
  p.id,
  p.id,
  coalesce(p.title, 'Announcement'),
  '',
  p.announcement_severity,
  p.is_pinned,
  true,
  coalesce(p.published_at, p.created_at, now()),
  coalesce(p.published_at, p.created_at, now()),
  null,
  coalesce(p.created_at, now()),
  now(),
  p.author_id
from public.posts as p
where p.post_type = 'announcement'
  and p.status = 'published'
  and coalesce(p.visibility, 'authenticated') <> 'admin'
on conflict (source_post_id) do update set
  title = excluded.title,
  content = excluded.content,
  severity = excluded.severity,
  is_pinned = excluded.is_pinned,
  is_public = excluded.is_public,
  published_at = excluded.published_at,
  active_from = excluded.active_from,
  expires_at = excluded.expires_at,
  updated_at = excluded.updated_at,
  updated_by = excluded.updated_by;

delete from public.announcements
where source_post_id is not null
  and source_post_id not in (
    select id
    from public.posts
    where post_type = 'announcement'
      and status = 'published'
      and coalesce(visibility, 'authenticated') <> 'admin'
  );
