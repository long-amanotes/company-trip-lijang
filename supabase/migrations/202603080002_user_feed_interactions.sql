drop policy if exists posts_read_published_or_admin on public.posts;
create policy posts_read_published_or_admin on public.posts
for select to authenticated
using (
  public.is_admin()
  or author_id = auth.uid()
  or (status = 'published' and visibility = 'authenticated')
);

drop policy if exists posts_insert_own on public.posts;
create policy posts_insert_own on public.posts
for insert to authenticated
with check (
  author_id = auth.uid()
  and (
    public.is_admin()
    or (
      post_type in ('normal', 'photo')
      and visibility = 'authenticated'
      and is_pinned = false
      and pin_priority = 0
      and status = 'published'
      and legacy_announcement_id is null
    )
  )
);

drop policy if exists posts_update_own_or_admin on public.posts;
create policy posts_update_own_or_admin on public.posts
for update to authenticated
using (author_id = auth.uid() or public.is_admin())
with check (
  public.is_admin()
  or (
    author_id = auth.uid()
    and post_type in ('normal', 'photo')
    and visibility = 'authenticated'
    and is_pinned = false
    and pin_priority = 0
    and status = 'published'
    and legacy_announcement_id is null
  )
);

drop policy if exists posts_delete_own_or_admin on public.posts;
create policy posts_delete_own_or_admin on public.posts
for delete to authenticated
using (author_id = auth.uid() or public.is_admin());

drop policy if exists post_media_owner_manage on public.post_media;
create policy post_media_owner_manage on public.post_media
for all to authenticated
using (
  exists (
    select 1
    from public.posts
    where posts.id = post_media.post_id
      and posts.author_id = auth.uid()
  )
)
with check (
  exists (
    select 1
    from public.posts
    where posts.id = post_media.post_id
      and posts.author_id = auth.uid()
  )
);

drop policy if exists "post-media owner insert" on storage.objects;
create policy "post-media owner insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'post-media'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "post-media owner update" on storage.objects;
create policy "post-media owner update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'post-media'
  and split_part(name, '/', 1) = auth.uid()::text
)
with check (
  bucket_id = 'post-media'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "post-media owner delete" on storage.objects;
create policy "post-media owner delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'post-media'
  and split_part(name, '/', 1) = auth.uid()::text
);
