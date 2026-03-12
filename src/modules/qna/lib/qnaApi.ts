import type { Database } from "@/types/database";
import { supabaseClient } from "@/utility/supabase-client";
import {
  buildQuestionInsertPayload,
  resolveQuestionAuthorId,
} from "@/modules/qna/lib/question-submission";
import type {
  QnaAuthor,
  QnaPollItem,
  QnaPollOption,
  QnaQuestionItem,
  QnaReplyNode,
  QnaReplyPreview,
} from "@/modules/qna/types/qna.types";

type QuestionRow = Database["public"]["Tables"]["qa_questions"]["Row"] & {
  profiles?: {
    id?: string;
    display_name?: string | null;
    avatar_url?: string | null;
  } | null;
  qa_likes?: Array<{ count: number | null }> | null;
  qa_replies?: Array<{ count: number | null }> | null;
};

type ReplyRow = Database["public"]["Tables"]["qa_replies"]["Row"] & {
  profiles?: {
    id?: string;
    display_name?: string | null;
    avatar_url?: string | null;
  } | null;
};

type PollRow = Database["public"]["Tables"]["qa_polls"]["Row"] & {
  qa_poll_options?: Array<{
    id: string;
    text: string;
    sort_order: number;
    qa_poll_votes?: Array<{ count: number | null }> | null;
  }> | null;
};

const QUESTION_SELECT = `
  id,
  author_id,
  content,
  created_at,
  guest_name,
  is_anonymous,
  is_pinned,
  is_public,
  profiles!qa_questions_author_id_fkey (
    id,
    display_name,
    avatar_url
  ),
  qa_likes(count),
  qa_replies(count)
`;

const REPLY_SELECT = `
  id,
  question_id,
  parent_reply_id,
  depth,
  content,
  created_at,
  author_id,
  profiles!qa_replies_author_id_fkey (
    id,
    display_name,
    avatar_url
  )
`;

function resolveQuestionAuthor(row: QuestionRow): QnaAuthor {
  if (row.is_anonymous || !row.author_id) {
    return {
      id: null,
      displayName: row.guest_name?.trim() || "Anonymous",
      avatarUrl: null,
    };
  }

  return {
    id: row.author_id,
    displayName: row.profiles?.display_name ?? "User",
    avatarUrl: row.profiles?.avatar_url ?? null,
  };
}

function resolveReplyAuthor(row: ReplyRow): QnaAuthor {
  return {
    id: row.author_id,
    displayName: row.profiles?.display_name ?? "User",
    avatarUrl: row.profiles?.avatar_url ?? null,
  };
}

function mapReplyPreview(row: ReplyRow): QnaReplyPreview {
  return {
    id: row.id,
    content: row.content,
    createdAt: row.created_at,
    author: resolveReplyAuthor(row),
  };
}

function resolveCount(value: Array<{ count: number | null }> | null | undefined) {
  return value?.[0]?.count ?? 0;
}

async function getViewerUserId() {
  const { data, error } = await supabaseClient.auth.getUser();

  if (error) {
    throw error;
  }

  return data.user?.id ?? null;
}

async function fetchViewerLikedQuestionIds(questionIds: string[], userId: string | null) {
  if (!userId || questionIds.length === 0) {
    return new Set<string>();
  }

  const { data, error } = await supabaseClient
    .from("qa_likes")
    .select("question_id")
    .eq("user_id", userId)
    .in("question_id", questionIds);

  if (error) {
    throw error;
  }

  return new Set(((data ?? []) as Array<{ question_id: string }>).map((row) => row.question_id));
}

async function fetchViewerPollVoteOptionIds(optionIds: string[], userId: string | null) {
  if (!userId || optionIds.length === 0) {
    return new Set<string>();
  }

  const { data, error } = await supabaseClient
    .from("qa_poll_votes")
    .select("poll_option_id")
    .eq("user_id", userId)
    .in("poll_option_id", optionIds)
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) {
    throw error;
  }

  return new Set(
    ((data ?? []) as Array<{ poll_option_id: string }>).map((row) => row.poll_option_id)
  );
}

