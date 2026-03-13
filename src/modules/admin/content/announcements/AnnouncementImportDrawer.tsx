import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseSlackAnnouncementImport } from "@/modules/posts/lib/announcement-utils";
import type { PostFormValues } from "@/modules/posts/types/post.types";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";

interface AnnouncementImportDrawerProps {
  open: boolean;
  onClose: () => void;
  onImport: (values: PostFormValues) => void;
}

function toDateTimeLocal(value: string) {
  return value.slice(0, 16);
}

export function AnnouncementImportDrawer({
  open,
  onClose,
  onImport
}: AnnouncementImportDrawerProps) {
  const [rawText, setRawText] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [publishedAt, setPublishedAt] = useState(toDateTimeLocal(new Date().toISOString()));
  const [severity, setSeverity] = useState<PostFormValues["announcementSeverity"]>("info");

  useEffect(() => {
    if (!open) {
      return;
    }

    setRawText("");
    setAuthorEmail("");
    setPublishedAt(toDateTimeLocal(new Date().toISOString()));
    setSeverity("info");
  }, [open]);

  const handleImport = () => {
    const parsed = parseSlackAnnouncementImport(rawText);

    onImport({
      postType: "announcement",
      title: parsed.title,
      content: parsed.content,
      contentFormat: "mrkdwn",
      announcementSeverity: severity,
      visibility: "authenticated",
      isPinned: true,
      pinPriority: 100,
      publicPreviewEnabled: true,
      authorEmail,
      preserveOriginalAuthor: true,
      status: "published",
      publishedAt
    });
    onClose();
  };

  return (
    <AdminDrawer
      open={open}
      onClose={onClose}
      title="Import from Slack"
      description="Paste the raw Slack message here, then continue the real edit inside the announcement workspace popup."
      size="default"
    >
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">Slack message</label>
          <Textarea
            rows={16}
            value={rawText}
            onChange={(event) => setRawText(event.target.value)}
            placeholder="Paste the copied Slack announcement here"
            className="min-h-[260px] border-border bg-card/70 text-sm text-foreground placeholder:text-muted-foreground"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span className="typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">Author email</span>
            <Input value={authorEmail} onChange={(event) => setAuthorEmail(event.target.value)} placeholder="ha.nguyen@amanotes.com" />
          </label>

          <label className="grid gap-2 text-sm">
            <span className="typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">Published at</span>
            <Input type="datetime-local" value={publishedAt} onChange={(event) => setPublishedAt(event.target.value)} />
          </label>
        </div>

        <label className="grid gap-2 text-sm">
          <span className="typography-label font-semibold uppercase tracking-[0.18em] text-muted-foreground">Severity</span>
          <select
            value={severity}
            onChange={(event) => setSeverity(event.target.value as PostFormValues["announcementSeverity"])}
            className="h-10 rounded-xl border border-slate-300 bg-background/80 px-3 text-sm text-foreground"
          >
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
        </label>

        <Button className="w-full" onClick={handleImport} disabled={!rawText.trim()}>
          Load into announcement editor
        </Button>
      </div>
    </AdminDrawer>
  );
}
