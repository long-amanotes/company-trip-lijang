
-- Create schedule_item_images table
CREATE TABLE public.schedule_item_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_item_id uuid NOT NULL REFERENCES public.schedule_items(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.schedule_item_images ENABLE ROW LEVEL SECURITY;

-- RLS: Anyone can read
CREATE POLICY "Anyone can read schedule images"
  ON public.schedule_item_images FOR SELECT
  USING (true);

-- RLS: Admins can insert
CREATE POLICY "Admins can insert schedule images"
  ON public.schedule_item_images FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- RLS: Admins can update
CREATE POLICY "Admins can update schedule images"
  ON public.schedule_item_images FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

-- RLS: Admins can delete
CREATE POLICY "Admins can delete schedule images"
  ON public.schedule_item_images FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Create storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('schedule-images', 'schedule-images', true);

-- Storage RLS: Anyone can read
CREATE POLICY "Anyone can read schedule images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'schedule-images');

-- Storage RLS: Admins can upload
CREATE POLICY "Admins can upload schedule images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'schedule-images' AND public.has_role(auth.uid(), 'admin'));

-- Storage RLS: Admins can delete
CREATE POLICY "Admins can delete schedule images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'schedule-images' AND public.has_role(auth.uid(), 'admin'));
