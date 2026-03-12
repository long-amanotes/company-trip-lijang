-- Canonical rich-text storage for admin-authored long-form content.
ALTER TABLE public.posts
  ADD COLUMN IF NOT EXISTS content_rich_text jsonb;

ALTER TABLE public.content_blocks
  ADD COLUMN IF NOT EXISTS content_rich_text jsonb;

ALTER TABLE public.schedule_items
  ADD COLUMN IF NOT EXISTS description_rich_text jsonb;

COMMENT ON COLUMN public.posts.content_rich_text IS 'Canonical Tiptap JSON document for non-announcement post content.';
COMMENT ON COLUMN public.content_blocks.content_rich_text IS 'Canonical Tiptap JSON document for handbook content blocks.';
COMMENT ON COLUMN public.schedule_items.description_rich_text IS 'Canonical Tiptap JSON document for schedule item descriptions.';
