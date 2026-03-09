import { useCallback, useEffect, useState } from "react";
import { useGetIdentity } from "@refinedev/core";

import { trackQnaViewed, trackQuestionCreated } from "@/analytics/analytics-service";
import {
  buildQuestionInsertPayload,
  resolveQuestionAuthorId,
} from "@/modules/qna/lib/question-submission";
import { supabaseClient } from "@/utility/supabase-client";
import type { AppIdentity } from "@/types/app";

export interface QnaAuthor {
  id: string | null;
  displayName: string;
  avatarUrl: string | null;
}

export interface QnaReplyNode {
  id: string;
  content: string;
  createdAt: string;
  author: QnaAuthor;
  parentReplyId: string | null;
  depth: number;
  children: QnaReplyNode[];
}

export interface QnaQuestionItem {
  id: string;
  content: string;
  createdAt: string;
  isPinned: boolean;
  isAnonymous: boolean;
  author: QnaAuthor;
  likeCount: number;
  replyCount: number;
}

export interface QnaPollOption {
  id: string;
  text: string;
  voteCount: number;
  sortOrder: number;
}

export interface QnaPollItem {
  id: string;
  question: string;
  totalVotes: number;
  options: QnaPollOption[];
}

function buildReplyTree(flat: Omit<QnaReplyNode, "children">[]): QnaReplyNode[] {
  const byId = new Map<string, QnaReplyNode>(
    flat.map((r) => [r.id, { ...r, children: [] }])
  );
  const roots: QnaReplyNode[] = [];

  for (const r of flat) {
    const node = byId.get(r.id)!;
    if (r.parentReplyId && byId.has(r.parentReplyId)) {
      byId.get(r.parentReplyId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

export function formatRelativeTime(timestamp: string): string {
  const diffMs = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diffMs / 60_000);
  const hrs = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);
  if (mins < 60) return `${Math.max(mins, 1)}m`;
  if (hrs < 24) return `${hrs}h`;
  return `${days}d`;
}

export function useQnaFeed() {
  const [questions, setQuestions] = useState<QnaQuestionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabaseClient
        .from("qa_questions")
        .select(
          `*, qa_likes(count), qa_replies(count),
           profiles!qa_questions_author_id_fkey(display_name, avatar_url)`
        )
        .eq("is_public", true)
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(30);

      if (error) throw error;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapped: QnaQuestionItem[] = (data ?? []).map((q: any) => ({
        id: q.id,
        content: q.content,
        createdAt: q.created_at,
        isPinned: q.is_pinned,
        isAnonymous: q.is_anonymous,
        author: {
          id: q.author_id,
          displayName:
            q.is_anonymous || !q.author_id
              ? "Anonymous"
              : (q.profiles?.display_name ?? "User"),
          avatarUrl: q.is_anonymous ? null : (q.profiles?.avatar_url ?? null),
        },
        likeCount: q.qa_likes?.[0]?.count ?? 0,
        replyCount: q.qa_replies?.[0]?.count ?? 0,
      }));

      setQuestions(mapped);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void trackQnaViewed();
    void fetchQuestions();
  }, [fetchQuestions]);

  return { questions, loading, refresh: fetchQuestions };
}

export function useQnaReplies(questionId: string | null) {
  const [replies, setReplies] = useState<QnaReplyNode[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchReplies = useCallback(async (qid: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabaseClient
        .from("qa_replies")
        .select(
          `*, profiles!qa_replies_author_id_fkey(display_name, avatar_url)`
        )
        .eq("question_id", qid)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const flat: Omit<QnaReplyNode, "children">[] = (data ?? []).map((r: any) => ({
        id: r.id,
        content: r.content,
        createdAt: r.created_at,
        parentReplyId: r.parent_reply_id,
        depth: r.depth ?? 0,
        author: {
          id: r.author_id,
          displayName: r.profiles?.display_name ?? "User",
          avatarUrl: r.profiles?.avatar_url ?? null,
        },
      }));

      setReplies(buildReplyTree(flat));
    } finally {
      setLoading(false);
    }
  }, []);

  const refresh = useCallback(
    () => { if (questionId) void fetchReplies(questionId); },
    [questionId, fetchReplies]
  );

  useEffect(() => {
    if (questionId) void fetchReplies(questionId);
    else setReplies([]);
  }, [questionId, fetchReplies]);

  return { replies, loading, refresh };
}

export function useQnaActions() {
  const { data: identity } = useGetIdentity<AppIdentity>();
  const [isSubmittingQuestion, setIsSubmittingQuestion] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [isTogglingLike, setIsTogglingLike] = useState<string | null>(null);

  const submitQuestion = useCallback(
    async (content: string, isAnonymous: boolean): Promise<string | null> => {
      setIsSubmittingQuestion(true);
      try {
        const authorId = await resolveQuestionAuthorId(identity?.id);
        const { data, error } = await supabaseClient
          .from("qa_questions")
          .insert(buildQuestionInsertPayload({ authorId, content, isAnonymous }))
          .select("id")
          .single();

        if (error) throw error;
        if (data?.id) void trackQuestionCreated(data.id);
        return data?.id ?? null;
      } finally {
        setIsSubmittingQuestion(false);
      }
    },
    [identity?.id]
  );

  const submitReply = useCallback(
    async (
      questionId: string,
      content: string,
      parentReplyId: string | null = null,
      depth = 0
    ): Promise<void> => {
      if (!identity?.id) throw new Error("Must be signed in to reply");
      setIsSubmittingReply(true);
      try {
        const { error } = await supabaseClient.from("qa_replies").insert({
          question_id: questionId,
          author_id: identity.id,
          content: content.trim(),
          parent_reply_id: parentReplyId,
          depth,
        });
        if (error) throw error;
      } finally {
        setIsSubmittingReply(false);
      }
    },
    [identity?.id]
  );

  const toggleLike = useCallback(
    async (questionId: string, currentlyLiked: boolean): Promise<boolean> => {
      if (!identity?.id) return currentlyLiked;
      setIsTogglingLike(questionId);
      try {
        if (currentlyLiked) {
          await supabaseClient
            .from("qa_likes")
            .delete()
            .eq("question_id", questionId)
            .eq("user_id", identity.id);
          return false;
        } else {
          await supabaseClient
            .from("qa_likes")
            .insert({ question_id: questionId, user_id: identity.id });
          return true;
        }
      } finally {
        setIsTogglingLike(null);
      }
    },
    [identity?.id]
  );

  return {
    submitQuestion,
    isSubmittingQuestion,
    submitReply,
    isSubmittingReply,
    toggleLike,
    isTogglingLike,
    identity,
  };
}

export function useQnaPoll() {
  const [poll, setPoll] = useState<QnaPollItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPoll() {
      setLoading(true);
      try {
        const { data: pollData, error } = await supabaseClient
          .from("qa_polls")
          .select(`*, qa_poll_options(id, text, sort_order, qa_poll_votes(count))`)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (error || !pollData) {
          setPoll(null);
          return;
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const options: QnaPollOption[] = ((pollData as any).qa_poll_options ?? [])
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .sort((a: any, b: any) => a.sort_order - b.sort_order)
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((opt: any) => ({
            id: opt.id,
            text: opt.text,
            voteCount: opt.qa_poll_votes?.[0]?.count ?? 0,
            sortOrder: opt.sort_order,
          }));

        const totalVotes = options.reduce((s, o) => s + o.voteCount, 0);

        setPoll({
          id: pollData.id,
          question: pollData.question,
          totalVotes,
          options,
        });
      } finally {
        setLoading(false);
      }
    }

    void fetchPoll();
  }, []);

  return { poll, loading };
}
