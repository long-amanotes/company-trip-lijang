import { Edit, Trash2 } from "lucide-react";
import { useState } from "react";

import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";
import { AdminStatusBadge } from "@/modules/admin/shared/AdminStatusBadge";
import type { Database } from "@/types/database";

type ContentBlockRow = Database["public"]["Tables"]["content_blocks"]["Row"];

interface ContentBlocksTableProps {
  blocks: ContentBlockRow[];
  onEdit: (block: ContentBlockRow) => void;
  onDelete: (id: string) => void;
}

export function ContentBlocksTable({ blocks, onEdit, onDelete }: ContentBlocksTableProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-border/70">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/70 bg-card/60">
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Title</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Slug</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Category</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Order</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {blocks.map((block) => (
              <tr key={block.id} className="border-b border-border/60 transition-colors hover:bg-card/70">
                <td className="px-3 py-2.5">
                  <p className="font-medium text-foreground">{block.title}</p>
                  {block.content_markdown && (
                    <p className="mt-0.5 line-clamp-1 typography-metadata text-muted-foreground">
                      {block.content_markdown.length > 60 ? `${block.content_markdown.slice(0, 60)}…` : block.content_markdown}
                    </p>
                  )}
                </td>
                <td className="px-3 py-2.5 font-mono text-muted-foreground">{block.slug}</td>
                <td className="px-3 py-2.5">
                  <AdminStatusBadge status={block.category ?? "general"} variant="neutral" />
                </td>
                <td className="px-3 py-2.5">
                  <AdminStatusBadge status={block.is_published ? "published" : "draft"} variant={block.is_published ? "success" : "neutral"} />
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">{block.sort_order}</td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => onEdit(block)} className="rounded p-1 text-muted-foreground hover:bg-accent/60 hover:text-foreground">
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteId(block.id)} className="rounded p-1 text-muted-foreground hover:bg-red-500/10 hover:text-red-400">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AdminConfirmDialog
        open={Boolean(deleteId)}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) {
            onDelete(deleteId);
            setDeleteId(null);
          }
        }}
        title="Delete content block"
        description="This block will be removed from the handbook. This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />
    </>
  );
}
