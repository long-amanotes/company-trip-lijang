-- Ensure the public landing page only ever has one projected announcement teaser.

with ranked_public_previews as (
  select
    id,
    row_number() over (
      order by coalesce(published_at, created_at) desc, updated_at desc, id desc
    ) as preview_rank
  from public.posts
  where post_type = 'announcement'
    and status = 'published'
    and is_pinned = true
    and public_preview_enabled = true
)
update public.posts as posts
set public_preview_enabled = false
from ranked_public_previews as ranked
where posts.id = ranked.id
  and ranked.preview_rank > 1;

create or replace function public.ensure_single_public_announcement_preview()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.post_type = 'announcement'
     and new.public_preview_enabled = true
     and new.is_pinned is distinct from true then
    new.public_preview_enabled := false;
  end if;

  if new.post_type = 'announcement'
     and new.status = 'published'
     and new.is_pinned = true
     and new.public_preview_enabled = true then
    update public.posts
    set public_preview_enabled = false,
        updated_at = now()
    where id <> new.id
      and post_type = 'announcement'
      and status = 'published'
      and is_pinned = true
      and public_preview_enabled = true;
  end if;

  return new;
end;
$$;

drop trigger if exists posts_ensure_single_public_announcement_preview on public.posts;
create trigger posts_ensure_single_public_announcement_preview
before insert or update of post_type, status, is_pinned, public_preview_enabled, published_at
on public.posts
for each row execute function public.ensure_single_public_announcement_preview();

drop index if exists posts_single_public_announcement_preview_idx;
create unique index posts_single_public_announcement_preview_idx
on public.posts ((true))
where post_type = 'announcement'
  and status = 'published'
  and is_pinned = true
  and public_preview_enabled = true;

with ranked_public_projections as (
  select
    id,
    row_number() over (
      order by coalesce(published_at, active_from, created_at) desc, updated_at desc, id desc
    ) as projection_rank
  from public.announcements
  where is_public = true
    and source_post_id is not null
)
delete from public.announcements as announcements
using ranked_public_projections as ranked
where announcements.id = ranked.id
  and ranked.projection_rank > 1;

drop index if exists announcements_single_public_projection_idx;
create unique index announcements_single_public_projection_idx
on public.announcements ((true))
where is_public = true
  and source_post_id is not null;
