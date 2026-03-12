import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Mail, Users, X } from "lucide-react";
import { Link } from "react-router";
import { createPortal } from "react-dom";

import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import { getProfilePath } from "@/lib/profile-paths";
import type { AnnouncementMentionDirectoryEntry, AnnouncementTeamRow } from "@/modules/posts/types/post.types";

const ORG_CHART_URL = "https://app.glean.com/directory/orgchart?qe=https%3A%2F%2Famanotes-be.glean.com%2F";

interface AnnouncementMentionDrawerProps {
  activeEntry: AnnouncementMentionDirectoryEntry | null;
  fallbackTeam: AnnouncementTeamRow | null;
  onClose: () => void;
}

function TeamSection({ team }: { team: AnnouncementTeamRow }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">Org team</p>
        <h3 className="mt-2 text-lg font-semibold text-foreground">{team.orgChartName ?? team.name}</h3>
        {team.summary && <p className="mt-2 text-sm leading-6 text-foreground/85">{team.summary}</p>}
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-foreground/85">
        {team.canonicalEmail && (
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card/80 px-3 py-1.5">
            <Mail className="h-3.5 w-3.5 text-primary" />
            {team.canonicalEmail}
          </span>
        )}
        {team.slackAlias && (
          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card/80 px-3 py-1.5">
            <Users className="h-3.5 w-3.5 text-primary" />
            {team.slackAlias}
          </span>
        )}
      </div>

      {team.orgChartUrl && (
        <Button asChild variant="outline" size="sm" className="rounded-full">
          <a href={ORG_CHART_URL} target="_blank" rel="noreferrer">
            Open org chart
            <ArrowUpRight className="ml-2 h-4 w-4" />
          </a>
        </Button>
      )}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">Members</p>
          <span className="text-xs text-muted-foreground">{team.members.length}</span>
        </div>
        {team.members.length > 0 ? (
          <div className="space-y-2">
            {team.members.map((member) => (
              <Link
                key={`${team.id}-${member.id}`}
                to={getProfilePath(member.id)}
                className="flex items-center justify-between rounded-2xl border border-border bg-card/70 px-3 py-2 transition-colors hover:border-primary/30 hover:bg-accent/60"
              >
                <div className="flex items-center gap-3">
                  <UserAvatar avatarUrl={member.avatarUrl} name={member.name} fallbackSeed={member.id} className="h-10 w-10 text-xs" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{member.name}</p>
                    {member.email && <p className="text-xs text-muted-foreground">{member.email}</p>}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border px-3 py-4 text-sm text-muted-foreground">
            No synced members yet for this org unit.
          </div>
        )}
      </div>
    </div>
  );
}

export function AnnouncementMentionDrawer({
  activeEntry,
  fallbackTeam,
  onClose
}: AnnouncementMentionDrawerProps) {
  const open = Boolean(activeEntry || fallbackTeam);
  const team = activeEntry?.team ?? fallbackTeam;

  if (!open) {
    return null;
  }

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center px-3 sm:px-0">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-background/60"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ type: "spring", damping: 26, stiffness: 260 }}
          className="relative z-50 w-full max-w-md rounded-[1.75rem] border border-border bg-background shadow-2xl sm:max-w-lg lg:max-w-xl"
        >
          <div className="flex h-14 items-center justify-between border-b border-border px-4">
            <div>
              <p className="typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">Mention CTA</p>
              <h2 className="text-sm font-semibold text-foreground">{activeEntry?.label ?? `@${fallbackTeam?.handle ?? "team"}`}</h2>
            </div>
            <Button type="button" variant="ghost" className="h-10 w-10 rounded-full p-0" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="custom-scrollbar max-h-[80vh] space-y-6 overflow-y-auto p-4">
            {activeEntry?.entityType === "person" && (
              <div className="rounded-[1.5rem] border border-primary/20 bg-primary/[0.08] p-4">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    avatarUrl={activeEntry.profile?.avatarUrl}
                    name={activeEntry.profile?.name ?? activeEntry.label}
                    fallbackSeed={activeEntry.profile?.id ?? activeEntry.id}
                    className="h-12 w-12 text-sm"
                  />
                  <div>
                    <p className="text-base font-semibold text-foreground">{activeEntry.profile?.name ?? activeEntry.label}</p>
                    {activeEntry.title && <p className="text-sm text-foreground/85">{activeEntry.title}</p>}
                    {(activeEntry.profile?.email ?? activeEntry.canonicalEmail) && (
                      <p className="text-xs text-muted-foreground">{activeEntry.profile?.email ?? activeEntry.canonicalEmail}</p>
                    )}
                  </div>
                </div>
                {activeEntry.summary && <p className="mt-3 text-sm leading-6 text-foreground/85">{activeEntry.summary}</p>}
                {activeEntry.orgChartUrl && (
                  <Button asChild variant="outline" size="sm" className="mt-3 rounded-full">
                    <a href={ORG_CHART_URL} target="_blank" rel="noreferrer">
                      Open org chart
                      <ArrowUpRight className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                )}
              </div>
            )}

            {team ? (
              <TeamSection team={team} />
            ) : (
              <div className="rounded-[1.5rem] border border-dashed border-border px-4 py-5 text-sm text-muted-foreground">
                This mention is configured, but no team mapping has been synced yet.
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
