export const qnaKeys = {
  all: ["qna"] as const,
  feed: ["qna", "feed"] as const,
  detail: (questionId: string) => ["qna", "detail", questionId] as const,
  replies: (questionId: string) => ["qna", "replies", questionId] as const,
  polls: ["qna", "polls"] as const,
};
