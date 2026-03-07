import { CountdownTimer } from "@/modules/dashboard/components/countdown-timer";
import { useFlights } from "@/modules/flights/hooks/use-flights";
import { useAnnouncements } from "@/modules/dashboard/hooks/use-announcements";
import { Plane, Calendar, MapPin, Megaphone, Users, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

const Index = () => {
  const { data: flights } = useFlights();
  const { data: announcements } = useAnnouncements();
  const nextFlight = flights?.[0];
  const pinnedAnnouncements = announcements?.filter((a) => a.is_pinned) ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Hero */}
      <section className="text-center space-y-5 pt-4 sm:pt-8">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-body">
            April 14 – 18, 2026 · Lijiang, China
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-bold text-foreground">
            Amanotes Lijiang Trip
          </h1>
        </div>
        <CountdownTimer />
      </section>

      {/* Pinned Announcements */}
      {pinnedAnnouncements.length > 0 && (
        <section className="space-y-3">
          {pinnedAnnouncements.map((a) => (
            <div key={a.id} className="metronic-card p-4 flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10 shrink-0">
                <Megaphone className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm text-foreground">{a.title}</span>
                  <Badge variant={a.severity === "error" ? "destructive" : a.severity === "warning" ? "secondary" : "default"} className="capitalize text-[10px]">
                    {a.severity}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{a.content}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Stat Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="metronic-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10"><Calendar className="h-4 w-4 text-primary" /></div>
          </div>
          <p className="text-2xl font-display font-bold text-foreground">5</p>
          <p className="text-xs text-muted-foreground">Days</p>
        </div>
        <div className="metronic-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10"><Plane className="h-4 w-4 text-primary" /></div>
          </div>
          <p className="text-2xl font-display font-bold text-foreground">{flights?.length ?? "—"}</p>
          <p className="text-xs text-muted-foreground">Flights</p>
        </div>
        <div className="metronic-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-accent/20"><MapPin className="h-4 w-4 text-accent" /></div>
          </div>
          <p className="text-2xl font-display font-bold text-foreground">Lijiang</p>
          <p className="text-xs text-muted-foreground">Yunnan, China</p>
        </div>
        <div className="metronic-card p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary/10"><Clock className="h-4 w-4 text-primary" /></div>
          </div>
          <p className="text-2xl font-display font-bold text-foreground">~15°C</p>
          <p className="text-xs text-muted-foreground">Avg Temperature</p>
        </div>
      </section>

      {/* Quick Links */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/flights" className="metronic-card p-5 group">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-primary/10"><Plane className="h-4 w-4 text-primary" /></div>
            <span className="text-sm font-bold text-foreground">Next Flight</span>
          </div>
          {nextFlight ? (
            <>
              <p className="text-lg font-display font-bold text-foreground">
                {nextFlight.departure_airport_code} → {nextFlight.arrival_airport_code}
              </p>
              <p className="text-sm text-muted-foreground">
                {nextFlight.flight_number} · {format(new Date(nextFlight.departure_datetime), "MMM d, HH:mm")}
              </p>
            </>
          ) : (
            <div className="h-10 animate-pulse rounded bg-muted" />
          )}
        </Link>

        <Link to="/schedule" className="metronic-card p-5 group">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-primary/10"><Calendar className="h-4 w-4 text-primary" /></div>
            <span className="text-sm font-bold text-foreground">Schedule</span>
          </div>
          <p className="text-lg font-display font-bold text-foreground">5 Days</p>
          <p className="text-sm text-muted-foreground">Full itinerary with activities</p>
        </Link>

        <Link to="/info" className="metronic-card p-5 group">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-accent/20"><MapPin className="h-4 w-4 text-accent" /></div>
            <span className="text-sm font-bold text-foreground">Trip Info</span>
          </div>
          <p className="text-lg font-display font-bold text-foreground">Guides & Tips</p>
          <p className="text-sm text-muted-foreground">Packing, health, local info</p>
        </Link>
      </section>
    </div>
  );
};

export default Index;
