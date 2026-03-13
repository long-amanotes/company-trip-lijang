import { useEffect, useState } from "react";

import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { AdminRichTextEditor } from "@/modules/admin/shared/AdminRichTextEditor";
import { isRichTextDocument, type RichTextDocument } from "@/lib/rich-text";
import type { Database } from "@/types/database";

type ContentBlockRow = Database["public"]["Tables"]["content_blocks"]["Row"];
type ContentBlockInsert = Database["public"]["Tables"]["content_blocks"]["Insert"];
type ContentBlockUpdate = Database["public"]["Tables"]["content_blocks"]["Update"];

interface ContentBlockFormDrawerProps {
  open: boolean;
  onClose: () => void;
  block: ContentBlockRow | null;
  existingSlugs: string[];
  nextSortOrder: number;
  onCreate: (values: ContentBlockInsert) => Promise<void>;
  onUpdate: (id: string, values: ContentBlockUpdate) => Promise<void>;
}

const defaultCategory = "general";

export function ContentBlockFormDrawer({
  open,
  onClose,
  block,
  existingSlugs,
  nextSortOrder,
  onCreate,
  onUpdate,
}: ContentBlockFormDrawerProps) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState(defaultCategory);
  const [contentMarkdown, setContentMarkdown] = useState("");
  const [contentRichText, setContentRichText] = useState<RichTextDocument | null>(null);
  const [sortOrder, setSortOrder] = useState(0);
  const [isPublished, setIsPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (block) {
      setTitle(block.title);
      setSlug(block.slug);
      setCategory(block.category ?? defaultCategory);
      setContentMarkdown(block.content_markdown);
      setContentRichText(isRichTextDocument(block.content_rich_text) ? block.content_rich_text : null);
      setSortOrder(block.sort_order);
      setIsPublished(block.is_published ?? false);
      setSlugTouched(true);
    } else {
      setTitle("");
      setSlug("");
      setCategory(defaultCategory);
      setContentMarkdown("");
      setContentRichText(null);
      setSortOrder(nextSortOrder);
      setIsPublished(false);
      setSlugTouched(false);
    }
  }, [block, open, nextSortOrder]);

  // Auto-slug from title when creating and slug not manually edited
  useEffect(() => {
    if (!open || block || slugTouched) return;
    const generated = title
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    setSlug(generated);
  }, [block, open, title, slugTouched]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedSlug = slug.trim();
    if (!trimmedTitle || !trimmedSlug) return;

    if (block && existingSlugs.filter((s) => s !== block.slug).includes(trimmedSlug)) {
      return;
    }
    if (!block && existingSlugs.includes(trimmedSlug)) {
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: trimmedTitle,
        slug: trimmedSlug,
        category: category || null,
        content_markdown: contentMarkdown,
        content_rich_text: contentRichText,
        sort_order: sortOrder,
        is_published: isPublished,
      };
      if (block) {
        await onUpdate(block.id, payload);
      } else {
        await onCreate(payload);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    "h-8 w-full rounded-lg border border-border/70 bg-card/70 px-3 text-xs text-foreground/90 outline-none placeholder:text-muted-foreground/80 focus:border-border";
  const labelCls = "typography-label font-semibold uppercase tracking-wider text-muted-foreground";

  return (
    <AdminDrawer
      open={open}
      onClose={onClose}
      title={block ? "Edit content block" : "Add content block"}
      description="Keep the block content focused here and return to the library list when you are done."
      size="workspace"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelCls}>Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputCls}
            placeholder="e.g. Travel checklist"
          />
        </div>

        <div>
          <label className={labelCls}>Slug</label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            onBlur={() => setSlugTouched(true)}
            className={inputCls + " font-mono"}
            placeholder="e.g. travel-checklist"
          />
          <p className="mt-1 typography-metadata text-muted-foreground">URL-friendly identifier. Must be unique.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputCls}
              placeholder="handbook-general"
            />
            <p className="mt-1 typography-metadata text-muted-foreground">
              Published blocks with category or slug `handbook-*` appear in the Trip Guide.
            </p>
          </div>
          <div>
            <label className={labelCls}>Sort order</label>
            <input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-2">
          <label className={labelCls}>Content</label>
          <AdminRichTextEditor
            value={contentRichText}
            fallback={contentMarkdown}
            fallbackMode="markdown"
            minHeightClassName="min-h-[240px]"
            placeholder="Write handbook copy, checklists, and support notes..."
            onChange={(nextValue) => {
              setContentMarkdown(nextValue.markdown);
              setContentRichText(nextValue.document);
            }}
          />
          <p className="typography-metadata text-muted-foreground">
            Rich-text JSON is canonical. Markdown stays in sync as the compatibility layer.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="content-block-published"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 rounded border-border bg-accent/60 text-foreground focus:ring-primary/20"
          />
          <label htmlFor="content-block-published" className="text-xs text-foreground/85">
            Published (visible in handbook)
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-primary py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {saving ? "Saving..." : block ? "Update block" : "Create block"}
        </button>
      </form>
    </AdminDrawer>
  );
}
