import { closestCenter, DndContext, type DragEndEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Layers3, Loader2, MapPin, Phone, Plane, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { isRichTextDocument, type RichTextDocument } from "@/lib/rich-text";
import { AdminModalWorkspace } from "@/modules/admin/shared/AdminModalWorkspace";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminRichTextEditor } from "@/modules/admin/shared/AdminRichTextEditor";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { JourneyExperience } from "@/modules/journey/components/JourneyExperience";
import { trackJourneyEvent } from "@/modules/journey/lib/journeyAnalytics";
import { getItemHeadlineRoute } from "@/modules/journey/lib/journeySelectors";
import type { JourneyItemType, JourneyItemViewModel, TransportMode } from "@/modules/journey/types/journey.types";
import { useJourneyComposer } from "@/modules/admin/logistics/journey/hooks/useJourneyComposer";
import { cn } from "@/lib/utils";
import type { Database } from "@/types/database";

type LocationRow = Database["public"]["Tables"]["locations"]["Row"];
type ContactRow = Database["public"]["Tables"]["contacts"]["Row"];
type JourneyRichTextField = "description" | "body" | "notes" | "adminNotes" | "checkInNote" | "checkOutNote";

function toLocalDateTimeInput(value: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const timezoneOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - timezoneOffset).toISOString().slice(0, 16);
}

function fromLocalDateTimeInput(value: string) {
  return value ? new Date(value).toISOString() : null;
}

function getJourneyRichTextRecord(metadata: Record<string, unknown>) {
  const raw = metadata.richText;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {} as Record<string, unknown>;
  }

  return raw as Record<string, unknown>;
}

function getJourneyRichTextValue(metadata: Record<string, unknown>, field: JourneyRichTextField) {
  const value = getJourneyRichTextRecord(metadata)[field];
  return isRichTextDocument(value) ? (value as RichTextDocument) : null;
}

function SortableJourneyItem({
  item,
  isSelected,
  onSelect,
}: {
  item: JourneyItemViewModel;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onSelect}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        "w-full rounded-[1.2rem] border p-3 text-left transition-colors",
        isSelected ? "border-border bg-accent/80" : "border-border/70 bg-card/70 hover:bg-accent/60",
      )}
    >
      <div className="flex items-start gap-3">
        <div
          {...attributes}
          {...listeners}
          className="mt-0.5 flex h-8 w-8 shrink-0 cursor-grab items-center justify-center rounded-xl border border-border bg-background/72 text-muted-foreground"
        >
          <GripVertical className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <p className="typography-label font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {item.type} • Day {item.tripDay || "—"}
            </p>
            {!item.isVisible && (
              <span className="rounded-full border border-border px-2 py-1 typography-label font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Hidden
              </span>
            )}
          </div>
          <p className="mt-2 truncate text-sm font-semibold text-foreground">{item.title}</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">{getItemHeadlineRoute(item)}</p>
        </div>
      </div>
    </button>
  );
}

function InspectorField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="typography-label font-semibold uppercase tracking-wider text-muted-foreground">{label}</label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

