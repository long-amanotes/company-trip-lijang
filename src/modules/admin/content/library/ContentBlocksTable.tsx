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
      <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] bg-white/[0.02]">
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Title</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Slug</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Category</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Status</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Order</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {blocks.map((block) => (
              <tr key={block.id} className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.03]">
                <td className="px-3 py-2.5">
                  <p className="font-medium text-white">{block.title}</p>
                  {block.content_markdown && (
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                      {block.content_markdown.length > 60 ? `${block.content_markdown.slice(0, 60)}…` : block.content_markdown}
                    </p>
                  )}
                </td>
                <td className="px-3 py-2.5 font-mono text-slate-400">{block.slug}</td>
                <td className="px-3 py-2.5">
                  <AdminStatusBadge status={block.category ?? "general"} variant="neutral" />
                </td>
                <td className="px-3 py-2.5">
                  <AdminStatusBadge status={block.is_published ? "published" : "draft"} variant={block.is_published ? "success" : "neutral"} />
                </td>
                <td className="px-3 py-2.5 text-slate-400">{block.sort_order}</td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => onEdit(block)} className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-white">
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteId(block.id)} className="rounded p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-400">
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
