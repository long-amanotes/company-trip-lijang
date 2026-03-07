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
