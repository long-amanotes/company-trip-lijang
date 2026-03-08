import { useEffect, useState, useCallback } from "react";
import { supabaseClient } from "@/utility/supabase-client";

export interface ModeratedQuestion {
  id: string;
  content: string;
  is_anonymous: boolean;
  is_pinned: boolean;
  created_at: string;
  author_id: string | null;
  author_name: string | null;
  author_avatar: string | null;
  likes_count: number;
  replies_count: number;
}

export interface QuestionReply {
  id: string;
  content: string;
  depth: number;
  created_at: string;
  author_name: string | null;
  author_avatar: string | null;
}

export function useQuestionsModeration() {
  const [questions, setQuestions] = useState<ModeratedQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchQuestions = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data: qs } = await supabaseClient.from("qa_questions").select("*").order("created_at", { ascending: false });
      const { data: profiles } = await supabaseClient.from("profiles").select("id, display_name, avatar_url");
      const { data: likes } = await supabaseClient.from("qa_likes").select("question_id");
      const { data: replies } = await supabaseClient.from("qa_replies").select("question_id");

      const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
      const likeCounts = new Map<string, number>();
      for (const l of likes || []) { likeCounts.set(l.question_id, (likeCounts.get(l.question_id) || 0) + 1); }
      const replyCounts = new Map<string, number>();
      for (const r of replies || []) { replyCounts.set(r.question_id, (replyCounts.get(r.question_id) || 0) + 1); }

      const mapped: ModeratedQuestion[] = (qs || []).map(q => {
        const author = q.author_id ? profileMap.get(q.author_id) : null;
        return {
          id: q.id,
          content: q.content,
          is_anonymous: q.is_anonymous,
          is_pinned: q.is_pinned,
          created_at: q.created_at,
          author_id: q.author_id,
          author_name: author?.display_name || q.guest_name || null,
          author_avatar: author?.avatar_url || null,
          likes_count: likeCounts.get(q.id) || 0,
          replies_count: replyCounts.get(q.id) || 0,
        };
      });
      setQuestions(mapped);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchQuestions(); }, [fetchQuestions]);

  const togglePin = useCallback(async (id: string, isPinned: boolean) => {
    await supabaseClient.from("qa_questions").update({ is_pinned: !isPinned }).eq("id", id);
    await fetchQuestions();
  }, [fetchQuestions]);

  const deleteQuestion = useCallback(async (id: string) => {
    await supabaseClient.from("qa_likes").delete().eq("question_id", id);
    await supabaseClient.from("qa_replies").delete().eq("question_id", id);
    await supabaseClient.from("qa_questions").delete().eq("id", id);
    await fetchQuestions();
  }, [fetchQuestions]);

  const deleteReply = useCallback(async (replyId: string) => {
    await supabaseClient.from("qa_replies").delete().eq("id", replyId);
    await fetchQuestions();
  }, [fetchQuestions]);

  const fetchReplies = useCallback(async (questionId: string): Promise<QuestionReply[]> => {
    const { data: replies } = await supabaseClient.from("qa_replies").select("*").eq("question_id", questionId).order("created_at");
    const { data: profiles } = await supabaseClient.from("profiles").select("id, display_name, avatar_url");
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
    return (replies || []).map(r => ({
      id: r.id,
      content: r.content,
      depth: r.depth,
      created_at: r.created_at,
      author_name: profileMap.get(r.author_id)?.display_name || null,
      author_avatar: profileMap.get(r.author_id)?.avatar_url || null,
    }));
  }, []);

  return { questions, isLoading, togglePin, deleteQuestion, deleteReply, fetchReplies };
}
