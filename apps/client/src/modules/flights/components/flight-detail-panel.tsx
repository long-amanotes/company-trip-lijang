import { Plane, Clock, MapPin, X } from "lucide-react";
import { format } from "date-fns";
import type { FlightRow } from "@/modules/flights/types";

function getDuration(dep: string, arr: string) {
  const diff = new Date(arr).getTime() - new Date(dep).getTime();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}

interface FlightDetailPanelProps {
  flight: FlightRow;
  onClose: () => void;
  onViewSeats?: () => void;
}

export function FlightDetailPanel({ flight, onClose, onViewSeats }: FlightDetailPanelProps) {
  return (
    <div className="metronic-card p-5 space-y-4 animate-in slide-in-from-right-5 duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Plane className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="font-bold text-foreground text-sm">{flight.flight_number}</p>
            <p className="text-xs text-muted-foreground">{flight.airline_name}</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground p-1.5 rounded-lg hover:bg-muted transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Route */}
      <div className="border-t border-border pt-4">
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <p className="text-2xl font-display font-bold text-foreground">
              {format(new Date(flight.departure_datetime), "HH:mm")}
            </p>
            <p className="text-lg font-bold text-foreground">{flight.departure_airport_code}</p>
            <p className="text-xs text-muted-foreground">{flight.departure_city}</p>
            <p className="text-xs text-muted-foreground">{flight.departure_country}</p>
          </div>

          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <p className="text-xs font-bold text-muted-foreground">
              {getDuration(flight.departure_datetime, flight.arrival_datetime)}
            </p>
            <div className="w-12 h-px bg-border" />
            <Plane className="h-4 w-4 text-primary rotate-90" />
          </div>

          <div className="flex-1 text-right">
            <p className="text-2xl font-display font-bold text-foreground">
              {format(new Date(flight.arrival_datetime), "HH:mm")}
            </p>
            <p className="text-lg font-bold text-foreground">{flight.arrival_airport_code}</p>
            <p className="text-xs text-muted-foreground">{flight.arrival_city}</p>
            <p className="text-xs text-muted-foreground">{flight.arrival_country}</p>
          </div>
        </div>
      </div>

      {/* Date */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2">
        <MapPin className="h-3 w-3" />
        <span>{format(new Date(flight.departure_datetime), "EEEE, MMMM d, yyyy")}</span>
      </div>

      {/* Notes */}
      {flight.notes && (
        <div className="border-t border-border pt-3">
          <p className="text-xs text-muted-foreground">{flight.notes}</p>
        </div>
      )}

      {/* View Seats CTA */}
      {onViewSeats && (
        <button
          onClick={onViewSeats}
          className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
        >
          <MapPin className="h-4 w-4" />
          View Seat Map
        </button>
      )}
    </div>
  );
}
