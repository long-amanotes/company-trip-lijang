import { Lock, Sparkles } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function PostComposer() {
  return (
    <Card className="cursor-not-allowed border border-white/10 bg-white/[0.03] shadow-sm">
      <CardContent className="flex items-center gap-4 p-4 opacity-85">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm font-semibold text-white">
          A
        </div>
        <div className="flex-1 text-sm font-medium text-slate-500">
          Posting is currently disabled until April 1st...
        </div>
        <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.15em] text-slate-500 sm:inline-flex">
          <Sparkles className="h-3.5 w-3.5" />
          Read Only
        </span>
        <Button variant="ghost" size="sm" disabled className="text-slate-600 hover:bg-transparent">
          <Lock className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
