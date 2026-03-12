import { BarChart3 } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { QnaPollItem } from "@/modules/qna/types/qna.types";
import { cn } from "@/lib/utils";

export function QnaPollCard({
  poll,
  isPending = false,
  onVote,
}: {
  poll: QnaPollItem;
  isPending?: boolean;
  onVote?: (optionId: string) => void;
}) {
  const { t } = useTranslation("qna");
  const totalVotes = poll.totalVotes || 1;

  return (
    <section className="border-b border-border/60 px-4 py-4 md:px-5">
      <div className="rounded-[1.35rem] border border-border/60 bg-muted/30 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
          <BarChart3 className="h-4 w-4 text-primary" />
          {t("livePoll")}
        </div>

        <p className="text-sm font-medium leading-6 text-foreground">{poll.question}</p>

        <div className="mt-4 space-y-3">
          {poll.options.map((option) => {
            const percentage = Math.round((option.voteCount / totalVotes) * 100);

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onVote?.(option.id)}
                disabled={!onVote || isPending || option.viewerHasVoted}
                aria-pressed={option.viewerHasVoted}
                className={cn(
                  "relative block w-full overflow-hidden rounded-[1.15rem] border text-left transition-colors",
                  option.viewerHasVoted
                    ? "border-primary/30 bg-primary/8"
                    : "border-border/60 bg-background/55 hover:bg-accent/70",
                  (!onVote || isPending) && "cursor-default",
                  option.viewerHasVoted && "cursor-default"
                )}
              >
                <div
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-[1.05rem] transition-[width] duration-300",
                    option.viewerHasVoted ? "bg-primary/14" : "bg-foreground/6"
                  )}
                  style={{ width: `${percentage}%` }}
                />
                <div className="relative flex items-center justify-between gap-3 px-3 py-3 text-sm">
                  <span className={cn("font-medium", option.viewerHasVoted ? "text-foreground" : "text-foreground/90")}>
                    {option.text}
                  </span>
                  <span className={cn(option.viewerHasVoted ? "text-foreground" : "text-muted-foreground")}>
                    {percentage}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          {poll.totalVotes} {t("votes")} · {poll.viewerVoteOptionId ? t("changeVoteHint") : t("tapToVote")}
        </p>
      </div>
    </section>
  );
}
