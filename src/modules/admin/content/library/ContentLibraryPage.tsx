import { FileText, Plus } from "lucide-react";
import { useMemo, useState, useEffect } from "react";

import { ContentBlockFormDrawer } from "@/modules/admin/content/library/ContentBlockFormDrawer";
import { ContentBlocksTable } from "@/modules/admin/content/library/ContentBlocksTable";
import { useContentLibrary } from "@/modules/admin/content/library/hooks/useContentLibrary";
import { AdminEditorWorkspace } from "@/modules/admin/shared/AdminEditorWorkspace";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminPagination, ADMIN_PAGE_SIZE } from "@/modules/admin/shared/AdminPagination";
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
    const set = new Set<string>(["general", ...categories]);
    const list = Array.from(set)
      .filter(Boolean)
      .sort()
      .map((c) => ({ label: c, value: c }));
    return [{ label: "All categories", value: "" }, ...list];
  }, [categories]);

  const nextSortOrder = useMemo(() => {
    if (blocks.length === 0) return 0;
    return Math.max(...blocks.map((b) => b.sort_order), 0) + 1;
  }, [blocks]);

  const existingSlugs = useMemo(() => blocks.map((b) => b.slug), [blocks]);

  if (isLoading) {
    return <AdminLoadingState variant="table" />;
  }

  return (
    <div className="space-y-6">
      <AdminEditorWorkspace
        title="Content Library"
        description="Handbook content blocks shown on the Info page. Edit titles, slugs, categories, and long-form copy in one editorial workspace."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingBlock(null);
              setDrawerOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-3.5 w-3.5" />
            Add block
          </button>
        }
        leftPanel={
          <div className="space-y-4 p-4">
            <AdminFilterBar
              searchValue={search}
              onSearch={setSearch}
              searchPlaceholder="Search title, slug, category, content..."
              filters={[{ key: "category", label: "Category", options: categoryOptions }]}
              activeFilters={categoryFilter ? { category: categoryFilter } : {}}
              onFilterChange={(key, value) => (key === "category" ? setCategoryFilter(value) : undefined)}
            />

            <section className="rounded-[1.35rem] border border-border/70 bg-card/72 p-4">
              <p className="typography-label text-muted-foreground/80">Library stats</p>
              <div className="mt-3 grid gap-3">
                <div className="rounded-[1.1rem] border border-border/70 bg-background/88 px-3 py-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Blocks</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{blocks.length}</p>
                </div>
                <div className="rounded-[1.1rem] border border-border/70 bg-background/88 px-3 py-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Categories</p>
                  <p className="mt-2 text-2xl font-semibold text-foreground">{categoryOptions.length - 1}</p>
                </div>
              </div>
            </section>
          </div>
        }
        centerPanel={
          <div className="space-y-4 p-4">
            {filteredBlocks.length === 0 ? (
              <AdminEmptyState
                icon={FileText}
                title="No content blocks"
                description="Create blocks to show in the handbook. Each block has a title, slug, and rich content with markdown fallback."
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
          </div>
        }
        rightPanel={
          <div className="space-y-4 p-4">
            <section className="rounded-[1.35rem] border border-border/70 bg-card/72 p-4">
              <p className="typography-label text-muted-foreground/80">Publishing model</p>
              <h3 className="mt-2 text-lg font-semibold text-foreground">Canonical rich text, legacy-safe markdown</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Each block now stores rich-text JSON for the editor canvas and keeps `content_markdown` synchronized for compatibility with existing consumers.
              </p>
            </section>

            <section className="rounded-[1.35rem] border border-border/70 bg-card/72 p-4">
              <p className="typography-label text-muted-foreground/80">Categories</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {categoryOptions
                  .filter((option) => option.value)
                  .map((option) => (
                    <span key={option.value} className="rounded-full border border-border/70 bg-background/88 px-3 py-1 text-xs font-medium text-foreground/85">
                      {option.label}
                    </span>
                  ))}
              </div>
            </section>
          </div>
        }
      />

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
