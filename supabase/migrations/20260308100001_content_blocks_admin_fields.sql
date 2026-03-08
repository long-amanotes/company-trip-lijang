-- Add admin management fields to content_blocks
ALTER TABLE content_blocks ADD COLUMN IF NOT EXISTS category text DEFAULT 'general';
ALTER TABLE content_blocks ADD COLUMN IF NOT EXISTS is_published boolean DEFAULT false;

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_content_blocks_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_content_blocks_updated_at ON content_blocks;
CREATE TRIGGER trigger_content_blocks_updated_at
  BEFORE UPDATE ON content_blocks
  FOR EACH ROW
  EXECUTE FUNCTION update_content_blocks_updated_at();
