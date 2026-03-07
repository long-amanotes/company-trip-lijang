import { Plane } from "lucide-react";
import { format } from "date-fns";
import type { FlightRow } from "@/modules/flights/types";

function formatTime(iso: string) {
  return format(new Date(iso), "HH:mm");
}

function getDuration(dep: string, arr: string) {
  const diff = new Date(arr).getTime() - new Date(dep).getTime();
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}

export function FlightCard({ flight }: { flight: FlightRow }) {
  return (
    <div className="glass-card p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary px-2.5 py-1 rounded-full">
            {flight.airline_name}
          </span>
          <span className="text-sm font-bold text-foreground">{flight.flight_number}</span>
        </div>
        <span className="text-xs text-muted-foreground">{getDuration(flight.departure_datetime, flight.arrival_datetime)}</span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 text-left">
          <p className="text-2xl font-display font-bold text-foreground">{formatTime(flight.departure_datetime)}</p>
          <p className="text-lg font-bold text-foreground">{flight.departure_airport_code}</p>
          <p className="text-xs text-muted-foreground">{flight.departure_city}</p>
        </div>

        <div className="flex flex-col items-center gap-1 flex-shrink-0">
          <Plane className="h-5 w-5 text-primary rotate-90" />
          <div className="w-16 sm:w-24 h-px bg-border" />
        </div>

        <div className="flex-1 text-right">
          <p className="text-2xl font-display font-bold text-foreground">{formatTime(flight.arrival_datetime)}</p>
          <p className="text-lg font-bold text-foreground">{flight.arrival_airport_code}</p>
          <p className="text-xs text-muted-foreground">{flight.arrival_city}</p>
        </div>
      </div>

      {flight.notes && (
        <p className="text-xs text-muted-foreground border-t border-border pt-3">{flight.notes}</p>
      )}
    </div>
  );
}
