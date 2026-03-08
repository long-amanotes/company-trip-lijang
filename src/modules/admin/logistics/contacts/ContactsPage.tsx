import { Phone, Plus } from "lucide-react";
import { useMemo, useState } from "react";

import { ContactFormDrawer } from "@/modules/admin/logistics/contacts/ContactFormDrawer";
import { ContactsTable } from "@/modules/admin/logistics/contacts/ContactsTable";
import { useContacts } from "@/modules/admin/logistics/contacts/hooks/useContacts";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminFilterBar } from "@/modules/admin/shared/AdminFilterBar";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import type { Database } from "@/types/database";

type ContactRow = Database["public"]["Tables"]["contacts"]["Row"];

export function ContactsPage() {
  const { contacts, isLoading, createContact, updateContact, deleteContact } = useContacts();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactRow | null>(null);

  const filteredContacts = useMemo(() => {
    let next = contacts;

    if (search) {
      const query = search.toLowerCase();
      next = next.filter((contact) =>
        [contact.name, contact.role, contact.phone, contact.email]
          .filter(Boolean)
          .some((value) => value?.toLowerCase().includes(query)),
      );
    }

    if (filters.hotline === "true") {
      next = next.filter((contact) => contact.is_hotline);
    }

    if (filters.status === "active") {
      next = next.filter((contact) => contact.is_active);
    }

    if (filters.status === "inactive") {
      next = next.filter((contact) => !contact.is_active);
    }

    return next;
  }, [contacts, filters.hotline, filters.status, search]);

  if (isLoading) {
    return <AdminLoadingState variant="table" />;
  }

  return (
    <div>
      <AdminPageHeader
        title="Contacts"
        description="Operational hotlines and support contacts surfaced in Journey detail panels."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingContact(null);
              setDrawerOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-slate-200"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Contact
          </button>
        }
      />

      <AdminFilterBar
        searchValue={search}
        onSearch={setSearch}
        searchPlaceholder="Search contacts..."
        filters={[
          {
            key: "hotline",
            label: "Hotline",
            options: [{ label: "Hotlines only", value: "true" }],
          },
          {
            key: "status",
            label: "Status",
            options: [
              { label: "Active", value: "active" },
              { label: "Inactive", value: "inactive" },
            ],
          },
        ]}
        activeFilters={filters}
        onFilterChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
      />

      {filteredContacts.length === 0 ? (
        <AdminEmptyState icon={Phone} title="No contacts found" description="Add hotline records so Journey items can link directly to support contacts." action={{ label: "Add Contact", onClick: () => setDrawerOpen(true) }} />
      ) : (
        <ContactsTable
          contacts={filteredContacts}
          onEdit={(contact) => {
            setEditingContact(contact);
            setDrawerOpen(true);
          }}
          onDelete={deleteContact}
        />
      )}

      <ContactFormDrawer
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setEditingContact(null);
        }}
        contact={editingContact}
        onCreate={createContact}
        onUpdate={updateContact}
      />
    </div>
  );
}
