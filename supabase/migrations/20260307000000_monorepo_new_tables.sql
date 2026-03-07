-- Phase 5: Add user_allocations, user_submissions, page_views tables

-- ── user_allocations ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_allocations (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  outbound_flight_id uuid REFERENCES public.flights(id) ON DELETE SET NULL,
  return_flight_id   uuid REFERENCES public.flights(id) ON DELETE SET NULL,
  bus_number         text,
  hotel_room_number  text,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- ── user_submissions ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.user_submissions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  passport_status boolean NOT NULL DEFAULT false,
  visa_status     boolean NOT NULL DEFAULT false,
  dietary_notes   text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- ── page_views ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.page_views (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id   uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  page_path text NOT NULL,
  viewed_at timestamptz NOT NULL DEFAULT now()
);

-- ── Row-Level Security ────────────────────────────────────────────────────────
ALTER TABLE public.user_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_views       ENABLE ROW LEVEL SECURITY;

-- user_allocations: users can read their own; admins can read/write all
CREATE POLICY "Users can read own allocation"
  ON public.user_allocations FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all allocations"
  ON public.user_allocations FOR ALL
  USING (public.has_role('admin', auth.uid()));

-- user_submissions: users can read+upsert their own; admins can read all
CREATE POLICY "Users can manage own submission"
  ON public.user_submissions FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can read all submissions"
  ON public.user_submissions FOR SELECT
  USING (public.has_role('admin', auth.uid()));

-- page_views: users insert their own; admins read all
CREATE POLICY "Users can insert own page views"
  ON public.page_views FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can read all page views"
  ON public.page_views FOR SELECT
  USING (public.has_role('admin', auth.uid()));

-- ── updated_at trigger helper ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_user_allocations_updated_at
  BEFORE UPDATE ON public.user_allocations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER set_user_submissions_updated_at
  BEFORE UPDATE ON public.user_submissions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

NOTIFY pgrst, 'reload schema';
