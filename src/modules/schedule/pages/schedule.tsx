import { useState } from "react";
import { useScheduleItems } from "@/modules/schedule/hooks/use-schedule-items";
import { useScheduleItemImages } from "@/modules/schedule/hooks/use-schedule-images";
import { Clock, MapPin, Sun, Sunset, Moon, ArrowRight, ChevronDown, ChevronUp, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ScheduleRouteMap } from "@/modules/schedule/components/schedule-route-map";
import { LocationImages } from "@/modules/schedule/components/location-images";
import type { ScheduleRow } from "@/modules/schedule/types";

const periodIcons: Record<string, typeof Sun> = { morning: Sun, afternoon: Sunset, evening: Moon };
const periodLabels: Record<string, string> = { morning: "Morning", afternoon: "Afternoon", evening: "Evening" };

const dayLabels = [
  { day: 1, label: "Day 1 — Arrival" },
  { day: 2, label: "Day 2 — Old Town" },
  { day: 3, label: "Day 3 — Snow Mountain" },
  { day: 4, label: "Day 4 — Gorge & Farewell" },
  { day: 5, label: "Day 5 — Departure" },
];

// Small inline image previews for timeline cards
function InlineImagePreviews({ itemId }: { itemId: string }) {
  const { data: images } = useScheduleItemImages(itemId);
  if (!images || images.length === 0) return null;
  const previews = images.slice(0, 3);
  return (
    <div className="flex -space-x-2 mt-2">
      {previews.map((img, i) => (
        <img
          key={img.id}
          src={img.image_url}
          alt=""
          className="w-8 h-8 rounded-full object-cover border-2 border-background"
          style={{ zIndex: previews.length - i }}
        />
      ))}
      {images.length > 3 && (
        <div className="w-8 h-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-[10px] font-bold text-muted-foreground">
          +{images.length - 3}
        </div>
      )}
    </div>
  );
}

const Schedule = () => {
  const [activeDay, setActiveDay] = useState(1);
  const [selected, setSelected] = useState<ScheduleRow | null>(null);
  const [mapExpanded, setMapExpanded] = useState(true);
  const { data: allItems, isLoading } = useScheduleItems();

  const items = (allItems ?? []).filter((s) => s.day_number === activeDay);

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">Schedule</h1>
        <p className="text-sm text-muted-foreground mt-1">Daily itinerary for the trip</p>
      </div>

      {/* Day chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {dayLabels.map((d) => (
          <button
            key={d.day}
            onClick={() => setActiveDay(d.day)}
            className={cn(
              "flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap",
              activeDay === d.day
                ? "bg-primary text-primary-foreground shadow-lg"
                : "glass-card text-muted-foreground hover:text-foreground"
            )}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Route Map */}
      {!isLoading && items.length > 0 && (
        <div className="space-y-2">
          <button
            onClick={() => setMapExpanded(!mapExpanded)}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
          >
            <MapPin className="h-3.5 w-3.5" />
            Route Map
            {mapExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          <AnimatePresence>
            {mapExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <ScheduleRouteMap items={items} selectedItem={selected} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card p-5 h-28 animate-pulse" />
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeDay}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="relative"
          >
            {/* Vertical timeline line */}
            <div className="absolute left-[19px] top-4 bottom-4 w-0.5 bg-border" />

            <div className="space-y-1">
              {items.map((item, idx) => {
                const Icon = periodIcons[item.time_block] || Sun;
                const prevLocation = idx > 0 ? items[idx - 1].location : null;
                const showRoute = prevLocation && prevLocation !== item.location;

                return (
                  <button
                    key={item.id}
                    onClick={() => setSelected(item)}
                    className="relative w-full text-left group"
                  >
                    <div className="flex gap-4 py-3">
                      {/* Timeline dot */}
                      <div className="relative z-10 flex-shrink-0 mt-1">
                        <div className={cn(
                          "w-[10px] h-[10px] rounded-full border-2 transition-all",
                          selected?.id === item.id
                            ? "bg-primary border-primary scale-150"
                            : "bg-background border-muted-foreground/40 group-hover:border-primary"
                        )} />
                      </div>

                      {/* Content */}
                      <div className="glass-card p-4 flex-1 group-hover:scale-[1.01] transition-transform">
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="p-1.5 rounded-lg bg-primary/10">
                            <Icon className="h-3.5 w-3.5 text-primary" />
                          </div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            {periodLabels[item.time_block] || item.time_block}
                          </span>
                          {showRoute && (
                            <span className="ml-auto flex items-center gap-1 text-[10px] font-semibold text-primary/70 bg-primary/5 px-2 py-0.5 rounded-full">
                              {prevLocation?.split(" ")[0]}
                              <ArrowRight className="h-2.5 w-2.5" />
                              {item.location?.split(" ")[0]}
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-display font-bold text-foreground">{item.title}</h3>
                        <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                          {item.time_range && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />{item.time_range}
                            </span>
                          )}
                          {item.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />{item.location}
                            </span>
                          )}
                        </div>
                        {/* Inline image previews */}
                        <InlineImagePreviews itemId={item.id} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Detail modal with images */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="glass-card border-0 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">{selected?.title}</DialogTitle>
            <DialogDescription>
              {selected?.time_range} · {selected?.location}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-foreground leading-relaxed">{selected?.description}</p>
          {selected?.notes && (
            <p className="text-xs text-muted-foreground italic mt-1">{selected.notes}</p>
          )}
          {/* Location images with lightbox */}
          <div className="mt-3">
            <LocationImages location={selected?.location ?? null} scheduleItemId={selected?.id} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Schedule;
