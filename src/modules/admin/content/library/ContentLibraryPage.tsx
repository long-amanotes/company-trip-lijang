import { FileText, Layers3, Plus, ScrollText } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { ContentBlockFormDrawer } from "@/modules/admin/content/library/ContentBlockFormDrawer";
import { ContentBlocksTable } from "@/modules/admin/content/library/ContentBlocksTable";
import { useContentLibrary } from "@/modules/admin/content/library/hooks/useContentLibrary";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminPagination, ADMIN_PAGE_SIZE } from "@/modules/admin/shared/AdminPagination";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import type { Database } from "@/types/database";

type ContentBlockRow = Database["public"]["Tables"]["content_blocks"]["Row"];

export function ContentLibraryPage() {
  const { blocks, categories, isLoading, createBlock, updateBlock, deleteBlock } = useContentLibrary();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState<ContentBlockRow | null>(null);
  const [page, setPage] = useState(1);

  const filteredBlocks = useMemo(() => {
    let result = blocks;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.slug.toLowerCase().includes(q) ||
          (b.category?.toLowerCase().includes(q) ?? false) ||
          b.content_markdown.toLowerCase().includes(q),
      );
    }
    if (categoryFilter) {
      result = result.filter((b) => (b.category ?? "general") === categoryFilter);
    }
    return result;
  }, [blocks, search, categoryFilter]);

  useEffect(() => {
    setPage(1);
  }, [search, categoryFilter]);

  const paginatedBlocks = useMemo(() => {
    const start = (page - 1) * ADMIN_PAGE_SIZE;
    return filteredBlocks.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filteredBlocks, page]);

  const categoryOptions = useMemo(() => {
    return Array.from(new Set<string>(["general", ...categories]))
      .filter(Boolean)
      .sort()
      .map((category) => ({ label: category, value: category }));
  }, [categories]);

  const nextSortOrder = useMemo(() => {
    if (blocks.length === 0) return 0;
    return Math.max(...blocks.map((b) => b.sort_order), 0) + 1;
  }, [blocks]);

  const existingSlugs = useMemo(() => blocks.map((b) => b.slug), [blocks]);
  const publishedCount = useMemo(() => blocks.filter((block) => block.is_published).length, [blocks]);

  if (isLoading) {
    return <AdminLoadingState variant="table" />;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Content Library"
        description="Handbook content blocks stay on the list page until you need to edit. Published blocks tagged with `handbook-*` become the Trip Guide sections in the authenticated app."
        actions={
          <Button
            onClick={() => {
              setEditingBlock(null);
              setDrawerOpen(true);
            }}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add block
          </Button>
        }
      />

      <AdminFilterBar
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search title, slug, category, or content..."
        filters={[{ key: "category", label: "Category", options: categoryOptions }]}
        activeFilters={categoryFilter ? { category: categoryFilter } : {}}
        onFilterChange={(key, value) => {
          if (key === "category") {
            setCategoryFilter(value);
          }
        }}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="space-y-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="typography-label text-muted-foreground/80">Library blocks</p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Open a focused editor only when needed</h3>
            </div>
            <span className="rounded-full border border-border/70 bg-background/88 px-3 py-1 text-xs font-medium text-foreground/80">
              {filteredBlocks.length} items
            </span>
          </div>

          {filteredBlocks.length === 0 ? (
            <AdminEmptyState
              icon={FileText}
              title="No content blocks"
              description="Create blocks to show in the handbook. Each block keeps rich-text JSON and markdown fallback in sync."
              action={{ label: "Add block", onClick: () => setDrawerOpen(true) }}
            />
          ) : (
            <>
              <ContentBlocksTable
                blocks={paginatedBlocks}
                onEdit={(block) => {
                  setEditingBlock(block);
                  setDrawerOpen(true);
                }}
                onDelete={deleteBlock}
              />
              <AdminPagination
                totalCount={filteredBlocks.length}
                page={page}
                pageSize={ADMIN_PAGE_SIZE}
                onPageChange={setPage}
              />
            </>
          )}
        </section>

        <div className="space-y-4">
          <section className="rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
            <p className="typography-label text-muted-foreground/80">Library stats</p>
            <div className="mt-3 grid gap-3">
              <div className="rounded-[1.1rem] border border-border/70 bg-background/88 px-3 py-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Layers3 className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-[0.18em]">Blocks</span>
                </div>
                <p className="mt-2 text-2xl font-semibold text-foreground">{blocks.length}</p>
              </div>
              <div className="rounded-[1.1rem] border border-border/70 bg-background/88 px-3 py-3">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <ScrollText className="h-4 w-4" />
                  <span className="text-xs uppercase tracking-[0.18em]">Published</span>
                </div>
                <p className="mt-2 text-2xl font-semibold text-foreground">{publishedCount}</p>
              </div>
            </div>
          </section>

          <section className="rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
            <p className="typography-label text-muted-foreground/80">Categories</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Rich-text JSON is canonical for editing. `content_markdown` stays in sync for compatibility with existing handbook renderers. Use category or slug `handbook-*` to surface a block in the Trip Guide.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {categoryOptions.map((option) => (
                <span
                  key={option.value}
                  className="rounded-full border border-border/70 bg-background/88 px-3 py-1 text-xs font-medium text-foreground/85"
                >
                  {option.label}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>

      <ContentBlockFormDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingBlock(null);
        }}
        block={editingBlock}
        existingSlugs={existingSlugs}
        nextSortOrder={nextSortOrder}
        onCreate={createBlock}
        onUpdate={updateBlock}
      />
    </div>
  );
}
