-- Add admin management fields to announcements
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS active_from timestamptz DEFAULT now();
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS updated_by uuid REFERENCES profiles(id);

-- Index for date range queries
CREATE INDEX IF NOT EXISTS idx_announcements_active_range ON announcements (active_from, expires_at);
