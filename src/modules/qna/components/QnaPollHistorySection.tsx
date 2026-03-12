import { History } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { cn } from "@/lib/utils";
import type { QnaPollItem } from "@/modules/qna/types/qna.types";

const DEFAULT_VISIBLE_POLLS = 2;

function formatPollDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export function QnaPollHistorySection({ polls }: { polls: QnaPollItem[] }) {
  const { t, i18n } = useTranslation("qna");
  const [expanded, setExpanded] = useState(false);

  if (polls.length === 0) {
    return null;
  }

  const hiddenCount = Math.max(0, polls.length - DEFAULT_VISIBLE_POLLS);
  const visiblePolls = expanded ? polls : polls.slice(0, DEFAULT_VISIBLE_POLLS);

  return (
    <section className="border-b border-border/60 px-4 py-4 md:px-5">
      <div className="rounded-[1.35rem] border border-border/60 bg-card/50 p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <History className="h-4 w-4 text-primary" />
          {t("pollHistory")}
        </div>

        <div className="space-y-3">
          {visiblePolls.map((poll) => {
            const totalVotes = poll.totalVotes || 1;
            const selectedOption = poll.options.find((option) => option.viewerHasVoted);

            return (
              <article key={poll.id} className="rounded-[1.1rem] border border-border/60 bg-background/50 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium leading-6 text-foreground">{poll.question}</p>
                  <span className="text-xs text-muted-foreground">
                    {formatPollDate(poll.createdAt, i18n.language)}
                  </span>
                </div>

                <div className="mt-3 space-y-2.5">
                  {poll.options.map((option) => {
                    const percentage = Math.round((option.voteCount / totalVotes) * 100);

                    return (
                      <div key={option.id} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className={cn("text-foreground/90", option.viewerHasVoted && "font-semibold text-foreground")}>
                            {option.text}
                          </span>
                          <span className="text-muted-foreground">{percentage}%</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/80">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-300",
                              option.viewerHasVoted ? "bg-primary/70" : "bg-foreground/60"
                            )}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    {poll.totalVotes} {t("votes")}
                  </span>
                  <span>
                    {selectedOption
                      ? t("yourVote", { option: selectedOption.text })
                      : t("noVoteOnThisPoll")}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {hiddenCount > 0 ? (
          <button
            type="button"
            className="mt-4 inline-flex rounded-full border border-border/70 px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? t("showLessPolls") : t("seeMorePolls", { count: hiddenCount })}
          </button>
        ) : null}
      </div>
    </section>
  );
}
