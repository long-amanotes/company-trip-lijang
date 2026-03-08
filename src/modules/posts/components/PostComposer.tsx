import { Lock, Sparkles } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function PostComposer() {
  return (
    <Card className="glass-card border-0">
      <CardContent className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">Share with the trip crew</p>
            <p className="text-sm text-slate-600">Phase 1 keeps posting admin-only while the feed and moderation flow settle.</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/80 px-3 py-1 text-xs font-medium text-slate-700">
            <Sparkles className="h-3.5 w-3.5" />
            Read-only
          </span>
        </div>

        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-4 py-4 text-sm text-slate-500">
          Composer stays disabled for regular travelers in this phase. Admin can publish announcements, system posts, notes, and photo updates from the Admin Posts screen.
        </div>

        <div className="flex items-center justify-end">
          <Button variant="outline" size="sm" disabled>
            <Lock className="mr-1 h-4 w-4" />
            Posting Opens Later
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
