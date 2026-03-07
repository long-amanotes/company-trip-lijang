import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { FlightRow } from "@/modules/flights/types";
import { useTheme } from "next-themes";

const AIRPORT_COORDS: Record<string, [number, number]> = {
  SGN: [10.8189, 106.6519],
  HPH: [20.8194, 106.7253],
  LJG: [26.6800, 100.2460],
};

function getCoords(code: string): [number, number] {
  return AIRPORT_COORDS[code] || [0, 0];
}

function createPinIcon(isActive: boolean, isDestination: boolean, isDimmed: boolean) {
  const color = isActive
    ? "hsl(220, 70%, 50%)"
    : isDestination
    ? "hsl(160, 60%, 50%)"
    : "hsl(220, 15%, 45%)";
  const size = isActive ? 20 : 14;
  const pulseSize = isActive ? 40 : 0;
  const opacity = isDimmed ? 0.3 : 1;

  return L.divIcon({
    className: "custom-map-pin",
    html: `<div style="position:relative;opacity:${opacity};transition:opacity 0.4s ease;">
      ${isActive ? `<div style="
        position:absolute;
        width:${pulseSize}px;height:${pulseSize}px;
        top:${-(pulseSize - size) / 2}px;left:${-(pulseSize - size) / 2}px;
        border-radius:50%;
        background:${color}20;
        border:2px solid ${color}40;
        animation:pin-pulse 2s cubic-bezier(0.4,0,0.6,1) infinite;
      "></div>` : ""}
      <div style="
        width:${size}px;height:${size}px;
        background:${color};
        border-radius:50%;
        border:2.5px solid white;
        box-shadow:0 2px 10px rgba(0,0,0,0.3);
        transition:all 0.3s ease;
        position:relative;z-index:2;
      "></div>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function getCurvedPath(from: [number, number], to: [number, number]): [number, number][] {
  const points: [number, number][] = [];
  const midLat = (from[0] + to[0]) / 2;
  const midLng = (from[1] + to[1]) / 2;
  const dist = Math.sqrt((to[0] - from[0]) ** 2 + (to[1] - from[1]) ** 2);
  const offset = dist * 0.15;
  const dx = to[1] - from[1];
  const dy = to[0] - from[0];
  const len = Math.sqrt(dx * dx + dy * dy);
  const controlLat = midLat + (dx / len) * offset;
  const controlLng = midLng - (dy / len) * offset;

  for (let t = 0; t <= 1; t += 0.02) {
    const lat = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * controlLat + t * t * to[0];
    const lng = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * controlLng + t * t * to[1];
    points.push([lat, lng]);
  }
  return points;
}

function FitBounds({ airports }: { airports: string[] }) {
  const map = useMap();
  useEffect(() => {
    const coords = airports.map(getCoords).filter(c => c[0] !== 0);
    if (coords.length > 0) {
      const bounds = L.latLngBounds(coords.map(c => L.latLng(c[0], c[1])));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 6 });
    }
  }, [airports, map]);
  return null;
}

const LIGHT_TILES = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
const DARK_TILES = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

interface FlightMapProps {
  flights: FlightRow[];
  selectedFlight: FlightRow | null;
  onSelectFlight: (flight: FlightRow | null) => void;
  activeTab: "outbound" | "return";
}

export function FlightMap({ flights, selectedFlight, onSelectFlight, activeTab }: FlightMapProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const filtered = flights.filter(f => f.direction === activeTab);

  const airportCodes = new Set<string>();
  filtered.forEach(f => {
    airportCodes.add(f.departure_airport_code);
    airportCodes.add(f.arrival_airport_code);
  });
  const allAirports = Array.from(airportCodes);

  const selectedCodes = selectedFlight
    ? [selectedFlight.departure_airport_code, selectedFlight.arrival_airport_code]
    : [];

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-border shadow-sm">
      <MapContainer
        center={[18, 104]}
        zoom={5}
        className="w-full h-full"
        style={{ background: isDark ? "hsl(222, 28%, 7%)" : "hsl(220, 20%, 97%)" }}
        zoomControl={false}
        attributionControl={false}
      >
        <TileLayer
          key={isDark ? "dark" : "light"}
          url={isDark ? DARK_TILES : LIGHT_TILES}
          attribution=""
        />
        <FitBounds airports={allAirports} />

        {filtered.map((flight) => {
          const from = getCoords(flight.departure_airport_code);
          const to = getCoords(flight.arrival_airport_code);
          if (from[0] === 0 || to[0] === 0) return null;
          const isSelected = selectedFlight?.id === flight.id;
          const isDimmed = selectedFlight !== null && !isSelected;
          const path = getCurvedPath(from, to);
          return (
            <Polyline
              key={flight.id}
              positions={path}
              pathOptions={{
                color: isSelected ? "hsl(220, 70%, 50%)" : isDimmed ? "hsl(220, 15%, 80%)" : "hsl(220, 15%, 65%)",
                weight: isSelected ? 3.5 : 2,
                dashArray: isSelected ? undefined : "6 4",
                opacity: isDimmed ? 0.3 : isSelected ? 1 : 0.7,
              }}
              eventHandlers={{ click: () => onSelectFlight(flight) }}
            />
          );
        })}

        {allAirports.map((code) => {
          const coords = getCoords(code);
          if (coords[0] === 0) return null;
          const isActive = selectedCodes.includes(code);
          const isDestination = code === "LJG";
          const isDimmed = selectedFlight !== null && !isActive;
          const relatedFlights = filtered.filter(
            f => f.departure_airport_code === code || f.arrival_airport_code === code
          );
          const cityName = relatedFlights[0]?.departure_airport_code === code
            ? relatedFlights[0].departure_city
            : relatedFlights[0]?.arrival_city;

          return (
            <Marker
              key={code}
              position={coords}
              icon={createPinIcon(isActive, isDestination, isDimmed)}
              eventHandlers={{
                click: () => {
                  if (relatedFlights.length > 0) onSelectFlight(relatedFlights[0]);
                },
              }}
            >
              <Popup className="map-popup">
                <div className="font-sans text-sm">
                  <p className="font-bold text-foreground">{code}</p>
                  <p className="text-muted-foreground text-xs">{cityName}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {relatedFlights.length} flight{relatedFlights.length > 1 ? "s" : ""}
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      <div className="absolute bottom-3 left-3 z-[1000] glass-card px-3 py-2 text-xs space-y-1.5">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-primary map-pin-legend-pulse" />
          <span className="text-foreground font-medium">Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: "hsl(160, 60%, 50%)" }} />
          <span className="text-foreground font-medium">Destination</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-muted-foreground" />
          <span className="text-muted-foreground">Transit</span>
        </div>
      </div>
    </div>
  );
}
