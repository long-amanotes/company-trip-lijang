import {
  Heart,
  MessageCircle,
  Pin,
  UserRound,
  BarChart3,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useGetIdentity } from "@refinedev/core";
import { toast } from "sonner";

import { UserAvatar } from "@/components/common/user-avatar";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { getProfilePath } from "@/lib/profile-paths";
import {
  useQnaFeed,
  useQnaReplies,
  useQnaActions,
  useQnaPoll,
  formatRelativeTime,
  type QnaQuestionItem,
  type QnaReplyNode,
  type QnaPollItem,
} from "@/modules/qna/hooks/useQnaFeed";
import { getAnonymousAvatarUrl } from "@/lib/avatars";
import type { AppIdentity } from "@/types/app";
import { Link } from "react-router";

// ─── Anonymous Avatar ─────────────────────────────────────────────────────────

function AnonAvatar({ size = "md", id }: { size?: "sm" | "md"; id?: string }) {
  const dim = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const [imgFailed, setImgFailed] = useState(false);
  const avatarUrl = getAnonymousAvatarUrl(id);

  if (!imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt="Anonymous"
        aria-label="Anonymous"
        className={cn("shrink-0 rounded-full object-cover ring-1 ring-white/10 shadow-inner", dim)}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-accent/80 text-muted-foreground ring-1 ring-white/10",
        dim
      )}
      aria-label="Anonymous"
    >
      <UserRound className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
    </div>
  );
}

// ─── Inline Reply Composer ────────────────────────────────────────────────────

function ReplyComposer({
  identity,
  onSubmit,
  onCancel,
  isPending,
}: {
  identity: AppIdentity | undefined;
  onSubmit: (content: string) => Promise<void>;
  onCancel: () => void;
  isPending: boolean;
}) {
  const { t } = useTranslation("qna");
  const [draft, setDraft] = useState("");

  const handleSubmit = async () => {
    if (!draft.trim()) return;
    await onSubmit(draft);
    setDraft("");
  };

  return (
    <div className="flex items-start gap-3 pt-1">
      {identity ? (
        <UserAvatar
          avatarUrl={identity.avatarUrl}
          name={identity.displayName ?? identity.email ?? "You"}
          fallbackSeed={identity.id}
          className="h-8 w-8 shrink-0 text-xs"
        />
      ) : (
<AnonAvatar size="sm" />
        )}
      <div className="min-w-0 flex-1 rounded-[1.25rem] border border-border bg-card/70 px-4 py-3">
        <Textarea
          autoFocus
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t("replyPlaceholder")}
          className="min-h-[56px] resize-none border-0 bg-transparent px-0 py-0 text-sm leading-6 text-foreground placeholder:text-muted-foreground focus-visible:ring-0"
        />
        <div className="mt-2 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="rounded-full text-muted-foreground hover:text-foreground"
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSubmit}
            disabled={isPending || !draft.trim()}
            className="rounded-full"
          >
            {isPending ? t("sending") : t("reply")}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Single Reply Node ─────────────────────────────────────────────────────────

