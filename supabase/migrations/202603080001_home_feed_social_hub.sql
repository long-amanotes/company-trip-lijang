alter table public.posts
  add column if not exists post_type text not null default 'normal',
  add column if not exists title text,
  add column if not exists visibility text not null default 'authenticated',
  add column if not exists is_pinned boolean not null default false,
  add column if not exists pin_priority integer not null default 0,
  add column if not exists status text not null default 'published',
  add column if not exists published_at timestamptz,
  add column if not exists legacy_announcement_id uuid references public.announcements(id) on delete set null;

update public.posts
set
  published_at = coalesce(published_at, created_at),
  status = coalesce(status, 'published'),
  post_type = coalesce(post_type, 'normal'),
  visibility = coalesce(visibility, 'authenticated')
where published_at is null
   or status is null
   or post_type is null
   or visibility is null;

alter table public.posts
  drop constraint if exists posts_post_type_check_v2,
  drop constraint if exists posts_status_check_v2,
  drop constraint if exists posts_visibility_check_v2,
  add constraint posts_post_type_check_v2 check (post_type in ('normal', 'announcement', 'system', 'photo')),
  add constraint posts_status_check_v2 check (status in ('draft', 'published', 'archived')),
  add constraint posts_visibility_check_v2 check (visibility in ('authenticated', 'admin'));

create unique index if not exists posts_legacy_announcement_id_key on public.posts (legacy_announcement_id)
where legacy_announcement_id is not null;

create index if not exists posts_feed_sort_idx
on public.posts (status, published_at desc, created_at desc);

create index if not exists posts_pinned_announcements_idx
on public.posts (post_type, is_pinned, pin_priority desc, published_at desc)
where post_type = 'announcement' and is_pinned = true;

create table if not exists public.post_media (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  media_type text not null default 'image',
  media_url text not null,
  thumbnail_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint post_media_media_type_check check (media_type in ('image'))
);

create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_comment_id uuid references public.post_comments(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.post_reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction_type text not null default 'like',
  created_at timestamptz not null default now(),
  constraint post_reactions_reaction_type_check check (reaction_type in ('like', 'love', 'haha')),
  constraint post_reactions_unique unique (post_id, user_id, reaction_type)
);

create index if not exists post_media_post_id_sort_order_idx
on public.post_media (post_id, sort_order asc, created_at asc);

create index if not exists post_comments_post_id_created_at_idx
on public.post_comments (post_id, created_at asc);

create index if not exists post_reactions_post_id_created_at_idx
on public.post_reactions (post_id, created_at desc);

drop trigger if exists post_comments_updated_at on public.post_comments;
create trigger post_comments_updated_at
before update on public.post_comments
for each row execute function public.set_updated_at();

alter table public.post_media enable row level security;
alter table public.post_comments enable row level security;
alter table public.post_reactions enable row level security;

drop policy if exists posts_authenticated_read on public.posts;
drop policy if exists posts_insert_own on public.posts;
drop policy if exists posts_update_own_or_admin on public.posts;
drop policy if exists posts_read_published_or_admin on public.posts;
drop policy if exists posts_admin_manage on public.posts;

create policy posts_read_published_or_admin on public.posts
for select to authenticated
using (status = 'published' or public.is_admin());

create policy posts_admin_manage on public.posts
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists post_media_authenticated_read on public.post_media;
drop policy if exists post_media_admin_manage on public.post_media;

create policy post_media_authenticated_read on public.post_media
for select to authenticated
using (true);

create policy post_media_admin_manage on public.post_media
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists post_comments_authenticated_read on public.post_comments;
drop policy if exists post_comments_insert_own on public.post_comments;
drop policy if exists post_comments_update_own_or_admin on public.post_comments;
drop policy if exists post_comments_delete_own_or_admin on public.post_comments;

create policy post_comments_authenticated_read on public.post_comments
for select to authenticated
using (true);

create policy post_comments_insert_own on public.post_comments
for insert to authenticated
with check (author_id = auth.uid());

create policy post_comments_update_own_or_admin on public.post_comments
for update to authenticated
using (author_id = auth.uid() or public.is_admin())
with check (author_id = auth.uid() or public.is_admin());

