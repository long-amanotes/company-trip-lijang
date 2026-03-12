import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getProfilePath } from "@/lib/profile-paths";
import { cn } from "@/lib/utils";
import { QnaAnonymousAvatar } from "@/modules/qna/components/QnaAnonymousAvatar";
import type { AppIdentity } from "@/types/app";

export function QnaComposer({
  identity,
  isPending,
  onSubmit,
}: {
  identity: AppIdentity | undefined;
  isPending: boolean;
  onSubmit: (content: string, isAnonymous: boolean) => Promise<void>;
}) {
  const { t } = useTranslation("qna");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [question, setQuestion] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(false);

  useEffect(() => {
    if (!isExpanded) {
      return;
    }

    textareaRef.current?.focus();
  }, [isExpanded]);

  const handleSubmit = async () => {
    if (!question.trim()) {
      return;
    }

    await onSubmit(question, isAnonymous);
    setQuestion("");
    setIsAnonymous(false);
    setIsExpanded(false);
  };

  const handleResetComposer = () => {
    setQuestion("");
    setIsAnonymous(false);
    setIsExpanded(false);
  };

  const displayName = identity?.displayName ?? identity?.email ?? t("title");

  return (
    <section className="border-b border-border/60 px-4 py-3 md:px-5">
      <div className="flex items-start gap-3">
        {isAnonymous ? (
          <QnaAnonymousAvatar size="md" />
        ) : identity ? (
          <Link
            to={getProfilePath(identity.id, identity.id)}
            className={cn("shrink-0 transition-transform hover:scale-[1.02]", isExpanded && "pt-0.5")}
          >
            <UserAvatar
              avatarUrl={identity.avatarUrl}
              name={displayName}
              fallbackSeed={identity.id}
              className="h-10 w-10 text-sm"
            />
          </Link>
        ) : (
          <QnaAnonymousAvatar size="md" />
        )}

        <div className="min-w-0 flex-1">
          {!isExpanded ? (
            <div className="flex items-center gap-3 py-1">
              <button
                type="button"
                onClick={() => setIsExpanded(true)}
                className="min-w-0 flex-1 text-left text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("askPlaceholder")}
              </button>
              <span className="inline-flex h-8 min-w-[72px] items-center justify-center rounded-full bg-foreground/8 px-4 text-sm font-semibold text-muted-foreground">
                {t("send")}
              </span>
            </div>
          ) : (
            <div className="space-y-4 pb-1">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  {isAnonymous ? t("anonymous") : displayName}
                </p>
              </div>

              <Textarea
                ref={textareaRef}
                rows={3}
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder={t("askPlaceholder")}
                className="min-h-[86px] resize-none rounded-none border-0 bg-transparent px-0 py-0 text-[15px] leading-7 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
                onKeyDown={(event) => {
                  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                    void handleSubmit();
                  }
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                  <input
                    type="checkbox"
                    className="rounded border-border bg-transparent text-primary focus:ring-primary"
                    checked={isAnonymous}
                    onChange={(event) => setIsAnonymous(event.target.checked)}
                  />
                  <span>{t("postAnonymously")}</span>
                </label>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleResetComposer}
                    disabled={isPending}
                    className="h-9 rounded-full px-4"
                  >
                    {t("cancel")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSubmit}
                    disabled={isPending || !question.trim()}
                    className="h-9 min-w-[78px] rounded-full bg-foreground px-5 text-background shadow-none hover:bg-foreground/90 disabled:bg-foreground/10 disabled:text-muted-foreground"
                  >
                    {isPending ? t("sending") : t("send")}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
