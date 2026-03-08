import { useEffect, useState, useCallback } from "react";
import { supabaseClient } from "@/utility/supabase-client";

export interface PollOption {
  id: string;
  text: string;
  sort_order: number;
  vote_count: number;
}

export interface AdminPoll {
  id: string;
  question: string;
  created_at: string;
  options: PollOption[];
  total_votes: number;
}

export interface PollVoter {
  option_id: string;
  option_text: string;
  user_name: string | null;
  user_avatar: string | null;
}

export function usePollsAdmin() {
  const [polls, setPolls] = useState<AdminPoll[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchPolls = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data: pollData } = await supabaseClient.from("qa_polls").select("*").order("created_at", { ascending: false });
      const { data: options } = await supabaseClient.from("qa_poll_options").select("*").order("sort_order");
      const { data: votes } = await supabaseClient.from("qa_poll_votes").select("poll_option_id");

      const voteCounts = new Map<string, number>();
      for (const v of votes || []) { voteCounts.set(v.poll_option_id, (voteCounts.get(v.poll_option_id) || 0) + 1); }

      const optionsByPoll = new Map<string, PollOption[]>();
      for (const opt of options || []) {
        const arr = optionsByPoll.get(opt.poll_id) || [];
        arr.push({ id: opt.id, text: opt.text, sort_order: opt.sort_order, vote_count: voteCounts.get(opt.id) || 0 });
        optionsByPoll.set(opt.poll_id, arr);
      }

      const mapped: AdminPoll[] = (pollData || []).map(p => {
        const opts = optionsByPoll.get(p.id) || [];
        return { id: p.id, question: p.question, created_at: p.created_at, options: opts, total_votes: opts.reduce((sum, o) => sum + o.vote_count, 0) };
      });

      setPolls(mapped);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { fetchPolls(); }, [fetchPolls]);

  const createPoll = useCallback(async (question: string, options: string[], userId: string) => {
    const { data: poll } = await supabaseClient.from("qa_polls").insert({ question, created_by: userId }).select("id").single();
    if (poll) {
      const optionInserts = options.map((text, i) => ({ poll_id: poll.id, text, sort_order: i }));
      await supabaseClient.from("qa_poll_options").insert(optionInserts);
    }
    await fetchPolls();
  }, [fetchPolls]);

  const deletePoll = useCallback(async (id: string) => {
    const { data: options } = await supabaseClient.from("qa_poll_options").select("id").eq("poll_id", id);
    if (options) {
      for (const opt of options) {
        await supabaseClient.from("qa_poll_votes").delete().eq("poll_option_id", opt.id);
      }
    }
    await supabaseClient.from("qa_poll_options").delete().eq("poll_id", id);
    await supabaseClient.from("qa_polls").delete().eq("id", id);
    await fetchPolls();
  }, [fetchPolls]);

  const fetchVoters = useCallback(async (pollId: string): Promise<PollVoter[]> => {
    const { data: options } = await supabaseClient.from("qa_poll_options").select("id, text").eq("poll_id", pollId);
    if (!options) return [];
    const optionIds = options.map(o => o.id);
    const { data: votes } = await supabaseClient.from("qa_poll_votes").select("poll_option_id, user_id").in("poll_option_id", optionIds);
    const { data: profiles } = await supabaseClient.from("profiles").select("id, display_name, avatar_url");
    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);
    const optionMap = new Map(options.map(o => [o.id, o.text]));

    return (votes || []).map(v => ({
      option_id: v.poll_option_id,
      option_text: optionMap.get(v.poll_option_id) || "",
      user_name: profileMap.get(v.user_id)?.display_name || null,
      user_avatar: profileMap.get(v.user_id)?.avatar_url || null,
    }));
  }, []);

  return { polls, isLoading, createPoll, deletePoll, fetchVoters };
}