create policy post_comments_delete_own_or_admin on public.post_comments
for delete to authenticated
using (author_id = auth.uid() or public.is_admin());

drop policy if exists post_reactions_authenticated_read on public.post_reactions;
drop policy if exists post_reactions_insert_own on public.post_reactions;
drop policy if exists post_reactions_delete_own_or_admin on public.post_reactions;

create policy post_reactions_authenticated_read on public.post_reactions
for select to authenticated
using (true);

create policy post_reactions_insert_own on public.post_reactions
for insert to authenticated
with check (user_id = auth.uid());

create policy post_reactions_delete_own_or_admin on public.post_reactions
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

do $$
declare
  has_public boolean;
  has_is_public boolean;
  has_file_size_limit boolean;
begin
  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'storage'
      and table_name = 'buckets'
      and column_name = 'public'
  )
  into has_public;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'storage'
      and table_name = 'buckets'
      and column_name = 'is_public'
  )
  into has_is_public;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'storage'
      and table_name = 'buckets'
      and column_name = 'file_size_limit'
  )
  into has_file_size_limit;

  if has_public and has_file_size_limit then
    execute $sql$
      insert into storage.buckets (id, name, public, file_size_limit)
      values ('post-media', 'post-media', true, 52428800)
      on conflict (id) do update
      set public = excluded.public,
          file_size_limit = excluded.file_size_limit
    $sql$;
  elsif has_public then
    execute $sql$
      insert into storage.buckets (id, name, public)
      values ('post-media', 'post-media', true)
      on conflict (id) do update
      set public = excluded.public
    $sql$;
  elsif has_is_public and has_file_size_limit then
    execute $sql$
      insert into storage.buckets (id, name, is_public, file_size_limit)
      values ('post-media', 'post-media', true, 52428800)
      on conflict (id) do update
      set is_public = excluded.is_public,
          file_size_limit = excluded.file_size_limit
    $sql$;
  elsif has_is_public then
    execute $sql$
      insert into storage.buckets (id, name, is_public)
      values ('post-media', 'post-media', true)
      on conflict (id) do update
      set is_public = excluded.is_public
    $sql$;
  elsif has_file_size_limit then
    execute $sql$
      insert into storage.buckets (id, name, file_size_limit)
      values ('post-media', 'post-media', 52428800)
      on conflict (id) do update
      set file_size_limit = excluded.file_size_limit
    $sql$;
  else
    execute $sql$
      insert into storage.buckets (id, name)
      values ('post-media', 'post-media')
      on conflict (id) do nothing
    $sql$;
  end if;
end;
$$;

drop policy if exists "post-media public read" on storage.objects;
create policy "post-media public read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'post-media');

drop policy if exists "post-media admin insert" on storage.objects;
create policy "post-media admin insert"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'post-media' and public.is_admin());

drop policy if exists "post-media admin update" on storage.objects;
create policy "post-media admin update"
on storage.objects
for update
to authenticated
using (bucket_id = 'post-media' and public.is_admin())
with check (bucket_id = 'post-media' and public.is_admin());

drop policy if exists "post-media admin delete" on storage.objects;
create policy "post-media admin delete"
on storage.objects
for delete
to authenticated
using (bucket_id = 'post-media' and public.is_admin());

with fallback_author as (
  select profiles.id as author_id
  from public.profiles
  join public.user_roles on user_roles.user_id = profiles.id
  where user_roles.role = 'admin'
  order by profiles.created_at asc
  limit 1
)
insert into public.posts (
  author_id,
  post_type,
  title,
  content,
  visibility,
  is_pinned,
  pin_priority,
  status,
  published_at,
  created_at,
  updated_at,
  legacy_announcement_id
)
select
  fallback_author.author_id,
  'announcement',
  announcements.title,
  announcements.content,
  'authenticated',
  announcements.is_pinned,
  case when announcements.is_pinned then 100 else 0 end,
  'published',
  announcements.published_at,
  announcements.created_at,
  announcements.updated_at,
  announcements.id
from public.announcements
cross join fallback_author
where not exists (
  select 1
  from public.posts
  where legacy_announcement_id = announcements.id
);
