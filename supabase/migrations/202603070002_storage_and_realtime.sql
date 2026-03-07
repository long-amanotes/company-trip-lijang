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
      values
        ('schedule-images', 'schedule-images', true, 52428800),
        ('social-media', 'social-media', false, 5368709120)
      on conflict (id) do update
      set
        public = excluded.public,
        file_size_limit = excluded.file_size_limit
    $sql$;

  elsif has_public then
    execute $sql$
      insert into storage.buckets (id, name, public)
      values
        ('schedule-images', 'schedule-images', true),
        ('social-media', 'social-media', false)
      on conflict (id) do update
      set
        public = excluded.public
    $sql$;

  elsif has_is_public and has_file_size_limit then
    execute $sql$
      insert into storage.buckets (id, name, is_public, file_size_limit)
      values
        ('schedule-images', 'schedule-images', true, 52428800),
        ('social-media', 'social-media', false, 5368709120)
      on conflict (id) do update
      set
        is_public = excluded.is_public,
        file_size_limit = excluded.file_size_limit
    $sql$;

  elsif has_is_public then
    execute $sql$
      insert into storage.buckets (id, name, is_public)
      values
        ('schedule-images', 'schedule-images', true),
        ('social-media', 'social-media', false)
      on conflict (id) do update
      set
        is_public = excluded.is_public
    $sql$;

  elsif has_file_size_limit then
    execute $sql$
      insert into storage.buckets (id, name, file_size_limit)
      values
        ('schedule-images', 'schedule-images', 52428800),
        ('social-media', 'social-media', 5368709120)
      on conflict (id) do update
      set
        file_size_limit = excluded.file_size_limit
    $sql$;

    raise notice 'storage.buckets has no public/is_public column. Bucket visibility must be configured manually.';

  else
    execute $sql$
      insert into storage.buckets (id, name)
      values
        ('schedule-images', 'schedule-images'),
        ('social-media', 'social-media')
      on conflict (id) do nothing
    $sql$;

    raise notice 'storage.buckets has no visibility or file_size_limit columns. Visibility and limits must be configured manually.';
  end if;
end;
$$;

drop policy if exists "schedule-images public read" on storage.objects;
create policy "schedule-images public read"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'schedule-images');

drop policy if exists "schedule-images admin write" on storage.objects;
create policy "schedule-images admin write"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'schedule-images' and public.is_admin());

drop policy if exists "schedule-images admin update" on storage.objects;
create policy "schedule-images admin update"
on storage.objects
for update
to authenticated
using (bucket_id = 'schedule-images' and public.is_admin())
with check (bucket_id = 'schedule-images' and public.is_admin());

drop policy if exists "social-media authenticated read" on storage.objects;
create policy "social-media authenticated read"
on storage.objects
for select
to authenticated
using (bucket_id = 'social-media');

drop policy if exists "social-media owner upload" on storage.objects;
create policy "social-media owner upload"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'social-media'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "social-media owner update" on storage.objects;
create policy "social-media owner update"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'social-media'
  and split_part(name, '/', 1) = auth.uid()::text
)
with check (
  bucket_id = 'social-media'
  and split_part(name, '/', 1) = auth.uid()::text
);

drop policy if exists "social-media owner delete" on storage.objects;
create policy "social-media owner delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'social-media'
  and split_part(name, '/', 1) = auth.uid()::text
);

do $$
begin
  begin
    alter publication supabase_realtime add table public.qa_questions;
  exception when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.qa_replies;
  exception when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.qa_likes;
  exception when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.qa_poll_votes;
  exception when duplicate_object then null;
  end;
end;
$$;
