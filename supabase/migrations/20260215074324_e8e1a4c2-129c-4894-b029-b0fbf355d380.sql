
-- Seat layouts table for admin-configurable aircraft seat maps
CREATE TABLE public.seat_layouts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  rows INTEGER NOT NULL DEFAULT 30,
  columns TEXT[] NOT NULL DEFAULT ARRAY['A','B','C','D','E','F'],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.seat_layouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read seat layouts" ON public.seat_layouts FOR SELECT USING (true);
CREATE POLICY "Admins can insert seat layouts" ON public.seat_layouts FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update seat layouts" ON public.seat_layouts FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete seat layouts" ON public.seat_layouts FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_seat_layouts_updated_at
  BEFORE UPDATE ON public.seat_layouts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Individual seats in a layout
CREATE TABLE public.seats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  layout_id UUID NOT NULL REFERENCES public.seat_layouts(id) ON DELETE CASCADE,
  seat_label TEXT NOT NULL,
  row_number INTEGER NOT NULL,
  column_label TEXT NOT NULL,
  seat_type TEXT NOT NULL DEFAULT 'economy',
  is_available BOOLEAN NOT NULL DEFAULT true,
  is_disabled BOOLEAN NOT NULL DEFAULT false,
  price_tier TEXT DEFAULT 'standard',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.seats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read seats" ON public.seats FOR SELECT USING (true);
CREATE POLICY "Admins can insert seats" ON public.seats FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update seats" ON public.seats FOR UPDATE USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete seats" ON public.seats FOR DELETE USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_seats_updated_at
  BEFORE UPDATE ON public.seats
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Link flights to seat layouts
ALTER TABLE public.flights ADD COLUMN seat_layout_id UUID REFERENCES public.seat_layouts(id);

-- Insert a default layout
INSERT INTO public.seat_layouts (id, name, rows, columns) VALUES 
  ('00000000-0000-0000-0000-000000000001', 'Airbus A320', 30, ARRAY['A','B','C','D','E','F']);

-- Generate seats for the default layout (rows 1-30, columns A-F)
INSERT INTO public.seats (layout_id, seat_label, row_number, column_label, seat_type, price_tier)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  row_num || col,
  row_num,
  col,
  CASE WHEN row_num <= 3 THEN 'business' WHEN row_num <= 8 THEN 'premium' ELSE 'economy' END,
  CASE WHEN row_num <= 3 THEN 'premium' WHEN row_num <= 8 THEN 'plus' ELSE 'standard' END
FROM generate_series(1, 30) AS row_num
CROSS JOIN unnest(ARRAY['A','B','C','D','E','F']) AS col;

-- Mark some seats as occupied for demo
UPDATE public.seats SET is_available = false 
WHERE layout_id = '00000000-0000-0000-0000-000000000001' 
  AND seat_label IN ('1A','1B','2C','2D','5A','5F','10B','10C','15D','15E','20A','22F','25B','25C');
