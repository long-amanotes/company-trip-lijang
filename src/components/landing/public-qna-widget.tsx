import { MessageSquare, ThumbsUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { trackQnaViewed, trackQuestionCreated } from "@/analytics/analytics-service";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabaseClient } from "@/utility/supabase-client";
import type { Database } from "@/types/database";

type QAQuestion = Database["public"]["Tables"]["qa_questions"]["Row"];
type QAQuestionWithCounts = QAQuestion & {
  qa_likes?: Array<{ count: number | null }>;
  qa_replies?: Array<{ count: number | null }>;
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
    void trackQnaViewed();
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
          qa_replies(count)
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

          return {
            ...q,
            like_count: q.qa_likes?.[0]?.count || 0,
            reply_count: q.qa_replies?.[0]?.count || 0,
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
      const { data, error } = await supabaseClient
        .from("qa_questions")
        .insert({
          content: question.trim(),
          guest_name: isAnonymous ? "Anonymous" : null,
          is_anonymous: isAnonymous,
          is_pinned: false,
          is_public: true,
        })
        .select("id")
        .single();

      if (error) {
        throw error;
      }

      setQuestion("");
      setIsAnonymous(false);
      await fetchQAData();

      if (data?.id) {
        void trackQuestionCreated(data.id);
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
    <div className="glass-dark-panel p-5 rounded-xl flex flex-col gap-5 h-auto lg:h-[720px]">
      <div className="flex items-center gap-2 px-1">
        <MessageSquare className="text-primary" size={20} />
        <h3 className="font-ui font-semibold text-lg text-white">{t("publicQa")}</h3>
      </div>

      <div className="flex flex-col gap-5 overflow-y-auto pr-1 custom-scrollbar flex-grow max-h-[450px] lg:max-h-none">
        {qaData.map((qa) => (
          <div
            key={qa.id}
            className="p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/20 transition-all"
          >
            <h4 className="text-[15px] font-bold leading-snug mb-1 text-white line-clamp-2">
              {qa.content}
            </h4>
            <p className="text-[11px] text-slate-400 mb-3">
              {t("askedBy")}{" "}
              <span className="text-slate-300">
                {qa.is_anonymous || !qa.author_id ? t("anonymous") : t("user")}
              </span>{" "}
              • {formatTimestamp(qa.created_at)}
            </p>

            {qa.latest_reply && (
              <div className="ml-2 pl-3 border-l-2 border-primary/30 mb-3">
                <p className="text-xs text-slate-300 leading-relaxed italic line-clamp-3">
                  "{qa.latest_reply.content}"
                </p>
                {qa.latest_reply.is_admin && (
                  <span className="text-[10px] text-primary/70 font-semibold mt-1 block">
                    — {t("adminLabel")}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 pt-2 border-t border-white/5">
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <ThumbsUp className="text-primary/70" size={14} /> {qa.like_count}
              </div>
              <div className="flex items-center gap-1 text-[10px] text-slate-400">
                <MessageSquare className="text-primary/70" size={14} /> {qa.reply_count} {t("replies")}
              </div>
            </div>
          </div>
        ))}

        {qaData.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <MessageSquare
              className="text-white/30"
              size={48}
              strokeWidth={1.25}
              aria-hidden
            />
            <p className="text-sm text-slate-400 max-w-[200px]">
              {t("noQuestions")}. {t("noQuestionsSub")}
            </p>
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-col gap-3 pt-4 border-t border-white/10">
        <Textarea
          rows={3}
          className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary/50"
          placeholder={t("askPlaceholder")}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="checkbox"
              className="rounded border-white/20 bg-transparent text-primary focus:ring-primary"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
            />
            <span className="text-xs text-slate-400 group-hover:text-slate-200 transition-colors">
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
