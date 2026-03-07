import { ImageIcon, MapPinned } from "lucide-react";

import { PageContainer } from "@/components/layout/page-container";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const timeline = [
  { block: "Morning", title: "Airport assembly & departure", location: "SGN" },
  { block: "Afternoon", title: "Lijiang arrival & hotel check-in", location: "LJG" },
  { block: "Evening", title: "Welcome dinner", location: "Old Town" }
];

export function SchedulePage() {
  return (
    <PageContainer>
      <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle className="text-3xl">Trip Schedule</CardTitle>
            <CardDescription>Vertical timeline theo Morning / Afternoon / Evening.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {timeline.map((item, index) => (
              <div key={item.block} className="relative rounded-xl border border-white/50 bg-white/70 p-4 pl-6">
                <span className="absolute left-2 top-6 h-2 w-2 rounded-full bg-cyan-500" />
                {index < timeline.length - 1 && <span className="absolute left-[11px] top-8 h-16 w-px bg-cyan-200" />}
                <Badge variant="secondary">{item.block}</Badge>
                <p className="mt-2 text-lg font-semibold">{item.title}</p>
                <p className="text-sm text-slate-600">{item.location}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><MapPinned className="h-5 w-5" /> Mini Map</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-700">
              Daily movement route sẽ map theo `schedule_items` + `schedule_item_images`.
            </CardContent>
          </Card>

          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl"><ImageIcon className="h-5 w-5" /> Photo Gallery</CardTitle>
              <CardDescription>Lightbox + swipe navigation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-slate-700">
              <p>Primary source: bucket `schedule-images`.</p>
              <p>Fallback source: edge function `location-images` (Unsplash).</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
