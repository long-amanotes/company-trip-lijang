import { useState } from "react";
import { useFlights } from "@/modules/flights/hooks/use-flights";
import { FlightCard } from "@/modules/flights/components/flight-card";
import { FlightMap } from "@/modules/flights/components/flight-map";
import { FlightDetailPanel } from "@/modules/flights/components/flight-detail-panel";
import { SeatMap } from "@/modules/flights/components/seat-map";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Map, List, X } from "lucide-react";
import type { FlightRow } from "@/modules/flights/types";

const DEFAULT_LAYOUT_ID = "00000000-0000-0000-0000-000000000001";

const Flights = () => {
  const [tab, setTab] = useState<"outbound" | "return">("outbound");
  const [view, setView] = useState<"map" | "list">("map");
  const [selectedFlight, setSelectedFlight] = useState<FlightRow | null>(null);
  const [showSeatMap, setShowSeatMap] = useState(false);
  const { data: flights, isLoading } = useFlights();

  const filtered = (flights ?? []).filter((f) => f.direction === tab);

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-h-[calc(100vh-4rem)] pb-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 flex-shrink-0">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">Flights</h1>
          <p className="text-sm text-muted-foreground mt-1">Interactive route map & flight details</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex bg-muted rounded-lg p-0.5">
            <button
              onClick={() => setView("map")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all",
                view === "map"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Map className="h-3.5 w-3.5" /> Map
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all",
                view === "list"
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 flex-shrink-0">
        {(["outbound", "return"] as const).map((t) => (
          <button
            key={t}
            onClick={() => { setTab(t); setSelectedFlight(null); setShowSeatMap(false); }}
            className={cn(
              "px-5 py-2.5 rounded-xl text-sm font-bold capitalize transition-all",
              tab === t
                ? "bg-primary text-primary-foreground shadow-lg"
                : "glass-card text-muted-foreground hover:text-foreground"
            )}
          >
            {t === "outbound" ? "✈️ Outbound" : "🔙 Return"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex-1 glass-card animate-pulse" />
      ) : view === "map" ? (
        /* Map View */
        <div className="flex-1 flex gap-4 min-h-0">
          <div className="flex-1 min-h-0">
            <FlightMap
              flights={flights ?? []}
              selectedFlight={selectedFlight}
              onSelectFlight={setSelectedFlight}
              activeTab={tab}
            />
          </div>

          {/* Detail Side Panel (desktop) */}
          <div className="w-80 flex-shrink-0 hidden lg:flex flex-col gap-3 overflow-y-auto">
            {showSeatMap ? (
              <motion.div
                key="seatmap"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
              >
                <SeatMap
                  layoutId={DEFAULT_LAYOUT_ID}
                  onClose={() => setShowSeatMap(false)}
                />
              </motion.div>
            ) : selectedFlight ? (
              <motion.div
                key={selectedFlight.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
              >
                <FlightDetailPanel
                  flight={selectedFlight}
                  onClose={() => setSelectedFlight(null)}
                  onViewSeats={() => setShowSeatMap(true)}
                />
              </motion.div>
            ) : (
              <div className="metronic-card p-5 text-center space-y-2">
                <Map className="h-8 w-8 text-muted-foreground mx-auto" />
                <p className="text-sm font-bold text-foreground">Select a route</p>
                <p className="text-xs text-muted-foreground">
                  Click on a pin or route line to view flight details
                </p>
              </div>
            )}

            {/* Flight list below detail */}
            {!showSeatMap && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
                  All {tab} flights
                </p>
                {filtered.map((flight) => (
                  <button
                    key={flight.id}
                    onClick={() => setSelectedFlight(flight)}
                    className={cn(
                      "w-full text-left metronic-card p-3 transition-all",
                      selectedFlight?.id === flight.id && "ring-2 ring-primary"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-foreground">{flight.flight_number}</p>
                        <p className="text-xs text-muted-foreground">{flight.airline_name}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {flight.departure_airport_code} → {flight.arrival_airport_code}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile bottom panel */}
          {selectedFlight && !showSeatMap && (
            <motion.div
              key={`mobile-${selectedFlight.id}`}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-[2000] lg:hidden p-4 bg-background border-t border-border rounded-t-2xl shadow-xl max-h-[60vh] overflow-y-auto"
            >
              <FlightDetailPanel
                flight={selectedFlight}
                onClose={() => setSelectedFlight(null)}
                onViewSeats={() => setShowSeatMap(true)}
              />
            </motion.div>
          )}

          {/* Mobile seat map modal */}
          {showSeatMap && (
            <div
              className="fixed inset-0 z-[3000] lg:hidden bg-background/80 backdrop-blur-sm flex items-end justify-center"
              onClick={() => setShowSeatMap(false)}
            >
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="w-full max-h-[85vh] overflow-y-auto bg-background border-t border-border rounded-t-2xl shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <SeatMap
                  layoutId={DEFAULT_LAYOUT_ID}
                  onClose={() => setShowSeatMap(false)}
                />
              </motion.div>
            </div>
          )}
        </div>
      ) : (
        /* List View */
        <div className="flex-1 overflow-y-auto pb-20">
          <motion.div
            key={tab}
            initial={{ opacity: 0, x: tab === "outbound" ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25 }}
            className="relative space-y-4"
          >
            <div className="absolute left-6 top-4 bottom-4 w-px bg-border hidden sm:block" />
            {filtered.map((flight, i) => (
              <div key={flight.id} className="relative sm:pl-14">
                <div className="hidden sm:block absolute left-[18px] top-8 w-3 h-3 rounded-full bg-primary ring-4 ring-background z-10" />
                <p className="text-xs text-muted-foreground mb-2 font-bold uppercase tracking-wider">
                  Leg {i + 1}
                </p>
                <FlightCard flight={flight} />
              </div>
            ))}
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Flights;
