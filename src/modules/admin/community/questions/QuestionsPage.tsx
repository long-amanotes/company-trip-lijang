import { useState, useMemo, useEffect } from "react";
import { MessageCircle, Pin, PinOff, Trash2, MessageSquare, Heart, Eye } from "lucide-react";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminPagination, ADMIN_PAGE_SIZE } from "@/modules/admin/shared/AdminPagination";
import { useQuestionsModeration, type ModeratedQuestion, type QuestionReply } from "./hooks/useQuestionsModeration";
import { cn } from "@/lib/utils";

type FilterType = "all" | "pinned" | "anonymous" | "newest" | "most-liked";

export function QuestionsPage() {
  const { questions, isLoading, togglePin, deleteQuestion, deleteReply, fetchReplies } = useQuestionsModeration();
  const [filter, setFilter] = useState<FilterType>("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [threadQuestion, setThreadQuestion] = useState<ModeratedQuestion | null>(null);
  const [threadReplies, setThreadReplies] = useState<QuestionReply[]>([]);
  const [deleteReplyId, setDeleteReplyId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let result = [...questions];
    switch (filter) {
      case "pinned": return result.filter(q => q.is_pinned);
      case "anonymous": return result.filter(q => q.is_anonymous);
      case "most-liked": return result.sort((a, b) => b.likes_count - a.likes_count);
      case "newest": return result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      default: return result;
    }
  }, [questions, filter]);

  useEffect(() => {
    setPage(1);
  }, [filter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * ADMIN_PAGE_SIZE;
    return filtered.slice(start, start + ADMIN_PAGE_SIZE);
  }, [filtered, page]);

  const openThread = async (q: ModeratedQuestion) => {
    setThreadQuestion(q);
    const replies = await fetchReplies(q.id);
    setThreadReplies(replies);
  };

  const handleDeleteReply = async () => {
    if (!deleteReplyId) return;
    await deleteReply(deleteReplyId);
    if (threadQuestion) {
      const replies = await fetchReplies(threadQuestion.id);
      setThreadReplies(replies);
    }
    setDeleteReplyId(null);
  };

  const filterButtons: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pinned", label: "Pinned" },
    { key: "anonymous", label: "Anonymous" },
    { key: "newest", label: "Newest" },
    { key: "most-liked", label: "Most Liked" },
  ];

  if (isLoading) return <AdminLoadingState variant="cards" />;

  function formatTime(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  return (
    <div>
      <AdminPageHeader title="Questions" description="Q&A moderation" />

      <div className="mb-4 flex items-center gap-1">
        {filterButtons.map(fb => (
          <button
            key={fb.key}
            type="button"
            onClick={() => setFilter(fb.key)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              filter === fb.key ? "bg-accent/85 text-foreground" : "text-muted-foreground hover:bg-card/80 hover:text-foreground/85"
            )}
          >
            {fb.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState icon={MessageCircle} title="No questions found" />
      ) : (
        <>
          <div className="space-y-3">
          {paginated.map(q => (
            <div key={q.id} className={cn("rounded-lg border p-4 transition-colors", q.is_pinned ? "border-amber-500/20 bg-amber-500/[0.03]" : "border-border/70 bg-card/60")}>
              {/* Author */}
              <div className="flex items-center gap-2 mb-2">
                {q.author_avatar ? (
                  <img src={q.author_avatar} alt="" referrerPolicy="no-referrer" className="h-6 w-6 rounded-full object-cover" />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/70 text-[0.625rem] font-semibold text-foreground">?</div>
                )}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-foreground/85">{q.is_anonymous ? "Anonymous" : (q.author_name || "Unknown")}</span>
                  {q.is_anonymous && q.author_name && (
                    <span className="flex items-center gap-1 rounded bg-purple-500/10 px-1.5 py-0.5 text-[0.625rem] text-purple-400">
                      <Eye className="h-2.5 w-2.5" /> {q.author_name}
                    </span>
                  )}
                  {q.is_pinned && <Pin className="h-3 w-3 text-amber-400" />}
                </div>
                <span className="ml-auto typography-label text-muted-foreground/80">{formatTime(q.created_at)}</span>
              </div>

              {/* Content */}
              <p className="text-sm text-foreground/90 mb-3">{q.content}</p>

              {/* Stats + Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 typography-label text-muted-foreground">
                  <span className="flex items-center gap-1"><Heart className="h-3 w-3" /> {q.likes_count}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> {q.replies_count}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => togglePin(q.id, q.is_pinned)} className="rounded p-1.5 text-muted-foreground hover:bg-accent/60 hover:text-foreground" title={q.is_pinned ? "Unpin" : "Pin"}>
                    {q.is_pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                  </button>
                  <button type="button" onClick={() => openThread(q)} className="rounded p-1.5 text-muted-foreground hover:bg-accent/60 hover:text-foreground" title="View Thread">
                    <MessageSquare className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => setDeleteId(q.id)} className="rounded p-1.5 text-muted-foreground hover:bg-red-500/10 hover:text-red-400" title="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
          <AdminPagination
            totalCount={filtered.length}
            page={page}
            pageSize={ADMIN_PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Thread Drawer */}
      <AdminDrawer open={!!threadQuestion} onClose={() => setThreadQuestion(null)} title="Thread" size="default" variant="detail">
        {threadQuestion && (
          <div>
            <div className="mb-4 rounded-lg border border-border/70 p-3">
              <p className="text-xs font-medium text-foreground/85 mb-1">{threadQuestion.is_anonymous ? "Anonymous" : threadQuestion.author_name}</p>
              <p className="text-sm text-foreground/90">{threadQuestion.content}</p>
            </div>
            <h4 className="mb-2 typography-label font-semibold uppercase tracking-wider text-muted-foreground">Replies ({threadReplies.length})</h4>
            {threadReplies.length === 0 ? (
              <p className="text-xs text-muted-foreground/80">No replies yet</p>
            ) : (
              <div className="space-y-2">
                {threadReplies.map(r => (
                  <div key={r.id} className="rounded-lg border border-border/60 bg-card/60 p-3" style={{ marginLeft: `${r.depth * 16}px` }}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        {r.author_avatar ? (
                          <img src={r.author_avatar} alt="" referrerPolicy="no-referrer" className="h-5 w-5 rounded-full object-cover" />
                        ) : (
                          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-accent/70 text-[0.625rem] font-semibold text-foreground">?</div>
                        )}
                        <span className="typography-metadata font-medium text-muted-foreground">{r.author_name || "Unknown"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[0.625rem] text-muted-foreground/80">{formatTime(r.created_at)}</span>
                        <button type="button" onClick={() => setDeleteReplyId(r.id)} className="rounded p-1 text-muted-foreground/80 hover:bg-red-500/10 hover:text-red-400">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-foreground/85">{r.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </AdminDrawer>

      <AdminConfirmDialog
        open={!!deleteId}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) { deleteQuestion(deleteId); setDeleteId(null); } }}
        title="Delete Question"
        description="This will remove the question and all its replies."
        confirmLabel="Delete"
        variant="danger"
      />

      <AdminConfirmDialog
        open={!!deleteReplyId}
        onCancel={() => setDeleteReplyId(null)}
        onConfirm={handleDeleteReply}
        title="Delete Reply"
        description="This will permanently remove this reply."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
