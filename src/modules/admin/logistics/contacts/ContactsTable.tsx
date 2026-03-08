import { Edit, Trash2 } from "lucide-react";
import { useState } from "react";

import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";
import type { Database } from "@/types/database";

type ContactRow = Database["public"]["Tables"]["contacts"]["Row"];

interface ContactsTableProps {
  contacts: ContactRow[];
  onEdit: (contact: ContactRow) => void;
  onDelete: (id: string) => void;
}

export function ContactsTable({ contacts, onEdit, onDelete }: ContactsTableProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-white/[0.06]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] bg-white/[0.02]">
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Name</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Phone</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Role</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Status</th>
              <th className="px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((contact) => (
              <tr key={contact.id} className="border-b border-white/[0.04] transition-colors hover:bg-white/[0.03]">
                <td className="px-3 py-2.5">
                  <p className="font-medium text-white">{contact.name}</p>
                  <p className="text-[11px] text-slate-500">{contact.email || contact.whatsapp_url || "No secondary channel"}</p>
                </td>
                <td className="px-3 py-2.5 text-slate-300">{contact.phone}</td>
                <td className="px-3 py-2.5 text-slate-400">{contact.role || "—"}</td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-wrap gap-2">
                    {contact.is_hotline && <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-300">Hotline</span>}
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                      {contact.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => onEdit(contact)} className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-white">
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteId(contact.id)} className="rounded p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-400">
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
        title="Delete Contact"
        description="This removes the saved hotline/contact record. Journey items referencing it will keep the foreign key null until reassigned."
        confirmLabel="Delete"
        variant="danger"
      />
    </>
  );
}
