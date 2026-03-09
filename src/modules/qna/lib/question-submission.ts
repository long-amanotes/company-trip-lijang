import type { Database } from "@/types/database";
import { supabaseClient } from "@/utility/supabase-client";

type QaQuestionInsert = Database["public"]["Tables"]["qa_questions"]["Insert"];

const ANONYMOUS_GUEST_NAME = "Anonymous";
const GUEST_NAME = "Guest";

type BuildQuestionInsertPayloadParams = {
  authorId?: string | null;
  content: string;
  isAnonymous: boolean;
};

export function buildQuestionInsertPayload({
  authorId,
  content,
  isAnonymous,
}: BuildQuestionInsertPayloadParams): QaQuestionInsert {
  const payload: QaQuestionInsert = {
    content: content.trim(),
    is_anonymous: isAnonymous,
    is_pinned: false,
    is_public: true,
  };

  if (authorId) {
    return {
      ...payload,
      author_id: authorId,
      guest_email: null,
      guest_name: null,
    };
  }

  return {
    ...payload,
    author_id: null,
    guest_email: null,
    guest_name: isAnonymous ? ANONYMOUS_GUEST_NAME : GUEST_NAME,
  };
}

export async function resolveQuestionAuthorId(
  preferredAuthorId?: string | null
): Promise<string | null> {
  if (preferredAuthorId) {
    return preferredAuthorId;
  }

  const { data, error } = await supabaseClient.auth.getSession();

  if (error) {
    throw error;
  }

  return data.session?.user?.id ?? null;
}
