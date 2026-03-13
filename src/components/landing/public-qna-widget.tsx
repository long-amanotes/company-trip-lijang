import { MessageSquare, ThumbsUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { loadAnalyticsService } from "@/analytics/load-analytics-service";
import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getAnonymousAvatarUrl } from "@/lib/avatars";
import {
  buildQuestionInsertPayload,
  resolveQuestionAuthorId,
} from "@/modules/qna/lib/question-submission";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type QAQuestion = Database["public"]["Tables"]["qa_questions"]["Row"];
type QAQuestionWithCounts = QAQuestion & {
  qa_likes?: Array<{ count: number | null }>;
  qa_replies?: Array<{ count: number | null }>;
  profiles?: { display_name: string | null; avatar_url: string | null } | null;
};

type QAReplyLookupRow = {
  content: string;
  author_id: string;
  profiles?: {
    display_name: string | null;
  } | null;
};

interface QAWithCounts extends QAQuestion {
  like_count: number;
  reply_count: number;
  author_avatar_url: string | null;
  latest_reply?: {
    content: string;
    author_name: string | null;
    is_admin: boolean;
  };
}

export function PublicQnAWidget() {
  const { t } = useTranslation("qna");
  const [question, setQuestion] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [qaData, setQaData] = useState<QAWithCounts[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    void loadAnalyticsService().then((analyticsService) => {
      void analyticsService.trackQnaViewed();
    });
    fetchQAData();
  }, []);

  async function fetchQAData() {
    try {
      const { data: questions, error: questionsError } = await supabaseClient
        .from("qa_questions")
        .select(
          `
          *,
          qa_likes(count),
          qa_replies(count),
          profiles!qa_questions_author_id_fkey(display_name, avatar_url)
        `
        )
        .eq("is_public", true)
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(6);

      if (questionsError) throw questionsError;

      if (!questions) {
        setQaData([]);
        return;
      }

      const enrichedQuestions: QAWithCounts[] = await Promise.all(
        (questions as QAQuestionWithCounts[]).map(async (q) => {
          let latestReply = undefined;

          const { data: replies } = await supabaseClient
            .from("qa_replies")
            .select(
              `
              content,
              author_id,
              profiles!qa_replies_author_id_fkey(display_name)
            `
            )
            .eq("question_id", q.id)
            .order("created_at", { ascending: false })
            .limit(1);

          if (replies && replies.length > 0) {
            const reply = replies[0] as QAReplyLookupRow;
            latestReply = {
              content: reply.content,
              author_name: reply.profiles?.display_name || null,
              is_admin: false
            };
          }

          const isAnonymous = q.is_anonymous || !q.author_id;
          const authorAvatarUrl = isAnonymous
            ? getAnonymousAvatarUrl(q.id)
            : (q.profiles?.avatar_url ?? null);

          return {
            ...q,
            like_count: q.qa_likes?.[0]?.count || 0,
            reply_count: q.qa_replies?.[0]?.count || 0,
            author_avatar_url: authorAvatarUrl,
            latest_reply: latestReply
          };
        })
      );

      setQaData(enrichedQuestions);
    } catch (error) {
      console.error("Error fetching Q&A:", error);
    }
  }

  async function handleSubmit() {
    if (!question.trim()) return;

    setIsSubmitting(true);

    try {
      const authorId = await resolveQuestionAuthorId();
      const { data, error } = await supabaseClient
        .from("qa_questions")
        .insert(buildQuestionInsertPayload({ authorId, content: question, isAnonymous }))
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      setQuestion("");
      setIsAnonymous(false);
      await fetchQAData();

      if (data?.id) {
        void loadAnalyticsService().then((analyticsService) => {
          void analyticsService.trackQuestionCreated(data.id);
        });
      }
    } catch (error) {
      console.error("Error creating question:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  function formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  }

  return (
    <div className="glass-dark-panel flex h-auto flex-col gap-5 rounded-xl p-5 lg:h-[720px]">
      <div className="flex items-center gap-2 px-1">
        <MessageSquare className="text-primary" size={20} />
        <h3 className="typography-card-title font-ui text-white">{t("publicQa")}</h3>
      </div>

      <div className="custom-scrollbar flex max-h-[450px] flex-grow flex-col gap-5 overflow-y-auto pr-1 lg:max-h-none">
        {qaData.map((qa) => (
          <div
            key={qa.id}
            className="rounded-lg border border-white/10 bg-white/5 p-4 transition-all hover:border-white/20"
          >
            <div className="flex items-start gap-3">
              <UserAvatar
                avatarUrl={qa.author_avatar_url}
                name={qa.is_anonymous || !qa.author_id ? "Anonymous" : "User"}
                fallbackSeed={qa.author_id ?? qa.id}
                className="h-8 w-8 shrink-0 text-xs"
              />
              <div className="min-w-0 flex-1">
                <h4 className="mb-1 line-clamp-2 text-base font-bold leading-snug text-white">
                  {qa.content}
                </h4>
                <p className="typography-metadata mb-3 text-slate-400">
                  {t("askedBy")}{" "}
                  <span className="text-slate-200">
                    {qa.is_anonymous || !qa.author_id ? t("anonymous") : t("user")}
                  </span>{" "}
                  • {formatTimestamp(qa.created_at)}
                </p>
              </div>
            </div>

            {qa.latest_reply && (
              <div className="mb-3 ml-2 border-l-2 border-primary/30 pl-3">
                <p className="line-clamp-3 text-sm leading-relaxed text-slate-200 italic">
                  "{qa.latest_reply.content}"
                </p>
                {qa.latest_reply.is_admin && (
                  <span className="typography-label mt-1 block text-primary/80">
                    — {t("adminLabel")}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 border-t border-white/5 pt-2">
              <div className="typography-label flex items-center gap-1 text-slate-400">
                <ThumbsUp className="text-primary/70" size={14} /> {qa.like_count}
              </div>
              <div className="typography-label flex items-center gap-1 text-slate-400">
                <MessageSquare className="text-primary/70" size={14} /> {qa.reply_count} {t("replies")}
              </div>
            </div>
          </div>
        ))}

        {qaData.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <MessageSquare
              className="text-slate-500"
              size={48}
              strokeWidth={1.25}
              aria-hidden
            />
            <p className="max-w-[200px] text-sm text-slate-300">
              {t("noQuestions")}. {t("noQuestionsSub")}
            </p>
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-col gap-3 border-t border-white/10 pt-4">
        <div className="flex items-start gap-3">
          <UserAvatar
            avatarUrl={getAnonymousAvatarUrl("composer")}
            name="Anonymous"
            className="h-9 w-9 shrink-0 text-xs"
          />
          <Textarea
            rows={3}
            className="min-w-0 flex-1 bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
            placeholder={t("askPlaceholder")}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="checkbox"
              className="rounded border-white/20 bg-transparent text-primary focus:ring-primary"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
            />
            <span className="text-xs text-slate-300 transition-colors group-hover:text-slate-100">
              {t("postAnonymously")}
            </span>
          </label>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !question.trim()}
            className="bg-primary text-slate-950 text-xs font-bold py-2 px-5 rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-white/10"
          >
            {isSubmitting ? t("sending") : t("send")}
          </Button>
        </div>
      </div>
    </div>
  );
}