async function fetchPreviewReplyMap(questionIds: string[]) {
  const previewReplyMap = new Map<string, QnaReplyPreview[]>();

  if (questionIds.length === 0) {
    return previewReplyMap;
  }

  const { data, error } = await supabaseClient
    .from("qa_replies")
    .select(REPLY_SELECT)
    .in("question_id", questionIds)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  for (const row of (data ?? []) as ReplyRow[]) {
    const current = previewReplyMap.get(row.question_id) ?? [];

    if (current.length >= 2) {
      continue;
    }

    current.push(mapReplyPreview(row));
    previewReplyMap.set(row.question_id, current);
  }

  return previewReplyMap;
}

function mapQuestion(
  row: QuestionRow,
  likedQuestionIds: Set<string>,
  previewReplyMap: Map<string, QnaReplyPreview[]>
): QnaQuestionItem {
  return {
    id: row.id,
    content: row.content,
    createdAt: row.created_at,
    isPinned: row.is_pinned,
    isAnonymous: row.is_anonymous,
    author: resolveQuestionAuthor(row),
    likeCount: resolveCount(row.qa_likes),
    replyCount: resolveCount(row.qa_replies),
    viewerHasLiked: likedQuestionIds.has(row.id),
    previewReplies: previewReplyMap.get(row.id) ?? [],
  };
}

export function buildReplyTree(flatReplies: Omit<QnaReplyNode, "children">[]) {
  const nodes = new Map<string, QnaReplyNode>(
    flatReplies.map((reply) => [reply.id, { ...reply, children: [] }])
  );
  const roots: QnaReplyNode[] = [];

  for (const reply of flatReplies) {
    const node = nodes.get(reply.id);

    if (!node) {
      continue;
    }

    if (reply.parentReplyId && nodes.has(reply.parentReplyId)) {
      nodes.get(reply.parentReplyId)?.children.push(node);
      continue;
    }

    roots.push(node);
  }

  return roots;
}

