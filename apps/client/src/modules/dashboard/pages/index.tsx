import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@shared/supabase";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useFlights, useAnnouncements } from "@/hooks/useSupabaseData";
import { CountdownTimer } from "@/modules/dashboard/components/countdown-timer";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { Plane, Calendar, MapPin, Megaphone, Bus, BedDouble, CheckCircle2, XCircle } from "lucide-react";
import type { Tables } from "@shared/types";

type UserAllocation = Tables<"user_allocations">;
type UserSubmission = Tables<"user_submissions">;

function useMyAllocation(userId?: string) {
  return useQuery({
    queryKey: ["user_allocation", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_allocations")
        .select(`
          *,
          outbound_flight:outbound_flight_id(*),
          return_flight:return_flight_id(*)
        `)
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

function useMySubmission(userId?: string) {
  return useQuery({
    queryKey: ["user_submission", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_submissions")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data as UserSubmission | null;
    },
  });
}

const Index = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: flights } = useFlights();
  const { data: announcements } = useAnnouncements();
  const { data: allocation } = useMyAllocation(user?.id);
  const { data: submission } = useMySubmission(user?.id);

  const [passport, setPassport] = useState<boolean>(submission?.passport_status ?? false);
  const [visa, setVisa] = useState<boolean>(submission?.visa_status ?? false);
  const [dietary, setDietary] = useState(submission?.dietary_notes ?? "");
  const [saved, setSaved] = useState(false);

  const upsertSubmission = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("user_submissions")
        .upsert(
          { user_id: user!.id, passport_status: passport, visa_status: visa, dietary_notes: dietary || null },
          { onConflict: "user_id" }
        );
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["user_submission", user?.id] });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const pinnedAnnouncements = announcements?.filter((a) => a.is_pinned) ?? [];
  const outFlight = (allocation as any)?.outbound_flight;
  const retFlight = (allocation as any)?.return_flight;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Hero */}
      <section className="text-center space-y-4 pt-4">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          April 14 – 18, 2026 · Lijiang, China
        </p>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground">
          Amanotes Lijiang Trip
        </h1>
        <CountdownTimer />
      </section>

      {/* Pinned Announcements */}
      {pinnedAnnouncements.length > 0 && (
        <section className="space-y-2">
          {pinnedAnnouncements.map((a) => (
            <div key={a.id} className="rounded-lg border border-border bg-card p-4 flex items-start gap-3">
              <Megaphone className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">{a.title}</p>
                <p className="text-sm text-muted-foreground">{a.content}</p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Personal Allocations */}
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Your Allocations</h2>
        {allocation ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Bus className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-muted-foreground">Bus</span>
              </div>
              <p className="text-lg font-bold text-foreground">{allocation.bus_number || "TBD"}</p>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <BedDouble className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-muted-foreground">Room</span>
              </div>
              <p className="text-lg font-bold text-foreground">{allocation.hotel_room_number || "TBD"}</p>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Plane className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-muted-foreground">Outbound</span>
              </div>
              <p className="text-sm font-bold text-foreground">
                {outFlight ? `${outFlight.departure_airport_code} → ${outFlight.arrival_airport_code}` : "TBD"}
              </p>
              {outFlight && <p className="text-xs text-muted-foreground">{format(new Date(outFlight.departure_datetime), "MMM d, HH:mm")}</p>}
            </div>
            <div className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <Plane className="h-4 w-4 text-muted-foreground rotate-180" />
                <span className="text-xs font-medium text-muted-foreground">Return</span>
              </div>
              <p className="text-sm font-bold text-foreground">
                {retFlight ? `${retFlight.departure_airport_code} → ${retFlight.arrival_airport_code}` : "TBD"}
              </p>
              {retFlight && <p className="text-xs text-muted-foreground">{format(new Date(retFlight.departure_datetime), "MMM d, HH:mm")}</p>}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground rounded-lg border bg-card p-4">
            No allocation assigned yet. Contact the organizer.
          </p>
        )}
      </section>

      {/* Submission Form */}
      <section>
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">Travel Checklist</h2>
        <div className="rounded-lg border bg-card p-5 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={passport}
                onChange={(e) => setPassport(e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <span className="text-sm font-medium text-foreground">Passport ready</span>
              {passport
                ? <CheckCircle2 className="h-4 w-4 text-green-500 ml-auto" />
                : <XCircle className="h-4 w-4 text-muted-foreground ml-auto" />
              }
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={visa}
                onChange={(e) => setVisa(e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <span className="text-sm font-medium text-foreground">Visa obtained</span>
              {visa
                ? <CheckCircle2 className="h-4 w-4 text-green-500 ml-auto" />
                : <XCircle className="h-4 w-4 text-muted-foreground ml-auto" />
              }
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Dietary notes</label>
            <textarea
              value={dietary}
              onChange={(e) => setDietary(e.target.value)}
              rows={2}
              placeholder="Vegetarian, allergies, etc."
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => upsertSubmission.mutate()}
              disabled={upsertSubmission.isPending}
              className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {upsertSubmission.isPending ? "Saving..." : "Save"}
            </button>
            {saved && <span className="text-sm text-green-600 font-medium">Saved!</span>}
            {upsertSubmission.isError && <span className="text-sm text-destructive">Save failed. Try again.</span>}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/flights" className="rounded-lg border bg-card p-5 hover:border-primary/50 transition-colors">
          <div className="flex items-center gap-3 mb-2">
            <Plane className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-foreground">Flights</span>
          </div>
          <p className="text-sm text-muted-foreground">{flights?.length ?? "—"} flight legs</p>
        </Link>
        <Link to="/schedule" className="rounded-lg border bg-card p-5 hover:border-primary/50 transition-colors">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-foreground">Schedule</span>
          </div>
          <p className="text-sm text-muted-foreground">5-day full itinerary</p>
        </Link>
        <Link to="/info" className="rounded-lg border bg-card p-5 hover:border-primary/50 transition-colors">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-foreground">Trip Info</span>
          </div>
          <p className="text-sm text-muted-foreground">Guides, rules & tips</p>
        </Link>
      </section>
    </div>
  );
};

export default Index;
