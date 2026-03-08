import { useState, useMemo } from "react";
import { BarChart3, Plus, Trash2, Users } from "lucide-react";
import { useGetIdentity } from "@refinedev/core";
import { AdminPageHeader } from "@/modules/admin/shared/AdminPageHeader";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { AdminConfirmDialog } from "@/modules/admin/shared/AdminConfirmDialog";
import { AdminLoadingState } from "@/modules/admin/shared/AdminLoadingState";
import { AdminEmptyState } from "@/modules/admin/shared/AdminEmptyState";
import { AdminPagination, ADMIN_PAGE_SIZE } from "@/modules/admin/shared/AdminPagination";
import { usePollsAdmin, type AdminPoll, type PollVoter } from "./hooks/usePollsAdmin";
import type { AppIdentity } from "@/types/app";

export function PollsPage() {
  const { polls, isLoading, createPoll, deletePoll, fetchVoters } = usePollsAdmin();
  const { data: identity } = useGetIdentity<AppIdentity>();
  const [createOpen, setCreateOpen] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [voterDrawer, setVoterDrawer] = useState<{ poll: AdminPoll; voters: PollVoter[] } | null>(null);
  const [page, setPage] = useState(1);

  const paginatedPolls = useMemo(() => {
    const start = (page - 1) * ADMIN_PAGE_SIZE;
    return polls.slice(start, start + ADMIN_PAGE_SIZE);
  }, [polls, page]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity?.id) return;
    setSaving(true);
    try {
      const validOptions = pollOptions.filter(o => o.trim());
      if (validOptions.length < 2) return;
      await createPoll(pollQuestion, validOptions, identity.id);
      setCreateOpen(false);
      setPollQuestion("");
      setPollOptions(["", ""]);
    } finally {
      setSaving(false);
    }
  };

  const addOption = () => { if (pollOptions.length < 6) setPollOptions(p => [...p, ""]); };
  const removeOption = (index: number) => { if (pollOptions.length > 2) setPollOptions(p => p.filter((_, i) => i !== index)); };
  const updateOption = (index: number, value: string) => { setPollOptions(p => p.map((o, i) => i === index ? value : o)); };

  const openVoters = async (poll: AdminPoll) => {
    const voters = await fetchVoters(poll.id);
    setVoterDrawer({ poll, voters });
  };

  if (isLoading) return <AdminLoadingState variant="cards" />;

  const inputCls = "h-8 w-full rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 text-xs text-slate-200 outline-none placeholder:text-slate-600 focus:border-white/15";

  return (
    <div>
      <AdminPageHeader
        title="Polls"
        description="Create and manage polls"
        actions={
          <button type="button" onClick={() => setCreateOpen(true)} className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-slate-200">
            <Plus className="h-3.5 w-3.5" /> Create Poll
          </button>
        }
      />

      {polls.length === 0 ? (
        <AdminEmptyState icon={BarChart3} title="No polls yet" action={{ label: "Create Poll", onClick: () => setCreateOpen(true) }} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {paginatedPolls.map(poll => (
            <div key={poll.id} className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-sm font-medium text-white">{poll.question}</h3>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => openVoters(poll)} className="rounded p-1 text-slate-500 hover:bg-white/5 hover:text-white" title="View Voters">
                    <Users className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => setDeleteId(poll.id)} className="rounded p-1 text-slate-500 hover:bg-red-500/10 hover:text-red-400" title="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {poll.options.map(opt => {
                  const pct = poll.total_votes > 0 ? Math.round((opt.vote_count / poll.total_votes) * 100) : 0;
                  return (
                    <div key={opt.id}>
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs text-slate-300">{opt.text}</span>
                        <span className="text-[10px] text-slate-500">{opt.vote_count} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                        <div className="h-full rounded-full bg-white/20 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-[10px] text-slate-600">{poll.total_votes} total votes</span>
                <span className="text-[10px] text-slate-600">{new Date(poll.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
          <AdminPagination
            totalCount={polls.length}
            page={page}
            pageSize={ADMIN_PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Create Drawer */}
      <AdminDrawer open={createOpen} onClose={() => setCreateOpen(false)} title="Create Poll">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Question *</label>
            <input type="text" required value={pollQuestion} onChange={e => setPollQuestion(e.target.value)} className={inputCls} placeholder="What do you think about...?" />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-2 block">Options (2-6)</label>
            <div className="space-y-2">
              {pollOptions.map((opt, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="text" value={opt} onChange={e => updateOption(i, e.target.value)} className={inputCls} placeholder={`Option ${i + 1}`} />
                  {pollOptions.length > 2 && (
                    <button type="button" onClick={() => removeOption(i)} className="shrink-0 rounded p-1 text-slate-600 hover:text-red-400">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {pollOptions.length < 6 && (
              <button type="button" onClick={addOption} className="mt-2 text-[10px] text-slate-500 hover:text-white">+ Add Option</button>
            )}
          </div>
          <button type="submit" disabled={saving} className="w-full rounded-lg bg-white py-2.5 text-xs font-semibold text-black hover:bg-slate-200 disabled:opacity-50">
            {saving ? "Creating..." : "Create Poll"}
          </button>
        </form>
      </AdminDrawer>

      {/* Voter Drawer */}
      <AdminDrawer open={!!voterDrawer} onClose={() => setVoterDrawer(null)} title="Poll Voters">
        {voterDrawer && (
          <div>
            <p className="mb-4 text-sm font-medium text-slate-300">{voterDrawer.poll.question}</p>
            {voterDrawer.poll.options.map(opt => {
              const optVoters = voterDrawer.voters.filter(v => v.option_id === opt.id);
              return (
                <div key={opt.id} className="mb-4">
                  <h4 className="mb-1.5 text-xs font-semibold text-slate-400">{opt.text} ({optVoters.length})</h4>
                  {optVoters.length === 0 ? (
                    <p className="text-[10px] text-slate-600">No votes</p>
                  ) : (
                    <div className="space-y-1">
                      {optVoters.map((v, i) => (
                        <div key={i} className="flex items-center gap-2 rounded-md bg-white/[0.02] px-2 py-1.5">
                          {v.user_avatar ? (
                            <img src={v.user_avatar} alt="" referrerPolicy="no-referrer" className="h-5 w-5 rounded-full object-cover" />
                          ) : (
                            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.06] text-[8px] font-semibold text-white">?</div>
                          )}
                          <span className="text-xs text-slate-300">{v.user_name || "Unknown"}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </AdminDrawer>

      <AdminConfirmDialog
        open={!!deleteId}
        onCancel={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) { deletePoll(deleteId); setDeleteId(null); } }}
        title="Delete Poll"
        description="This will permanently remove the poll and all votes."
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
