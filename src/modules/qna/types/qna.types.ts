export interface QnaAuthor {
  id: string | null;
  displayName: string;
  avatarUrl: string | null;
}

export interface QnaReplyPreview {
  id: string;
  content: string;
  createdAt: string;
  author: QnaAuthor;
}

export interface QnaReplyNode extends QnaReplyPreview {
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
  viewerHasLiked: boolean;
  previewReplies: QnaReplyPreview[];
}

export interface QnaPollOption {
  id: string;
  text: string;
  voteCount: number;
  sortOrder: number;
  viewerHasVoted: boolean;
}

export interface QnaPollItem {
  id: string;
  createdAt: string;
  question: string;
  totalVotes: number;
  options: QnaPollOption[];
  viewerVoteOptionId: string | null;
}
