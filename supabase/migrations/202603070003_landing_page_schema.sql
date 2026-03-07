-- Migration: Landing page schema updates
-- Add landing_media table, update qa_questions and announcements for public landing page

-- Create landing_media table for admin-managed hero backgrounds
create table public.landing_media (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('hero_background')),
  image_url text not null,
  storage_path text not null,
  title text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger landing_media_updated_at
before update on public.landing_media
for each row execute function public.set_updated_at();

-- Add fields to qa_questions for anonymous guest submissions
alter table public.qa_questions
  add column guest_name text,
  add column is_public boolean not null default true;

-- Update qa_questions constraint to support guest_name instead of just guest_email
alter table public.qa_questions
  drop constraint if exists qa_questions_check;

alter table public.qa_questions
  add constraint qa_questions_check check (
    (author_id is not null and guest_email is null and guest_name is null) or
    (author_id is null and (guest_email is not null or guest_name is not null))
  );

-- Add fields to announcements for public visibility and expiration
alter table public.announcements
  add column is_public boolean not null default false,
  add column expires_at timestamptz;

-- Enable RLS for landing_media
alter table public.landing_media enable row level security;

-- Public read access for landing_media
create policy landing_media_public_read on public.landing_media
for select to anon, authenticated
using (is_active = true);

-- Admin manage for landing_media
create policy landing_media_admin_manage on public.landing_media
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

-- Update qa_questions policies for guest submission with guest_name
-- Drop the old anon insert policy
drop policy if exists qa_questions_anon_insert on public.qa_questions;

-- Create new anon insert policy that allows guest_name and restricts admin fields
create policy qa_questions_anon_insert on public.qa_questions
for insert to anon
with check (
  author_id is null 
  and is_pinned = false 
  and is_public = true
  and (guest_email is not null or guest_name is not null)
);

-- Update authenticated insert policy to prevent setting is_pinned for non-admins
drop policy if exists qa_questions_auth_insert on public.qa_questions;

create policy qa_questions_auth_insert on public.qa_questions
for insert to authenticated
with check (
  author_id = auth.uid() 
  and (is_pinned = false or public.is_admin())
);

-- Comments and documentation
comment on table public.landing_media is 'Admin-managed media for landing page (hero backgrounds, etc.)';
comment on column public.landing_media.storage_path is 'Path in Supabase storage bucket for file deletion and sync';
comment on column public.qa_questions.guest_name is 'Display name for anonymous guest submissions';
comment on column public.qa_questions.is_public is 'Whether question should be visible on public landing page';
comment on column public.announcements.is_public is 'Whether announcement should be visible on public landing page';
comment on column public.announcements.expires_at is 'Optional expiration timestamp for time-sensitive announcements';
