import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/modules/auth/hooks/use-auth";
import { useEffect } from "react";

// ── Types ──
export interface QaQuestion {
  id: string;
  content: string;
  author_id: string;
  is_anonymous: boolean;
  is_pinned: boolean;
  created_at: string;
  profiles?: { display_name: string | null; avatar_url: string | null; email: string | null } | null;
  qa_likes?: { user_id: string; profiles?: { display_name: string | null } | null }[];
  qa_replies?: { id: string }[];
}

export interface QaReply {
  id: string;
  content: string;
  author_id: string;
  question_id: string;
  parent_reply_id: string | null;
  created_at: string;
  profiles?: { display_name: string | null; avatar_url: string | null; email: string | null } | null;
}

export interface QaPoll {
  id: string;
  question: string;
  created_by: string;
  created_at: string;
  qa_poll_options?: QaPollOption[];
}

export interface QaPollOption {
  id: string;
  poll_id: string;
  text: string;
  sort_order: number;
  qa_poll_votes?: { user_id: string; profiles?: { display_name: string | null } | null }[];
}

// ── Hooks ──

export function useQuestions() {
  return useQuery({
    queryKey: ["qa_questions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("qa_questions")
        .select(`
          *,
          profiles:author_id(display_name, avatar_url, email),
          qa_likes(user_id, profiles:user_id(display_name)),
          qa_replies(id)
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as QaQuestion[];
    },
  });
}

export function useReplies(questionId: string | null) {
  return useQuery({
    queryKey: ["qa_replies", questionId],
    enabled: !!questionId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("qa_replies")
        .select(`*, profiles:author_id(display_name, avatar_url, email)`)
        .eq("question_id", questionId!)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data as unknown as QaReply[];
    },
  });
}

export function usePolls() {
  return useQuery({
    queryKey: ["qa_polls"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("qa_polls")
        .select(`
          *,
          qa_poll_options(*, qa_poll_votes(user_id, profiles:user_id(display_name)))
        `)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as unknown as QaPoll[];
    },
  });
}

export function useIsAdmin(userId?: string) {
  return useQuery({
    queryKey: ["is_admin", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: userId!, _role: "admin" });
      return !!data;
    },
  });
}

export function useUserIsAdmin(authorId: string) {
  return useQuery({
    queryKey: ["is_admin", authorId],
    queryFn: async () => {
      const { data } = await supabase.rpc("has_role", { _user_id: authorId, _role: "admin" });
      return !!data;
    },
  });
}

// ── Mutations ──

export function useQuestionMutations() {
  const qc = useQueryClient();
  const { user } = useAuth();

  const create = useMutation({
    mutationFn: async ({ content, is_anonymous }: { content: string; is_anonymous: boolean }) => {
      const { error } = await supabase.from("qa_questions").insert({ content, author_id: user!.id, is_anonymous });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["qa_questions"] }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("qa_questions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["qa_questions"] }),
  });

  const togglePin = useMutation({
    mutationFn: async ({ id, is_pinned }: { id: string; is_pinned: boolean }) => {
      const { error } = await supabase.from("qa_questions").update({ is_pinned }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["qa_questions"] }),
  });

  return { create, remove, togglePin };
}

export function useReplyMutations() {
  const qc = useQueryClient();
  const { user } = useAuth();

  const create = useMutation({
    mutationFn: async ({ content, question_id, parent_reply_id }: { content: string; question_id: string; parent_reply_id?: string }) => {
      const { error } = await supabase.from("qa_replies").insert({
        content,
        author_id: user!.id,
        question_id,
        parent_reply_id: parent_reply_id || null,
      });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["qa_replies", vars.question_id] });
      qc.invalidateQueries({ queryKey: ["qa_questions"] });
    },
  });

  const remove = useMutation({
    mutationFn: async ({ id, question_id }: { id: string; question_id: string }) => {
      const { error } = await supabase.from("qa_replies").delete().eq("id", id);
      if (error) throw error;
      return question_id;
    },
    onSuccess: (question_id) => {
      qc.invalidateQueries({ queryKey: ["qa_replies", question_id] });
      qc.invalidateQueries({ queryKey: ["qa_questions"] });
    },
  });

  return { create, remove };
}

export function useLikeMutations() {
  const qc = useQueryClient();
  const { user } = useAuth();

  const toggle = useMutation({
    mutationFn: async ({ questionId, isLiked }: { questionId: string; isLiked: boolean }) => {
      if (isLiked) {
        const { error } = await supabase.from("qa_likes").delete().eq("question_id", questionId).eq("user_id", user!.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("qa_likes").insert({ question_id: questionId, user_id: user!.id });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["qa_questions"] }),
  });

  return { toggle };
}

export function usePollMutations() {
  const qc = useQueryClient();
  const { user } = useAuth();

  const create = useMutation({
    mutationFn: async ({ question, options }: { question: string; options: string[] }) => {
      const { data: poll, error } = await supabase.from("qa_polls").insert({ question, created_by: user!.id }).select().single();
      if (error) throw error;
      const optRows = options.map((text, i) => ({ poll_id: poll.id, text, sort_order: i }));
      const { error: optErr } = await supabase.from("qa_poll_options").insert(optRows);
      if (optErr) throw optErr;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["qa_polls"] }),
  });

  const vote = useMutation({
    mutationFn: async (optionId: string) => {
      const { error } = await supabase.from("qa_poll_votes").insert({ poll_option_id: optionId, user_id: user!.id });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["qa_polls"] }),
  });

  const remove = useMutation({
    mutationFn: async (pollId: string) => {
      const { error } = await supabase.from("qa_polls").delete().eq("id", pollId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["qa_polls"] }),
  });

  return { create, vote, remove };
}

// ── Realtime ──
export function useQnARealtime() {
  const qc = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel("qna-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "qa_questions" }, () => {
        qc.invalidateQueries({ queryKey: ["qa_questions"] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "qa_replies" }, () => {
        qc.invalidateQueries({ queryKey: ["qa_replies"] });
        qc.invalidateQueries({ queryKey: ["qa_questions"] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "qa_likes" }, () => {
        qc.invalidateQueries({ queryKey: ["qa_questions"] });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "qa_poll_votes" }, () => {
        qc.invalidateQueries({ queryKey: ["qa_polls"] });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [qc]);
}
