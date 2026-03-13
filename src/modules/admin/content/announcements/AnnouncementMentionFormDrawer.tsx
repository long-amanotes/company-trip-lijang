import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import type { AnnouncementMentionFormValues, AnnouncementTeamRow } from "@/modules/posts/types/post.types";

interface AnnouncementMentionFormDrawerProps {
  open: boolean;
  onClose: () => void;
  onChange: (nextValue: AnnouncementMentionFormValues) => void;
  onSubmit: () => void;
  teams: AnnouncementTeamRow[];
  value: AnnouncementMentionFormValues;
  saving: boolean;
}

export function AnnouncementMentionFormDrawer({
  open,
  onClose,
  onChange,
  onSubmit,
  teams,
  value,
  saving
}: AnnouncementMentionFormDrawerProps) {
  return (
    <AdminDrawer
      open={open}
      onClose={onClose}
      title={value.id ? "Edit mention alias" : "Add mention alias"}
      size="default"
    >
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground/85">Mention text</span>
            <Input value={value.handle} onChange={(event) => onChange({ ...value, handle: event.target.value })} placeholder="Michelle or pc_comm" />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground/85">CTA label</span>
            <Input value={value.label} onChange={(event) => onChange({ ...value, label: event.target.value })} placeholder="@Michelle" />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground/85">Entity type</span>
            <select
              className="h-10 rounded-xl border border-border bg-card/80 px-3 text-sm text-foreground"
              value={value.entityType}
              onChange={(event) => onChange({ ...value, entityType: event.target.value as AnnouncementMentionFormValues["entityType"] })}
            >
              <option value="team">Team</option>
              <option value="person">Person</option>
            </select>
          </label>

          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground/85">Team</span>
            <select
              className="h-10 rounded-xl border border-border bg-card/80 px-3 text-sm text-foreground"
              value={value.teamId}
              onChange={(event) => onChange({ ...value, teamId: event.target.value })}
            >
              <option value="">No team mapping</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {value.entityType === "person" && (
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-foreground/85">Profile email</span>
              <Input
                value={value.profileEmail}
                onChange={(event) => onChange({ ...value, profileEmail: event.target.value })}
                placeholder="ha.nguyen@amanotes.com"
              />
            </label>
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-foreground/85">Slack user ID</span>
              <Input
                value={value.slackUserId}
                onChange={(event) => onChange({ ...value, slackUserId: event.target.value })}
                placeholder="U011Q5212R3 or <@U011Q5212R3|Michelle>"
              />
            </label>
          </div>
        )}

        {value.entityType === "team" && (
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-foreground/85">Slack subteam ID</span>
              <Input
                value={value.slackSubteamId}
                onChange={(event) => onChange({ ...value, slackSubteamId: event.target.value })}
                placeholder="S08UHTLJUCX or <!subteam^S08UHTLJUCX|@pc_comm>"
              />
            </label>
            <label className="grid gap-2 text-sm">
              <span className="font-medium text-foreground/85">Slack channel ID</span>
              <Input
                value={value.slackChannelId}
                onChange={(event) => onChange({ ...value, slackChannelId: event.target.value })}
                placeholder="C0123456789 or <#C0123456789|pc_comm>"
              />
            </label>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground/85">Title</span>
            <Input value={value.title} onChange={(event) => onChange({ ...value, title: event.target.value })} placeholder="Communication and Culture Lead" />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground/85">Canonical email</span>
            <Input value={value.canonicalEmail} onChange={(event) => onChange({ ...value, canonicalEmail: event.target.value })} placeholder="pc@amanotes.com" />
          </label>
        </div>

        <label className="grid gap-2 text-sm">
          <span className="font-medium text-foreground/85">Summary</span>
          <Textarea
            rows={4}
            value={value.summary}
            onChange={(event) => onChange({ ...value, summary: event.target.value })}
            placeholder="Short org chart summary or context shown in the CTA drawer"
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground/85">Org chart URL</span>
            <Input value={value.orgChartUrl} onChange={(event) => onChange({ ...value, orgChartUrl: event.target.value })} placeholder="https://docs.google.com/..." />
          </label>
          <label className="grid gap-2 text-sm">
            <span className="font-medium text-foreground/85">Sort order</span>
            <Input type="number" min={0} value={value.sortOrder} onChange={(event) => onChange({ ...value, sortOrder: Number(event.target.value || 0) })} />
          </label>
        </div>

        <label className="flex items-center gap-2 text-sm text-foreground/85">
          <input type="checkbox" checked={value.isActive} onChange={(event) => onChange({ ...value, isActive: event.target.checked })} />
          <span>Active mention alias</span>
        </label>

        <Button className="w-full" onClick={onSubmit} disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {value.id ? "Save mention alias" : "Create mention alias"}
        </Button>
      </div>
    </AdminDrawer>
  );
}
