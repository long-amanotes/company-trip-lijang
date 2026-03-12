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
      <div className="overflow-x-auto rounded-lg border border-border/70">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-border/70 bg-card/60">
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Name</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Phone</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Role</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Status</th>
              <th className="px-3 py-2.5 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((contact) => (
              <tr key={contact.id} className="border-b border-border/60 transition-colors hover:bg-card/70">
                <td className="px-3 py-2.5">
                  <p className="font-medium text-foreground">{contact.name}</p>
                  <p className="typography-metadata text-muted-foreground">{contact.email || contact.whatsapp_url || "No secondary channel"}</p>
                </td>
                <td className="px-3 py-2.5 text-foreground/85">{contact.phone}</td>
                <td className="px-3 py-2.5 text-muted-foreground">{contact.role || "—"}</td>
                <td className="px-3 py-2.5">
                  <div className="flex flex-wrap gap-2">
                    {contact.is_hotline && <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-1 typography-label font-semibold uppercase tracking-[0.14em] text-emerald-300">Hotline</span>}
                    <span className="rounded-full border border-border bg-card/80 px-2 py-1 typography-label font-semibold uppercase tracking-[0.14em] text-foreground/85">
                      {contact.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                </td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => onEdit(contact)} className="rounded p-1 text-muted-foreground hover:bg-accent/60 hover:text-foreground">
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => setDeleteId(contact.id)} className="rounded p-1 text-muted-foreground hover:bg-red-500/10 hover:text-red-400">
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