export function JourneyComposerPage() {
  const { draftQuery, sourcesQuery, isLoading, addFlightItem, addScheduleItem, addManualItem, updateItem, deleteItem, reorderItems, publishJourney } = useJourneyComposer();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const items = draftQuery.data?.items || [];
  const selectedItem = items.find((item) => item.id === selectedItemId) || items[0] || null;

  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    tripDay: 1,
    sortOrder: 0,
    type: "activity" as JourneyItemType,
    transportMode: "" as TransportMode | "",
    startsAt: "",
    endsAt: "",
    primaryLocationId: "",
    fromLocationId: "",
    toLocationId: "",
    primaryContactId: "",
    isVisible: true,
    isHighlight: false,
    notes: "",
    notesRichText: null as RichTextDocument | null,
    adminNotes: "",
    adminNotesRichText: null as RichTextDocument | null,
    description: "",
    descriptionRichText: null as RichTextDocument | null,
    vehicleType: "",
    pickupPoint: "",
    dropoffPoint: "",
    estimatedArrival: "",
    room: "",
    checkInNote: "",
    checkInNoteRichText: null as RichTextDocument | null,
    checkOutNote: "",
    checkOutNoteRichText: null as RichTextDocument | null,
    body: "",
    bodyRichText: null as RichTextDocument | null,
  });

  useEffect(() => {
    if (!selectedItemId && items[0]) {
      setSelectedItemId(items[0].id);
    }
  }, [items, selectedItemId]);

  useEffect(() => {
    if (!selectedItem) {
      return;
    }

    setForm({
      title: selectedItem.title,
      subtitle: selectedItem.subtitle || "",
      tripDay: selectedItem.tripDay || 1,
      sortOrder: selectedItem.sortOrder,
      type: selectedItem.type,
      transportMode: selectedItem.transportMode || "",
      startsAt: toLocalDateTimeInput(selectedItem.startsAt),
      endsAt: toLocalDateTimeInput(selectedItem.endsAt),
      primaryLocationId: selectedItem.primaryLocation?.id || "",
      fromLocationId: selectedItem.fromLocation?.id || "",
      toLocationId: selectedItem.toLocation?.id || "",
      primaryContactId: selectedItem.contact?.id || "",
      isVisible: selectedItem.isVisible,
      isHighlight: selectedItem.isHighlight,
      notes: selectedItem.notes || "",
      notesRichText: getJourneyRichTextValue(selectedItem.metadata, "notes"),
      adminNotes: selectedItem.adminNotes || "",
      adminNotesRichText: getJourneyRichTextValue(selectedItem.metadata, "adminNotes"),
      description: typeof selectedItem.metadata.description === "string" ? selectedItem.metadata.description : "",
      descriptionRichText: getJourneyRichTextValue(selectedItem.metadata, "description"),
      vehicleType: typeof selectedItem.metadata.vehicle_type === "string" ? selectedItem.metadata.vehicle_type : "",
      pickupPoint: typeof selectedItem.metadata.pickup_point === "string" ? selectedItem.metadata.pickup_point : "",
      dropoffPoint: typeof selectedItem.metadata.dropoff_point === "string" ? selectedItem.metadata.dropoff_point : "",
      estimatedArrival: typeof selectedItem.metadata.estimated_arrival === "string" ? selectedItem.metadata.estimated_arrival : "",
      room: typeof selectedItem.metadata.room === "string" ? selectedItem.metadata.room : "",
      checkInNote: typeof selectedItem.metadata.check_in_note === "string" ? selectedItem.metadata.check_in_note : "",
      checkInNoteRichText: getJourneyRichTextValue(selectedItem.metadata, "checkInNote"),
      checkOutNote: typeof selectedItem.metadata.check_out_note === "string" ? selectedItem.metadata.check_out_note : "",
      checkOutNoteRichText: getJourneyRichTextValue(selectedItem.metadata, "checkOutNote"),
      body: typeof selectedItem.metadata.body === "string" ? selectedItem.metadata.body : "",
      bodyRichText: getJourneyRichTextValue(selectedItem.metadata, "body"),
    });
  }, [selectedItem]);

  const groupedItems = useMemo(() => {
    const groups = new Map<number, JourneyItemViewModel[]>();

    for (const item of items) {
      const day = item.tripDay || 1;
      const current = groups.get(day) || [];
      current.push(item);
      groups.set(day, current.sort((left, right) => left.sortOrder - right.sortOrder));
    }

    return Array.from(groups.entries()).sort(([left], [right]) => left - right);
  }, [items]);

  const locations = sourcesQuery.data?.locations || [];
  const contacts = sourcesQuery.data?.contacts || [];
  const flights = sourcesQuery.data?.flights || [];
  const scheduleSources = sourcesQuery.data?.scheduleItems || [];

  const handleSave = async () => {
    if (!selectedItem) {
      return;
    }

    setSaving(true);
    try {
      const nextMetadataRichText = {
        ...getJourneyRichTextRecord(selectedItem.metadata),
        description: form.descriptionRichText,
        body: form.bodyRichText,
        notes: form.notesRichText,
        adminNotes: form.adminNotesRichText,
        checkInNote: form.checkInNoteRichText,
        checkOutNote: form.checkOutNoteRichText,
      };
      const nextMetadata = {
        ...selectedItem.metadata,
        description: form.description || null,
        vehicle_type: form.vehicleType || null,
        pickup_point: form.pickupPoint || null,
        dropoff_point: form.dropoffPoint || null,
        estimated_arrival: form.estimatedArrival || null,
        room: form.room || null,
        check_in_note: form.checkInNote || null,
        check_out_note: form.checkOutNote || null,
        body: form.body || null,
        richText: nextMetadataRichText,
      };

      await updateItem(selectedItem.id, {
        title: form.title.trim(),
        subtitle: form.subtitle || null,
        trip_day: form.tripDay,
        sort_order: form.sortOrder,
        type: form.type,
        transport_mode: form.transportMode || null,
        starts_at: fromLocalDateTimeInput(form.startsAt),
        ends_at: fromLocalDateTimeInput(form.endsAt),
        primary_location_id: form.primaryLocationId || null,
        from_location_id: form.fromLocationId || null,
        to_location_id: form.toLocationId || null,
        primary_contact_id: form.primaryContactId || null,
        is_visible: form.isVisible,
        is_highlight: form.isHighlight,
        notes: form.notes || null,
        admin_notes: form.adminNotes || null,
        metadata_json: nextMetadata,
      });
      await trackJourneyEvent("/admin/logistics/journey", "journey_saved", { itemId: selectedItem.id });
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      await publishJourney();
      await trackJourneyEvent("/admin/logistics/journey", "journey_preview_opened", { versionId: draftQuery.data?.version?.id || null });
    } finally {
      setPublishing(false);
    }
  };

  const handleDayDragEnd = async (day: number, event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    const dayItems = groupedItems.find(([groupDay]) => groupDay === day)?.[1] || [];
    const oldIndex = dayItems.findIndex((item) => item.id === active.id);
    const newIndex = dayItems.findIndex((item) => item.id === over.id);
    if (oldIndex < 0 || newIndex < 0) {
      return;
    }

    const reordered = arrayMove(dayItems, oldIndex, newIndex);
    await reorderItems(reordered.map((item) => ({ id: item.id })));
    await trackJourneyEvent("/admin/logistics/journey", "journey_item_reordered", { day, itemId: String(active.id) });
  };

  const inputCls = "h-8 w-full rounded-lg border border-border/70 bg-card/70 px-3 text-xs text-foreground/90 outline-none placeholder:text-muted-foreground/80 focus:border-border";

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">Loading journey composer...</div>;
  }

  const openEditor = (itemId: string) => {
    setSelectedItemId(itemId);
    setEditorOpen(true);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Journey Composer"
        description="Keep draft ordering and the traveler preview visible on the page. Open one popup workspace when you need to edit route metadata, notes, or rich-text details."
        actions={
          <Button type="button" onClick={() => void handlePublish()} disabled={publishing || items.length === 0}>
            {publishing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {publishing ? "Publishing..." : "Publish Journey"}
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="space-y-4">
          <section className="space-y-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
            <div className="flex items-center gap-2">
              <Layers3 className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-semibold text-foreground">Draft order</p>
                <p className="typography-metadata text-muted-foreground">Drag items within each day group, then open a popup only for the item you want to refine.</p>
              </div>
            </div>
            <div className="space-y-4">
              {groupedItems.length === 0 ? (
                <AdminEmptyState icon={Layers3} title="Draft is empty" description="Add flights, schedule items, or manual steps to start composing the Journey." />
              ) : (
                groupedItems.map(([day, dayItems]) => (
                  <div key={day} className="space-y-2">
                    <p className="typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">Day {day}</p>
                    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={(event) => void handleDayDragEnd(day, event)}>
                      <SortableContext items={dayItems.map((item) => item.id)} strategy={verticalListSortingStrategy}>
                        <div className="space-y-2">
                          {dayItems.map((item) => (
                            <SortableJourneyItem
                              key={item.id}
                              item={item}
                              isSelected={selectedItem?.id === item.id}
                              onSelect={() => openEditor(item.id)}
                            />
                          ))}
                        </div>
                      </SortableContext>
                    </DndContext>
                  </div>
                ))
              )}
            </div>
          </section>

          <Accordion
            type="multiple"
            defaultValue={["manual", "flights", "schedule", "directory"]}
            className="rounded-[1.5rem] border border-border/70 bg-card/65 px-5"
          >
            <AccordionItem value="manual">
              <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
                Manual items
              </AccordionTrigger>
              <AccordionContent className="space-y-2 pb-4">
                {(["transfer", "stay", "note"] as JourneyItemType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      void addManualItem(type);
                      void trackJourneyEvent("/admin/logistics/journey", "journey_item_added", { source: "manual", type });
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-border/70 bg-background/72 px-3 py-2 text-xs font-medium text-foreground/90 hover:bg-background/78"
                  >
                    <span className="capitalize">{type}</span>
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                ))}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="flights">
              <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
                Flights source
              </AccordionTrigger>
              <AccordionContent className="space-y-2 pb-4">
                {flights.map((flight) => (
                  <button
                    key={flight.id}
                    type="button"
                    onClick={() => {
                      void addFlightItem(flight.id);
                      void trackJourneyEvent("/admin/logistics/journey", "journey_item_added", { source: "flight", flightId: flight.id });
                    }}
                    className="w-full rounded-xl border border-border/70 bg-background/72 p-3 text-left hover:bg-background/78"
                  >
                    <div className="flex items-center gap-2 text-foreground">
                      <Plane className="h-3.5 w-3.5" />
                      <span className="text-sm font-semibold">{flight.code}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{flight.origin_airport} → {flight.destination_airport}</p>
                  </button>
                ))}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="schedule">
              <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
                Schedule source
              </AccordionTrigger>
              <AccordionContent className="space-y-2 pb-4">
                {scheduleSources.map((scheduleItem) => (
                  <button
                    key={scheduleItem.id}
                    type="button"
                    onClick={() => {
                      void addScheduleItem(scheduleItem.id);
                      void trackJourneyEvent("/admin/logistics/journey", "journey_item_added", { source: "schedule", scheduleItemId: scheduleItem.id });
                    }}
                    className="w-full rounded-xl border border-border/70 bg-background/72 p-3 text-left hover:bg-background/78"
                  >
                    <p className="text-sm font-semibold text-foreground">{scheduleItem.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Day {scheduleItem.day_number} • {scheduleItem.time_range || scheduleItem.location || "No secondary label"}
                    </p>
                  </button>
                ))}
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="directory">
              <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
                Locations and hotlines
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pb-4">
                <div>
                  <p className="inline-flex items-center gap-2 typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" />
                    Locations
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {locations.slice(0, 8).map((location) => (
                      <span key={location.id} className="rounded-full border border-border/70 px-2.5 py-1 typography-label font-semibold uppercase tracking-[0.14em] text-foreground/85">
                        {location.short_label || location.name}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="inline-flex items-center gap-2 typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <Phone className="h-3.5 w-3.5" />
                    Hotlines
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {contacts.filter((contact) => contact.is_hotline).slice(0, 6).map((contact) => (
                      <span key={contact.id} className="rounded-full border border-border/70 px-2.5 py-1 typography-label font-semibold uppercase tracking-[0.14em] text-foreground/85">
                        {contact.name}
                      </span>
                    ))}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <section className="space-y-4 rounded-[1.5rem] border border-border/70 bg-card/65 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="typography-label text-muted-foreground/80">Traveler preview</p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Review the client-facing flow without an always-open inspector</h3>
            </div>
            {selectedItem && (
              <Button variant="outline" onClick={() => setEditorOpen(true)}>
                Edit Selected Item
              </Button>
            )}
          </div>

          <div className="rounded-[1.3rem] border border-border/70 bg-background/82 p-4">
            {selectedItem ? (
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="typography-label uppercase tracking-[0.18em] text-muted-foreground">
                    {selectedItem.sourceKind.replace("_", " ")} source • {selectedItem.type}
                  </p>
                  <p className="mt-2 text-lg font-semibold text-foreground">{selectedItem.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{getItemHeadlineRoute(selectedItem)}</p>
                </div>
                {!selectedItem.isVisible && (
                  <span className="rounded-full border border-border/70 bg-background/88 px-3 py-1 text-xs font-medium text-foreground/80">
                    Hidden from traveler view
                  </span>
                )}
              </div>
            ) : (
              <p className="text-sm leading-6 text-muted-foreground">Select any draft item to inspect how it appears in the embedded Journey preview.</p>
            )}
          </div>

          <div className="overflow-hidden rounded-[1.5rem] border border-border/70 bg-background/82 p-2">
            <JourneyExperience
              payload={draftQuery.data}
              selectedItemId={selectedItemId}
              onSelectedItemChange={setSelectedItemId}
              mode="embedded"
              showHiddenItems={false}
            />
          </div>
        </section>
      </div>

      <AdminModalWorkspace
        open={editorOpen && Boolean(selectedItem)}
        onClose={() => setEditorOpen(false)}
        title={selectedItem ? selectedItem.title : "Journey item"}
        description="Edit the selected journey item in a single-column popup. Routing, notes, and type-specific details are grouped so the page stays readable."
        footerActions={
          <>
            <Button variant="outline" onClick={() => setEditorOpen(false)}>
              Close
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                if (!selectedItem) {
                  return;
                }

                await deleteItem(selectedItem.id);
                await trackJourneyEvent("/admin/logistics/journey", "journey_item_removed", { itemId: selectedItem.id });
                setSelectedItemId(null);
                setEditorOpen(false);
              }}
              disabled={!selectedItem}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Remove
            </Button>
            <Button onClick={() => void handleSave()} disabled={saving || !selectedItem}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Save Draft
            </Button>
          </>
        }
      >
        {selectedItem ? (
          <div className="space-y-4">
            <div className="rounded-[1.3rem] border border-border/70 bg-card/65 p-4">
              <p className="typography-label text-muted-foreground/80">Source reference</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {selectedItem.flight
                  ? `${selectedItem.flight.code} • ${selectedItem.flight.origin_airport} → ${selectedItem.flight.destination_airport}`
                  : selectedItem.scheduleSource
                    ? `Day ${selectedItem.scheduleSource.day_number} • ${selectedItem.scheduleSource.title}`
                    : "Manual journey item"}
              </p>
            </div>

            <Accordion
              type="multiple"
              defaultValue={["overview", "routing", "notes", "details"]}
              className="rounded-[1.5rem] border border-border/70 bg-card/65 px-5"
            >
              <AccordionItem value="overview">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
                  Core information
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pb-4">
                  <div className="grid gap-3">
                    <InspectorField label="Title">
                      <input type="text" value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} className={inputCls} />
                    </InspectorField>
                    <InspectorField label="Subtitle">
                      <input type="text" value={form.subtitle} onChange={(event) => setForm((current) => ({ ...current, subtitle: event.target.value }))} className={inputCls} />
                    </InspectorField>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <InspectorField label="Trip day">
                      <input type="number" min={1} max={30} value={form.tripDay} onChange={(event) => setForm((current) => ({ ...current, tripDay: Number(event.target.value) || 1 }))} className={inputCls} />
                    </InspectorField>
                    <InspectorField label="Sort order">
                      <input type="number" min={0} value={form.sortOrder} onChange={(event) => setForm((current) => ({ ...current, sortOrder: Number(event.target.value) || 0 }))} className={inputCls} />
                    </InspectorField>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <InspectorField label="Type">
                      <select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value as JourneyItemType }))} className={inputCls + " [&>option]:bg-background"}>
                        <option value="flight">Flight</option>
                        <option value="transfer">Transfer</option>
                        <option value="activity">Activity</option>
                        <option value="stay">Stay</option>
                        <option value="note">Note</option>
                      </select>
                    </InspectorField>
                    <InspectorField label="Transport">
                      <select value={form.transportMode} onChange={(event) => setForm((current) => ({ ...current, transportMode: event.target.value as TransportMode | "" }))} className={inputCls + " [&>option]:bg-background"}>
                        <option value="">None</option>
                        <option value="plane">Plane</option>
                        <option value="bus">Bus</option>
                        <option value="car">Car</option>
                        <option value="walk">Walk</option>
                        <option value="other">Other</option>
                      </select>
                    </InspectorField>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <InspectorField label="Starts at">
                      <input type="datetime-local" value={form.startsAt} onChange={(event) => setForm((current) => ({ ...current, startsAt: event.target.value }))} className={inputCls} />
                    </InspectorField>
                    <InspectorField label="Ends at">
                      <input type="datetime-local" value={form.endsAt} onChange={(event) => setForm((current) => ({ ...current, endsAt: event.target.value }))} className={inputCls} />
                    </InspectorField>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="routing">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
                  Routing and visibility
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pb-4">
                  <div className="grid gap-3">
                    <InspectorField label="Primary location">
                      <select value={form.primaryLocationId} onChange={(event) => setForm((current) => ({ ...current, primaryLocationId: event.target.value }))} className={inputCls + " [&>option]:bg-background"}>
                        <option value="">None</option>
                        {locations.map((location: LocationRow) => (
                          <option key={location.id} value={location.id}>
                            {location.name}
                          </option>
                        ))}
                      </select>
                    </InspectorField>
                    <InspectorField label="From location">
                      <select value={form.fromLocationId} onChange={(event) => setForm((current) => ({ ...current, fromLocationId: event.target.value }))} className={inputCls + " [&>option]:bg-background"}>
                        <option value="">None</option>
                        {locations.map((location: LocationRow) => (
                          <option key={location.id} value={location.id}>
                            {location.name}
                          </option>
                        ))}
                      </select>
                    </InspectorField>
                    <InspectorField label="To location">
                      <select value={form.toLocationId} onChange={(event) => setForm((current) => ({ ...current, toLocationId: event.target.value }))} className={inputCls + " [&>option]:bg-background"}>
                        <option value="">None</option>
                        {locations.map((location: LocationRow) => (
                          <option key={location.id} value={location.id}>
                            {location.name}
                          </option>
                        ))}
                      </select>
                    </InspectorField>
                    <InspectorField label="Contact / hotline">
                      <select value={form.primaryContactId} onChange={(event) => setForm((current) => ({ ...current, primaryContactId: event.target.value }))} className={inputCls + " [&>option]:bg-background"}>
                        <option value="">None</option>
                        {contacts.map((contact: ContactRow) => (
                          <option key={contact.id} value={contact.id}>
                            {contact.name} • {contact.phone}
                          </option>
                        ))}
                      </select>
                    </InspectorField>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="flex items-center gap-2 rounded-lg border border-border/70 bg-background/72 px-3 py-2 text-xs text-foreground/85">
                      <input type="checkbox" checked={form.isVisible} onChange={(event) => setForm((current) => ({ ...current, isVisible: event.target.checked }))} />
                      Visible on client
                    </label>
                    <label className="flex items-center gap-2 rounded-lg border border-border/70 bg-background/72 px-3 py-2 text-xs text-foreground/85">
                      <input type="checkbox" checked={form.isHighlight} onChange={(event) => setForm((current) => ({ ...current, isHighlight: event.target.checked }))} />
                      Highlight route
                    </label>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="notes">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
                  Editorial notes
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pb-4">
                  <InspectorField label="Notes">
                    <AdminRichTextEditor
                      value={form.notesRichText}
                      fallback={form.notes}
                      compactToolbar
                      minHeightClassName="min-h-[150px]"
                      placeholder="Internal travel notes for the client view..."
                      onChange={(nextValue) =>
                        setForm((current) => ({
                          ...current,
                          notes: nextValue.plainText,
                          notesRichText: nextValue.document
                        }))
                      }
                    />
                  </InspectorField>

                  <InspectorField label="Admin notes">
                    <AdminRichTextEditor
                      value={form.adminNotesRichText}
                      fallback={form.adminNotes}
                      compactToolbar
                      minHeightClassName="min-h-[150px]"
                      placeholder="Private operator notes and backstage context..."
                      onChange={(nextValue) =>
                        setForm((current) => ({
                          ...current,
                          adminNotes: nextValue.plainText,
                          adminNotesRichText: nextValue.document
                        }))
                      }
                    />
                  </InspectorField>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="details">
                <AccordionTrigger className="text-base font-semibold text-foreground hover:no-underline">
                  Type-specific details
                </AccordionTrigger>
                <AccordionContent className="space-y-4 pb-4">
                  {form.type === "transfer" && (
                    <div className="grid gap-3">
                      <InspectorField label="Vehicle type">
                        <input type="text" value={form.vehicleType} onChange={(event) => setForm((current) => ({ ...current, vehicleType: event.target.value }))} className={inputCls} />
                      </InspectorField>
                      <InspectorField label="Pickup point">
                        <input type="text" value={form.pickupPoint} onChange={(event) => setForm((current) => ({ ...current, pickupPoint: event.target.value }))} className={inputCls} />
                      </InspectorField>
                      <InspectorField label="Drop-off point">
                        <input type="text" value={form.dropoffPoint} onChange={(event) => setForm((current) => ({ ...current, dropoffPoint: event.target.value }))} className={inputCls} />
                      </InspectorField>
                      <InspectorField label="Estimated arrival">
                        <input type="text" value={form.estimatedArrival} onChange={(event) => setForm((current) => ({ ...current, estimatedArrival: event.target.value }))} className={inputCls} />
                      </InspectorField>
                    </div>
                  )}

                  {form.type === "activity" && (
                    <InspectorField label="Activity description">
                      <AdminRichTextEditor
                        value={form.descriptionRichText}
                        fallback={form.description}
                        compactToolbar
                        minHeightClassName="min-h-[180px]"
                        placeholder="Describe the experience, meeting point, and what to expect..."
                        onChange={(nextValue) =>
                          setForm((current) => ({
                            ...current,
                            description: nextValue.plainText,
                            descriptionRichText: nextValue.document
                          }))
                        }
                      />
                    </InspectorField>
                  )}

                  {form.type === "stay" && (
                    <div className="grid gap-3">
                      <InspectorField label="Room / building">
                        <input type="text" value={form.room} onChange={(event) => setForm((current) => ({ ...current, room: event.target.value }))} className={inputCls} />
                      </InspectorField>
                      <InspectorField label="Check-in note">
                        <AdminRichTextEditor
                          value={form.checkInNoteRichText}
                          fallback={form.checkInNote}
                          compactToolbar
                          minHeightClassName="min-h-[150px]"
                          placeholder="Arrival guidance, front desk details, or baggage notes..."
                          onChange={(nextValue) =>
                            setForm((current) => ({
                              ...current,
                              checkInNote: nextValue.plainText,
                              checkInNoteRichText: nextValue.document
                            }))
                          }
                        />
                      </InspectorField>
                      <InspectorField label="Check-out note">
                        <AdminRichTextEditor
                          value={form.checkOutNoteRichText}
                          fallback={form.checkOutNote}
                          compactToolbar
                          minHeightClassName="min-h-[150px]"
                          placeholder="Departure timing, luggage storage, or late checkout details..."
                          onChange={(nextValue) =>
                            setForm((current) => ({
                              ...current,
                              checkOutNote: nextValue.plainText,
                              checkOutNoteRichText: nextValue.document
                            }))
                          }
                        />
                      </InspectorField>
                    </div>
                  )}

                  {form.type === "note" && (
                    <InspectorField label="Note body">
                      <AdminRichTextEditor
                        value={form.bodyRichText}
                        fallback={form.body}
                        compactToolbar
                        minHeightClassName="min-h-[180px]"
                        placeholder="Compose a note card, briefing, or contextual message..."
                        onChange={(nextValue) =>
                          setForm((current) => ({
                            ...current,
                            body: nextValue.plainText,
                            bodyRichText: nextValue.document
                          }))
                        }
                      />
                    </InspectorField>
                  )}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        ) : (
          <AdminEmptyState
            icon={Plus}
            title="Select a journey item"
            description="Pick an item from the draft order to edit labels, routing, visibility, and detail metadata."
          />
        )}
      </AdminModalWorkspace>
    </div>
  );
}