export async function fetchQnaFeed() {
  const [userId, questionResult] = await Promise.all([
    getViewerUserId(),
    supabaseClient
      .from("qa_questions")
      .select(QUESTION_SELECT)
      .eq("is_public", true)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  if (questionResult.error) {
    throw questionResult.error;
  }

  const questionRows = (questionResult.data ?? []) as QuestionRow[];
  const questionIds = questionRows.map((row) => row.id);
  const [likedQuestionIds, previewReplyMap] = await Promise.all([
    fetchViewerLikedQuestionIds(questionIds, userId),
    fetchPreviewReplyMap(questionIds),
  ]);

  return questionRows.map((row) => mapQuestion(row, likedQuestionIds, previewReplyMap));
}

export async function fetchQnaQuestionDetail(questionId: string) {
  const [userId, questionResult] = await Promise.all([
    getViewerUserId(),
    supabaseClient
      .from("qa_questions")
      .select(QUESTION_SELECT)
      .eq("id", questionId)
      .eq("is_public", true)
      .maybeSingle(),
  ]);

  if (questionResult.error) {
    throw questionResult.error;
  }

  if (!questionResult.data) {
    return null;
  }

  const likedQuestionIds = await fetchViewerLikedQuestionIds([questionId], userId);
  return mapQuestion(questionResult.data as QuestionRow, likedQuestionIds, new Map());
}

export async function fetchQnaReplies(questionId: string) {
  const { data, error } = await supabaseClient
    .from("qa_replies")
    .select(REPLY_SELECT)
    .eq("question_id", questionId)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  const flatReplies: Array<Omit<QnaReplyNode, "children">> = ((data ?? []) as ReplyRow[]).map((row) => ({
    id: row.id,
    content: row.content,
    createdAt: row.created_at,
    author: resolveReplyAuthor(row),
    parentReplyId: row.parent_reply_id,
    depth: row.depth ?? 0,
  }));

  return buildReplyTree(flatReplies);
}

export async function fetchQnaPolls() {
  const [userId, pollResult] = await Promise.all([
    getViewerUserId(),
    supabaseClient
      .from("qa_polls")
      .select("*, qa_poll_options(id, text, sort_order, qa_poll_votes(count))")
      .order("created_at", { ascending: false })
      .limit(24),
  ]);

  if (pollResult.error) {
    throw pollResult.error;
  }

  if (!pollResult.data || pollResult.data.length === 0) {
    return [];
  }

  const pollRows = (pollResult.data ?? []) as PollRow[];
  const allOptionIds = pollRows.flatMap((pollRow) =>
    (pollRow.qa_poll_options ?? []).map((option) => option.id)
  );
  const viewerVotedOptionIds = await fetchViewerPollVoteOptionIds(allOptionIds, userId);

  return pollRows.map((pollRow) => {
    const sortedOptions = [...(pollRow.qa_poll_options ?? [])].sort(
      (left, right) => left.sort_order - right.sort_order
    );
    const viewerVoteOptionId =
      sortedOptions.find((option) => viewerVotedOptionIds.has(option.id))?.id ?? null;

    const options: QnaPollOption[] = sortedOptions.map((option) => ({
      id: option.id,
      text: option.text,
      voteCount: option.qa_poll_votes?.[0]?.count ?? 0,
      sortOrder: option.sort_order,
      viewerHasVoted: option.id === viewerVoteOptionId,
    }));

    const totalVotes = options.reduce((sum, option) => sum + option.voteCount, 0);

    return {
      id: pollRow.id,
      createdAt: pollRow.created_at,
      question: pollRow.question,
      options,
      totalVotes,
      viewerVoteOptionId,
    } satisfies QnaPollItem;
  });
}

export async function fetchQnaPoll() {
  const polls = await fetchQnaPolls();
  return polls[0] ?? null;
}

export async function createQnaQuestion({
  authorId,
  content,
  isAnonymous,
}: {
  authorId?: string | null;
  content: string;
  isAnonymous: boolean;
}) {
  const resolvedAuthorId = await resolveQuestionAuthorId(authorId);
  const { data, error } = await supabaseClient
    .from("qa_questions")
    .insert(buildQuestionInsertPayload({ authorId: resolvedAuthorId, content, isAnonymous }))
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return data.id;
}

export async function createQnaReply({
  questionId,
  authorId,
  content,
  parentReplyId,
  depth,
}: {
  questionId: string;
  authorId: string;
  content: string;
  parentReplyId: string | null;
  depth: number;
}) {
  const { error } = await supabaseClient.from("qa_replies").insert({
    question_id: questionId,
    author_id: authorId,
    content: content.trim(),
    parent_reply_id: parentReplyId,
    depth,
  });

  if (error) {
    throw error;
  }
}

export async function toggleQnaQuestionLike({
  questionId,
  userId,
  shouldLike,
}: {
  questionId: string;
  userId: string;
  shouldLike: boolean;
}) {
  if (shouldLike) {
    const { error } = await supabaseClient.from("qa_likes").insert({
      question_id: questionId,
      user_id: userId,
    });

    if (error) {
      throw error;
    }

    return true;
  }

  const { error } = await supabaseClient
    .from("qa_likes")
    .delete()
    .eq("question_id", questionId)
    .eq("user_id", userId);

  if (error) {
    throw error;
  }

  return false;
}

export async function voteQnaPoll({
  currentOptionId,
  optionId,
  optionIds,
  userId,
}: {
  currentOptionId: string | null;
  optionId: string;
  optionIds: string[];
  userId: string;
}) {
  if (!optionIds.includes(optionId)) {
    throw new Error("Poll option does not belong to this poll");
  }

  if (currentOptionId === optionId) {
    return optionId;
  }

  const { error: deleteError } = await supabaseClient
    .from("qa_poll_votes")
    .delete()
    .eq("user_id", userId)
    .in("poll_option_id", optionIds);

  if (deleteError) {
    throw deleteError;
  }

  const { error: insertError } = await supabaseClient.from("qa_poll_votes").insert({
    poll_option_id: optionId,
    user_id: userId,
  });

  if (insertError) {
    throw insertError;
  }

  return optionId;
}