function ReplyItem({
  reply,
  questionId,
  identity,
  submitReply,
  isSubmittingReply,
  depth = 0,
}: {
  reply: QnaReplyNode;
  questionId: string;
  identity: AppIdentity | undefined;
  submitReply: (qid: string, content: string, parentId: string | null, depth: number) => Promise<void>;
  isSubmittingReply: boolean;
  depth?: number;
}) {
  const [replyingTo, setReplyingTo] = useState(false);
  const { t } = useTranslation("qna");

  const handleReplySubmit = async (content: string) => {
    try {
      await submitReply(questionId, content, reply.id, depth + 1);
      setReplyingTo(false);
    } catch {
      toast.error("Could not send reply.");
    }
  };

  return (
    <div className="flex items-start gap-3">
      {/* Avatar column */}
      <div className="flex w-8 shrink-0 flex-col items-center">
        {reply.author.id ? (
          <Link to={getProfilePath(reply.author.id)} className="transition-transform hover:scale-[1.03]">
            <UserAvatar
              avatarUrl={reply.author.avatarUrl}
              name={reply.author.displayName}
              fallbackSeed={reply.author.id}
              className="h-8 w-8 text-xs"
            />
          </Link>
        ) : (
          <AnonAvatar size="sm" id={reply.id} />
        )}
        {(reply.children.length > 0 || replyingTo) && (
          <div className="mt-1.5 w-px flex-1 bg-accent/80" />
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1 space-y-1.5 pb-2">
        <div className="flex flex-wrap items-center gap-1.5 text-sm">
          {reply.author.id ? (
            <Link
              to={getProfilePath(reply.author.id)}
              className="font-semibold text-foreground transition-colors hover:text-foreground/85"
            >
              {reply.author.displayName}
            </Link>
          ) : (
            <span className="font-semibold text-foreground">{reply.author.displayName}</span>
          )}
          <span className="text-muted-foreground/80">·</span>
          <span className="text-muted-foreground">{formatRelativeTime(reply.createdAt)}</span>
        </div>

        <p className="whitespace-pre-wrap text-sm leading-6 text-foreground/90">
          {reply.content}
        </p>

        {identity && (
          <button
            type="button"
            onClick={() => setReplyingTo((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {t("reply")}
          </button>
        )}

        {replyingTo && (
          <ReplyComposer
            identity={identity}
            onSubmit={handleReplySubmit}
            onCancel={() => setReplyingTo(false)}
            isPending={isSubmittingReply}
          />
        )}

        {/* Nested children */}
        {reply.children.length > 0 && (
          <div className="space-y-3 border-l border-border/60 pl-4 pt-2">
            {reply.children.map((child) => (
              <ReplyItem
                key={child.id}
                reply={child}
                questionId={questionId}
                identity={identity}
                submitReply={submitReply}
                isSubmittingReply={isSubmittingReply}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Question Thread Item ─────────────────────────────────────────────────────

function QuestionThreadItem({
  question,
  identity,
  submitReply,
  isSubmittingReply,
  toggleLike,
}: {
  question: QnaQuestionItem;
  identity: AppIdentity | undefined;
  submitReply: (qid: string, content: string, parentId: string | null, depth: number) => Promise<void>;
  isSubmittingReply: boolean;
  toggleLike: (questionId: string, currentlyLiked: boolean) => Promise<boolean>;
}) {
  const { t } = useTranslation("qna");
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(question.likeCount);
  const [repliesOpen, setRepliesOpen] = useState(false);
  const [replyComposerOpen, setReplyComposerOpen] = useState(false);

  const { replies, loading: repliesLoading, refresh: refreshReplies } = useQnaReplies(
    repliesOpen ? question.id : null
  );

  const handleToggleLike = async () => {
    const next = !liked;
    setLiked(next);
    setLikeCount((c) => Math.max(0, c + (next ? 1 : -1)));
    try {
      await toggleLike(question.id, liked);
    } catch {
      setLiked(!next);
      setLikeCount((c) => Math.max(0, c + (next ? -1 : 1)));
    }
  };

  const handleToggleReplies = () => {
    setRepliesOpen((v) => !v);
  };

  const handleReplySubmit = async (content: string) => {
    try {
      await submitReply(question.id, content, null, 0);
      setReplyComposerOpen(false);
      if (!repliesOpen) setRepliesOpen(true);
      else refreshReplies();
    } catch {
      toast.error("Could not send reply.");
    }
  };

  const hasReplies = question.replyCount > 0;
  const showRepliesLabel = repliesOpen ? t("hideReplies") : t("showReplies");

  return (
    <article
      className="border-b border-border/60 px-5 py-5 last:border-b-0 md:px-6"
    >
      <div className="flex items-start gap-3">
        {/* Left: avatar column with vertical line if replies open */}
        <div className="flex w-10 shrink-0 flex-col items-center">
          {question.author.id && !question.isAnonymous ? (
            <Link
              to={getProfilePath(question.author.id)}
              className="transition-transform hover:scale-[1.03]"
            >
              <UserAvatar
                avatarUrl={question.author.avatarUrl}
                name={question.author.displayName}
                fallbackSeed={question.author.id}
                className="h-10 w-10 text-sm"
              />
            </Link>
          ) : (
            <AnonAvatar size="md" id={question.id} />
          )}
          {(repliesOpen || replyComposerOpen) && (
            <div className="mt-2 w-px flex-1 bg-accent/80" />
          )}
        </div>

        {/* Right: content */}
        <div className="min-w-0 flex-1 space-y-2.5">
          {/* Author + time + pinned */}
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {question.author.id && !question.isAnonymous ? (
              <Link
                to={getProfilePath(question.author.id)}
                className="font-semibold text-foreground transition-colors hover:text-foreground/85"
              >
                {question.author.displayName}
              </Link>
            ) : (
              <span className="font-semibold text-foreground/85">{t("anonymous")}</span>
            )}
            <span className="text-muted-foreground/80">·</span>
            <span className="text-muted-foreground">{formatRelativeTime(question.createdAt)}</span>
            {question.isPinned && (
              <>
                <span className="text-muted-foreground/80">·</span>
                <span className="inline-flex items-center gap-1 typography-metadata font-semibold uppercase tracking-wide text-primary">
                  <Pin className="h-3 w-3" />
                  {t("pinned")}
                </span>
              </>
            )}
          </div>

          {/* Question body */}
          <p className="whitespace-pre-wrap text-base leading-7 text-foreground">
            {question.content}
          </p>

          {/* Action row */}
          <div className="flex items-center gap-1 pt-0.5">
            {/* Like */}
            <button
              type="button"
              aria-label={liked ? "Unlike" : "Like"}
              onClick={identity ? handleToggleLike : undefined}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm transition-colors",
                identity
                  ? "text-muted-foreground hover:bg-accent/60 hover:text-rose-400"
                  : "cursor-default text-muted-foreground",
                liked && "text-rose-400"
              )}
            >
              <Heart className={cn("h-4 w-4", liked && "fill-current")} />
              {likeCount > 0 && (
                <span className="text-xs">{likeCount}</span>
              )}
            </button>

            {/* Reply */}
            {identity && (
              <button
                type="button"
                aria-label="Reply"
                onClick={() => setReplyComposerOpen((v) => !v)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground",
                  replyComposerOpen && "text-foreground"
                )}
              >
                <MessageCircle className="h-4 w-4" />
              </button>
            )}

            {/* Show/hide replies */}
            {hasReplies && (
              <button
                type="button"
                onClick={handleToggleReplies}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
              >
                {repliesOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
                {question.replyCount} {t("replies")}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reply composer (inline, below content, same indentation) */}
      {replyComposerOpen && (
        <div className="ml-[52px] mt-3">
          <ReplyComposer
            identity={identity}
            onSubmit={handleReplySubmit}
            onCancel={() => setReplyComposerOpen(false)}
            isPending={isSubmittingReply}
          />
        </div>
      )}

      {/* Threaded replies */}
      {repliesOpen && (
        <div className="ml-[52px] mt-3 space-y-3">
          {repliesLoading ? (
            <div className="space-y-3">
              {[0, 1].map((i) => (
                <div key={i} className="flex gap-3">
                  <div className="h-8 w-8 shrink-0 rounded-full bg-accent/70" />
                  <div className="min-w-0 flex-1 space-y-2 pt-1">
                    <div className="h-3 w-24 rounded-full bg-accent/70" />
                    <div className="h-3 w-full rounded-full bg-card/80" />
                  </div>
                </div>
              ))}
            </div>
          ) : replies.length > 0 ? (
            <div className="space-y-4 border-l border-border/60 pl-4">
              {replies.map((reply) => (
                <ReplyItem
                  key={reply.id}
                  reply={reply}
                  questionId={question.id}
                  identity={identity}
                  submitReply={submitReply}
                  isSubmittingReply={isSubmittingReply}
                />
              ))}
            </div>
          ) : null}
        </div>
      )}
    </article>
  );
}

// ─── Composer (top of feed) ───────────────────────────────────────────────────

function QnaComposer({
  identity,
  onSubmit,
  isPending,
}: {
  identity: AppIdentity | undefined;
  onSubmit: (content: string, isAnonymous: boolean) => Promise<void>;
  isPending: boolean;
}) {
  const { t } = useTranslation("qna");
  const [question, setQuestion] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const handleSubmit = async () => {
    if (!question.trim()) return;
    await onSubmit(question, isAnonymous);
    setQuestion("");
    setIsAnonymous(false);
  };

  return (
    <div className="border-b border-border/60 px-5 pb-5 pt-4 md:px-6">
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="w-10 shrink-0">
          {identity ? (
            <UserAvatar
              avatarUrl={identity.avatarUrl}
              name={identity.displayName ?? identity.email ?? "You"}
              fallbackSeed={identity.id}
              className="h-10 w-10 text-sm"
            />
          ) : (
            <AnonAvatar size="md" />
          )}
        </div>

        {/* Input area */}
        <div className="min-w-0 flex-1">
          <Textarea
            rows={2}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={t("askPlaceholder")}
            className="min-h-[64px] resize-none border-0 bg-transparent px-0 py-0 text-base leading-7 text-foreground placeholder:text-muted-foreground focus-visible:ring-0"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                void handleSubmit();
              }
            }}
          />

          {question.trim() && (
            <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3">
              <label className="flex cursor-pointer items-center gap-2 group">
                <input
                  type="checkbox"
                  className="rounded border-border bg-transparent text-primary focus:ring-primary"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                <span className="text-xs text-muted-foreground transition-colors group-hover:text-foreground/90">
                  {t("postAnonymously")}
                </span>
              </label>

              <Button
                type="button"
                size="sm"
                onClick={handleSubmit}
                disabled={isPending || !question.trim()}
                className="rounded-full"
              >
                {isPending ? t("sending") : t("send")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Empty State ───────────────────────────────────────────────────────────────

function QnaEmptyState() {
  const { t } = useTranslation("qna");
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <MessageCircle className="h-10 w-10 text-foreground/20" strokeWidth={1.25} />
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground/85">{t("noQuestions")}</p>
        <p className="text-xs text-muted-foreground">{t("noQuestionsSub")}</p>
      </div>
    </div>
  );
}

// ─── Feed skeleton ─────────────────────────────────────────────────────────────

function QnaFeedSkeleton() {
  return (
    <div className="divide-y divide-white/8">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-start gap-3 px-5 py-5 md:px-6">
          <div className="h-10 w-10 shrink-0 rounded-full bg-accent/70" />
          <div className="min-w-0 flex-1 space-y-2.5 pt-1">
            <div className="flex items-center gap-2">
              <div className="h-3.5 w-20 rounded-full bg-accent/70" />
              <div className="h-3 w-6 rounded-full bg-card/80" />
            </div>
            <div className="space-y-1.5">
              <div className="h-4 w-full rounded-full bg-accent/60" />
              <div className="h-4 w-4/5 rounded-full bg-card/80" />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-3 w-8 rounded-full bg-card/80" />
              <div className="h-3 w-8 rounded-full bg-card/80" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Live Poll Sidebar ─────────────────────────────────────────────────────────

function LivePollPanel({ poll }: { poll: QnaPollItem }) {
  const { t } = useTranslation("qna");
  const total = poll.totalVotes || 1;

  return (
    <div className="rounded-[1.5rem] border border-border bg-card/70 p-5">
      <div className="mb-4 flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">{t("livePoll")}</h3>
      </div>
      <p className="mb-4 text-sm font-medium text-foreground/90">{poll.question}</p>
      <div className="space-y-2.5">
        {poll.options.map((opt) => {
          const pct = Math.round((opt.voteCount / total) * 100);
          return (
            <div key={opt.id} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-foreground/85">{opt.text}</span>
                <span className="text-muted-foreground">{pct}%</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-accent/70">
                <div
                  className="h-full rounded-full bg-primary/60 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-4 typography-metadata text-muted-foreground/80">
        {poll.totalVotes} {t("votes")}
      </p>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export function QnaPage() {
  const { data: identity } = useGetIdentity<AppIdentity>();
  const { questions, loading, refresh } = useQnaFeed();
  const { submitQuestion, isSubmittingQuestion, submitReply, isSubmittingReply, toggleLike } =
    useQnaActions();
  const { poll } = useQnaPoll();

  const handleQuestionSubmit = useCallback(
    async (content: string, isAnonymous: boolean) => {
      try {
        await submitQuestion(content, isAnonymous);
        await refresh();
      } catch {
        toast.error("Could not post question.");
      }
    },
    [submitQuestion, refresh]
  );

  return (
    <PageContainer className="max-w-5xl">
      <div className="flex gap-8">
        {/* ── Main feed column ── */}
        <div className="min-w-0 flex-1">
          {/* Feed container — Threads-like bordered box */}
          <div className="overflow-hidden rounded-[1.75rem] border border-border bg-card/75 backdrop-blur-sm">
            {/* Composer */}
            <QnaComposer
              identity={identity}
              onSubmit={handleQuestionSubmit}
              isPending={isSubmittingQuestion}
            />

            {/* Question list */}
            {loading ? (
              <QnaFeedSkeleton />
            ) : questions.length === 0 ? (
              <QnaEmptyState />
            ) : (
              <div>
                {questions.map((question) => (
                  <QuestionThreadItem
                    key={question.id}
                    question={question}
                    identity={identity}
                    submitReply={submitReply}
                    isSubmittingReply={isSubmittingReply}
                    toggleLike={toggleLike}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Poll sidebar (desktop only) ── */}
        {poll && (
          <div className="hidden w-72 shrink-0 lg:block">
            <div className="sticky top-28">
              <LivePollPanel poll={poll} />
            </div>
          </div>
        )}
      </div>

      {/* Poll below feed on mobile */}
      {poll && (
        <div className="mt-6 lg:hidden">
          <LivePollPanel poll={poll} />
        </div>
      )}
    </PageContainer>
  );
}
