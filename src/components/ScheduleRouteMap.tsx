import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useTheme } from "next-themes";
import { getLocationCoords } from "@/data/scheduleLocations";
import type { Tables } from "@/integrations/supabase/types";

type ScheduleRow = Tables<"schedule_items">;

const LIGHT_TILES = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
const DARK_TILES = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

function getCurvedPath(from: [number, number], to: [number, number]): [number, number][] {
  const points: [number, number][] = [];
  const midLat = (from[0] + to[0]) / 2;
  const midLng = (from[1] + to[1]) / 2;
  const dist = Math.sqrt((to[0] - from[0]) ** 2 + (to[1] - from[1]) ** 2);
  const offset = dist * 0.15;
  const dx = to[1] - from[1];
  const dy = to[0] - from[0];
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const controlLat = midLat + (dx / len) * offset;
  const controlLng = midLng - (dy / len) * offset;
  for (let t = 0; t <= 1; t += 0.02) {
    const lat = (1 - t) * (1 - t) * from[0] + 2 * (1 - t) * t * controlLat + t * t * to[0];
    const lng = (1 - t) * (1 - t) * from[1] + 2 * (1 - t) * t * controlLng + t * t * to[1];
    points.push([lat, lng]);
  }
  return points;
}

function createPin(isActive: boolean) {
  const color = isActive ? "hsl(220, 70%, 50%)" : "hsl(220, 15%, 45%)";
  const size = isActive ? 16 : 10;
  const pulseSize = isActive ? 32 : 0;
  return L.divIcon({
    className: "custom-map-pin",
    html: `<div style="position:relative;">
      ${isActive ? `<div style="position:absolute;width:${pulseSize}px;height:${pulseSize}px;top:${-(pulseSize - size) / 2}px;left:${-(pulseSize - size) / 2}px;border-radius:50%;background:${color}20;border:2px solid ${color}40;animation:pin-pulse 2s cubic-bezier(0.4,0,0.6,1) infinite;"></div>` : ""}
      <div style="width:${size}px;height:${size}px;background:${color};border-radius:50%;border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);position:relative;z-index:2;"></div>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function FitBounds({ coords }: { coords: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (coords.length > 0) {
      const bounds = L.latLngBounds(coords.map(c => L.latLng(c[0], c[1])));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 11 });
    }
  }, [coords, map]);
  return null;
}

interface Props {
  items: ScheduleRow[];
  selectedItem: ScheduleRow | null;
}

export function ScheduleRouteMap({ items, selectedItem }: Props) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const locationCoords = useMemo(() => {
    const seen = new Map<string, [number, number]>();
    items.forEach(item => {
      if (item.location) {
        const c = getLocationCoords(item.location);
        if (c) seen.set(item.location, c);
      }
    });
    return seen;
  }, [items]);

  const allCoords = useMemo(() => Array.from(locationCoords.values()), [locationCoords]);

  // Build path segments between consecutive locations
  const segments = useMemo(() => {
    const result: [number, number][][] = [];
    const locs = items.map(i => i.location ? locationCoords.get(i.location) : null).filter(Boolean) as [number, number][];
    for (let i = 0; i < locs.length - 1; i++) {
      if (locs[i][0] !== locs[i + 1][0] || locs[i][1] !== locs[i + 1][1]) {
        result.push(getCurvedPath(locs[i], locs[i + 1]));
      }
    }
    return result;
  }, [items, locationCoords]);

  if (allCoords.length === 0) return null;

  const selectedCoords = selectedItem?.location ? getLocationCoords(selectedItem.location) : null;

  return (
    <div className="relative w-full h-[200px] rounded-xl overflow-hidden border border-border shadow-sm z-0 isolate">
      <MapContainer
        center={allCoords[0]}
        zoom={10}
        className="w-full h-full"
        style={{ background: isDark ? "hsl(222, 28%, 7%)" : "hsl(220, 20%, 97%)" }}
        zoomControl={false}
        attributionControl={false}
        dragging={false}
        scrollWheelZoom={false}
        doubleClickZoom={false}
        touchZoom={false}
      >
        <TileLayer
          key={isDark ? "dark" : "light"}
          url={isDark ? DARK_TILES : LIGHT_TILES}
          attribution=""
        />
        <FitBounds coords={allCoords} />

        {segments.map((path, i) => (
          <Polyline
            key={i}
            positions={path}
            pathOptions={{
              color: isDark ? "hsl(220, 70%, 60%)" : "hsl(220, 70%, 50%)",
              weight: 2.5,
              dashArray: "6 4",
              opacity: 0.7,
            }}
          />
        ))}

        {Array.from(locationCoords.entries()).map(([name, coords]) => (
          <Marker
            key={name}
            position={coords}
            icon={createPin(selectedCoords !== null && coords[0] === selectedCoords[0] && coords[1] === selectedCoords[1])}
          />
        ))}
      </MapContainer>
    </div>
  );
}
