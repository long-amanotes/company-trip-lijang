import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { usePollMutations, type QaPoll } from "@/hooks/useQnA";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useUserRole } from "@/hooks/useUserRole";
import { formatDistanceToNow } from "date-fns";

export function PollCard({ poll }: { poll: QaPoll }) {
  const { user } = useAuth();
  const { isAdmin } = useUserRole();
  const { vote, remove } = usePollMutations();

  const options = (poll.qa_poll_options || []).sort((a, b) => a.sort_order - b.sort_order);
  const totalVotes = options.reduce((sum, o) => sum + (o.qa_poll_votes?.length || 0), 0);
  const userVoted = options.some((o) => o.qa_poll_votes?.some((v) => v.user_id === user?.id));

  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-medium text-sm">{poll.question}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatDistanceToNow(new Date(poll.created_at), { addSuffix: true })} · {totalVotes} vote{totalVotes !== 1 ? "s" : ""}
          </p>
        </div>
        {isAdmin && (
          <button onClick={() => remove.mutate(poll.id)} className="text-muted-foreground hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="space-y-2">
        {options.map((opt) => {
          const count = opt.qa_poll_votes?.length || 0;
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const voted = opt.qa_poll_votes?.some((v) => v.user_id === user?.id);
          const voters = opt.qa_poll_votes?.map((v) => v.profiles?.display_name || "Someone") || [];

          return (
            <Tooltip key={opt.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => !userVoted && vote.mutate(opt.id)}
                  disabled={userVoted}
                  className={cn(
                    "w-full text-left rounded-lg border p-2.5 relative overflow-hidden transition-colors",
                    voted ? "border-primary bg-primary/10" : "border-border hover:border-primary/40",
                    userVoted && !voted && "opacity-70 cursor-not-allowed"
                  )}
                >
                  <div
                    className="absolute inset-y-0 left-0 bg-primary/10 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="text-sm">{opt.text}</span>
                    <span className="text-xs font-medium text-muted-foreground">{pct}%</span>
                  </div>
                </button>
              </TooltipTrigger>
              {voters.length > 0 && (
                <TooltipContent>
                  <div className="text-xs space-y-0.5">
                    {voters.map((n, i) => <div key={i}>{n}</div>)}
                  </div>
                </TooltipContent>
              )}
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}
