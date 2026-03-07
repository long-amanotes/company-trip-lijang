-- Migration: External Slido Q&A import mapping tables

create table if not exists public.external_qa_question_map (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  source_event_uuid uuid not null,
  source_question_id text not null,
  qa_question_id uuid not null references public.qa_questions(id) on delete cascade,
  source_payload jsonb not null default '{}'::jsonb,
  imported_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, source_event_uuid, source_question_id)
);

create table if not exists public.external_qa_reply_map (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  source_event_uuid uuid not null,
  source_reply_id text not null,
  source_question_id text not null,
  qa_question_id uuid not null references public.qa_questions(id) on delete cascade,
  qa_reply_id uuid references public.qa_replies(id) on delete set null,
  source_payload jsonb not null default '{}'::jsonb,
  imported_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source, source_event_uuid, source_reply_id)
);

create index if not exists idx_external_qa_question_map_qa_question_id
  on public.external_qa_question_map (qa_question_id);

create index if not exists idx_external_qa_reply_map_source_question
  on public.external_qa_reply_map (source, source_event_uuid, source_question_id);

create trigger external_qa_question_map_updated_at
before update on public.external_qa_question_map
for each row execute function public.set_updated_at();

create trigger external_qa_reply_map_updated_at
before update on public.external_qa_reply_map
for each row execute function public.set_updated_at();

alter table public.external_qa_question_map enable row level security;
alter table public.external_qa_reply_map enable row level security;

create policy external_qa_question_map_admin_manage on public.external_qa_question_map
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy external_qa_reply_map_admin_manage on public.external_qa_reply_map
for all to authenticated
using (public.is_admin())
with check (public.is_admin());

comment on table public.external_qa_question_map is
  'Maps external Q&A source question IDs (e.g., Slido) to internal qa_questions IDs.';
comment on table public.external_qa_reply_map is
  'Maps external Q&A source reply IDs (e.g., Slido) to internal qa_replies IDs when available.';
