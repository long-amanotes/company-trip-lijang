import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { PageContainer } from "@/components/layout/page-container";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Airport = {
  code: string;
  name: string;
  position: [number, number];
};

const airports: Airport[] = [
  { code: "SGN", name: "Tan Son Nhat", position: [10.8188, 106.6519] },
  { code: "HPH", name: "Cat Bi", position: [20.819, 106.724] },
  { code: "LJG", name: "Lijiang Sanyi", position: [26.68, 100.246] }
];

export function FlightsPage() {
  const [selectedFlight, setSelectedFlight] = useState("VN1889");

  const routeCoordinates = useMemo(
    () => [
      [10.8188, 106.6519],
      [18.3, 103.5],
      [26.68, 100.246]
    ] as [number, number][],
    []
  );

  return (
    <PageContainer>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle className="text-3xl">Flight Map</CardTitle>
            <CardDescription>Leaflet + react-leaflet v4.2.1 với marker và đường bay cong.</CardDescription>
          </CardHeader>
          <CardContent>
            <MapContainer center={[18.3, 103.5]} zoom={4} scrollWheelZoom={false}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {airports.map((airport) => (
                <CircleMarker
                  key={airport.code}
                  center={airport.position}
                  radius={10}
                  pathOptions={{ color: "#0891b2", fillColor: "#22d3ee", fillOpacity: 0.8 }}
                >
                  <Popup>
                    <p className="font-semibold">{airport.code}</p>
                    <p className="text-xs">{airport.name}</p>
                  </Popup>
                </CircleMarker>
              ))}
              <Polyline positions={routeCoordinates} pathOptions={{ color: "#0ea5e9", weight: 4, dashArray: "12 8" }} />
            </MapContainer>
          </CardContent>
        </Card>

        <motion.aside initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="glass-card border-0 h-full">
            <CardHeader>
              <CardTitle>Flight Detail Panel</CardTitle>
              <CardDescription>Sliding panel cho thông tin chuyến đi.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-slate-700">
              <button onClick={() => setSelectedFlight("VN1889")} className="w-full rounded-lg border bg-white/70 p-2 text-left">
                VN1889 • Departure
              </button>
              <button onClick={() => setSelectedFlight("VN1890")} className="w-full rounded-lg border bg-white/70 p-2 text-left">
                VN1890 • Return
              </button>
              <div className="rounded-xl border bg-white/80 p-3">
                <p className="font-semibold">{selectedFlight}</p>
                <p>Airline: Vietnam Airlines</p>
                <p>Departure: 07:35 ICT</p>
                <p>Arrival: 12:10 CST</p>
                <p>Notes: Group check-in desk opens 05:30.</p>
              </div>
            </CardContent>
          </Card>
        </motion.aside>
      </div>
    </PageContainer>
  );
}
