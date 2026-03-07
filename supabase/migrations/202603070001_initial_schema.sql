create extension if not exists "pgcrypto";

create type public.app_role as enum ('user', 'admin');
create type public.flight_direction as enum ('departure', 'return');
create type public.time_block as enum ('morning', 'afternoon', 'evening');
create type public.announcement_severity as enum ('info', 'warning', 'critical');
create type public.reaction_type as enum ('like', 'love', 'haha');
create type public.image_source as enum ('admin', 'fallback');

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  auth0_id text unique,
  email text not null unique,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  role public.app_role not null default 'user',
  created_at timestamptz not null default now()
);

create table public.flights (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  direction public.flight_direction not null,
  origin_airport text not null,
  destination_airport text not null,
  airline text,
  departure_time timestamptz not null,
  arrival_time timestamptz not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.schedule_items (
  id uuid primary key default gen_random_uuid(),
  day_number int not null check (day_number between 1 and 10),
  time_block public.time_block not null,
  title text not null,
  location text,
  time_range text,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.schedule_item_images (
  id uuid primary key default gen_random_uuid(),
  schedule_item_id uuid not null references public.schedule_items(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 0,
  source_type public.image_source not null default 'admin',
  created_at timestamptz not null default now()
);

create table public.content_blocks (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  content_markdown text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  severity public.announcement_severity not null default 'info',
  is_pinned boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_allocations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  outbound_flight_id uuid references public.flights(id) on delete set null,
  return_flight_id uuid references public.flights(id) on delete set null,
  bus_number text,
  hotel_room_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  passport_status text,
  visa_status text,
  required_documents_status text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.page_views (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  page_path text not null,
  viewed_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  media_urls text[] not null default '{}',
  mentions text[] not null default '{}',
  checkin_location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  parent_comment_id uuid references public.comments(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  depth int not null default 0 check (depth between 0 and 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction_type public.reaction_type not null,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

create table public.qa_questions (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  guest_email text,
  content text not null,
  is_anonymous boolean not null default false,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (author_id is not null and guest_email is null) or
    (author_id is null and guest_email is not null)
  )
);

create table public.qa_replies (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.qa_questions(id) on delete cascade,
  parent_reply_id uuid references public.qa_replies(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  depth int not null default 0 check (depth between 0 and 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.qa_likes (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.qa_questions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (question_id, user_id)
);

create table public.qa_polls (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.qa_poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.qa_polls(id) on delete cascade,
  text text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.qa_poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_option_id uuid not null references public.qa_poll_options(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (poll_option_id, user_id)
);

create or replace function public.has_role(p_user_id uuid, p_role public.app_role)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = p_user_id
      and role = p_role
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.has_role(auth.uid(), 'admin');
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update set
    email = excluded.email,
    display_name = excluded.display_name,
    avatar_url = excluded.avatar_url,
    updated_at = now();

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger handle_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create trigger profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger user_allocations_updated_at
before update on public.user_allocations
for each row execute function public.set_updated_at();

create trigger user_submissions_updated_at
before update on public.user_submissions
for each row execute function public.set_updated_at();

create trigger flights_updated_at
before update on public.flights
for each row execute function public.set_updated_at();

create trigger schedule_items_updated_at
before update on public.schedule_items
for each row execute function public.set_updated_at();

create trigger content_blocks_updated_at
before update on public.content_blocks
for each row execute function public.set_updated_at();

create trigger announcements_updated_at
before update on public.announcements
for each row execute function public.set_updated_at();

create trigger posts_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

create trigger comments_updated_at
before update on public.comments
for each row execute function public.set_updated_at();

create trigger qa_questions_updated_at
before update on public.qa_questions
for each row execute function public.set_updated_at();

create trigger qa_replies_updated_at
before update on public.qa_replies
for each row execute function public.set_updated_at();

create trigger qa_polls_updated_at
before update on public.qa_polls
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.user_allocations enable row level security;
alter table public.user_submissions enable row level security;
alter table public.page_views enable row level security;
alter table public.flights enable row level security;
alter table public.schedule_items enable row level security;
alter table public.schedule_item_images enable row level security;
alter table public.content_blocks enable row level security;
alter table public.announcements enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.qa_questions enable row level security;
alter table public.qa_replies enable row level security;
alter table public.qa_likes enable row level security;
alter table public.qa_polls enable row level security;
alter table public.qa_poll_options enable row level security;
alter table public.qa_poll_votes enable row level security;

create policy profiles_select_self_or_admin on public.profiles
for select to authenticated
using (id = auth.uid() or public.is_admin());

create policy profiles_update_self_or_admin on public.profiles
for update to authenticated
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

create policy user_roles_select_self_or_admin on public.user_roles
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy user_roles_admin_manage on public.user_roles
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy user_allocations_select_self_or_admin on public.user_allocations
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy user_allocations_insert_admin on public.user_allocations
for insert to authenticated
with check (public.is_admin());

create policy user_allocations_update_self_or_admin on public.user_allocations
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy user_submissions_select_self_or_admin on public.user_submissions
for select to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy user_submissions_insert_self_or_admin on public.user_submissions
for insert to authenticated
with check (user_id = auth.uid() or public.is_admin());

create policy user_submissions_update_self_or_admin on public.user_submissions
for update to authenticated
using (user_id = auth.uid() or public.is_admin())
with check (user_id = auth.uid() or public.is_admin());

create policy page_views_insert_authenticated on public.page_views
for insert to authenticated
with check (user_id = auth.uid() or user_id is null);

create policy page_views_admin_select on public.page_views
for select to authenticated
using (public.is_admin());

create policy flights_public_read on public.flights
for select to anon, authenticated
using (true);

create policy flights_admin_manage on public.flights
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy schedule_items_public_read on public.schedule_items
for select to anon, authenticated
using (true);

create policy schedule_items_admin_manage on public.schedule_items
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy schedule_item_images_public_read on public.schedule_item_images
for select to anon, authenticated
using (true);

create policy schedule_item_images_admin_manage on public.schedule_item_images
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy content_blocks_public_read on public.content_blocks
for select to anon, authenticated
using (true);

create policy content_blocks_admin_manage on public.content_blocks
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy announcements_public_read on public.announcements
for select to anon, authenticated
using (true);

create policy announcements_admin_manage on public.announcements
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy posts_authenticated_read on public.posts
for select to authenticated
using (true);

create policy posts_insert_own on public.posts
for insert to authenticated
with check (author_id = auth.uid());

create policy posts_update_own_or_admin on public.posts
for update to authenticated
using (author_id = auth.uid() or public.is_admin())
with check (author_id = auth.uid() or public.is_admin());

create policy comments_authenticated_read on public.comments
for select to authenticated
using (true);

create policy comments_insert_own on public.comments
for insert to authenticated
with check (author_id = auth.uid());

create policy comments_update_own_or_admin on public.comments
for update to authenticated
using (author_id = auth.uid() or public.is_admin())
with check (author_id = auth.uid() or public.is_admin());

create policy reactions_authenticated_read on public.reactions
for select to authenticated
using (true);

create policy reactions_insert_own on public.reactions
for insert to authenticated
with check (user_id = auth.uid());

create policy reactions_delete_own_or_admin on public.reactions
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy qa_questions_public_read on public.qa_questions
for select to anon, authenticated
using (true);

create policy qa_questions_anon_insert on public.qa_questions
for insert to anon
with check (author_id is null and is_anonymous = true and guest_email is not null);

create policy qa_questions_auth_insert on public.qa_questions
for insert to authenticated
with check (author_id = auth.uid());

create policy qa_questions_update_owner_or_admin on public.qa_questions
for update to authenticated
using (author_id = auth.uid() or public.is_admin())
with check (author_id = auth.uid() or public.is_admin());

create policy qa_questions_delete_admin on public.qa_questions
for delete to authenticated
using (public.is_admin());

create policy qa_replies_public_read on public.qa_replies
for select to anon, authenticated
using (true);

create policy qa_replies_insert_own on public.qa_replies
for insert to authenticated
with check (author_id = auth.uid());

create policy qa_replies_update_owner_or_admin on public.qa_replies
for update to authenticated
using (author_id = auth.uid() or public.is_admin())
with check (author_id = auth.uid() or public.is_admin());

create policy qa_likes_public_read on public.qa_likes
for select to anon, authenticated
using (true);

create policy qa_likes_insert_own on public.qa_likes
for insert to authenticated
with check (user_id = auth.uid());

create policy qa_likes_delete_own_or_admin on public.qa_likes
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());

create policy qa_polls_public_read on public.qa_polls
for select to anon, authenticated
using (true);

create policy qa_polls_create_authenticated on public.qa_polls
for insert to authenticated
with check (created_by = auth.uid());

create policy qa_polls_update_owner_or_admin on public.qa_polls
for update to authenticated
using (created_by = auth.uid() or public.is_admin())
with check (created_by = auth.uid() or public.is_admin());

create policy qa_poll_options_public_read on public.qa_poll_options
for select to anon, authenticated
using (true);

create policy qa_poll_options_manage_authenticated on public.qa_poll_options
for all to authenticated
using (true)
with check (true);

create policy qa_poll_votes_public_read on public.qa_poll_votes
for select to anon, authenticated
using (true);

create policy qa_poll_votes_insert_own on public.qa_poll_votes
for insert to authenticated
with check (user_id = auth.uid());

create policy qa_poll_votes_delete_own_or_admin on public.qa_poll_votes
for delete to authenticated
using (user_id = auth.uid() or public.is_admin());
