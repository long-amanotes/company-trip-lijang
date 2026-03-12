import { Children, useMemo, useState } from "react";
import type { Components } from "react-markdown";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";
import { AnnouncementMentionDrawer } from "@/modules/posts/components/AnnouncementMentionDrawer";
import { useAnnouncementMentions, useAnnouncementTeams } from "@/modules/posts/hooks/usePosts";
import {
  buildAnnouncementMentionLookup,
  buildAnnouncementTeamLookup,
  normalizeAnnouncementText
} from "@/modules/posts/lib/announcement-utils";
import type { AnnouncementContentFormat, AnnouncementMentionDirectoryEntry, AnnouncementTeamRow } from "@/modules/posts/types/post.types";

function MentionPill({
  label,
  title,
  onClick
}: {
  label: string;
  title?: string;
  onClick?: () => void;
}) {
  const content = (
    <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[0.82em] font-semibold text-primary">
      {label}
    </span>
  );

  if (!onClick) {
    return <span title={title ?? label}>{content}</span>;
  }

  return (
    <button type="button" className="rounded-full transition-transform hover:scale-[1.02]" title={title ?? label} onClick={onClick}>
      {content}
    </button>
  );
}

export function AnnouncementRichText({
  content,
  contentFormat,
  dense = false,
  tone = "body"
}: {
  content: string;
  contentFormat: AnnouncementContentFormat;
  dense?: boolean;
  tone?: "title" | "body";
}) {
  const teamsQuery = useAnnouncementTeams();
  const mentionsQuery = useAnnouncementMentions();
  const teams = useMemo(() => teamsQuery.data ?? [], [teamsQuery.data]);
  const mentionDirectory = useMemo(() => mentionsQuery.data ?? [], [mentionsQuery.data]);
  const teamLookup = useMemo(() => buildAnnouncementTeamLookup(teams), [teams]);
  const mentionLookup = useMemo(() => buildAnnouncementMentionLookup(mentionDirectory), [mentionDirectory]);
  const [activeEntry, setActiveEntry] = useState<AnnouncementMentionDirectoryEntry | null>(null);
  const [fallbackTeam, setFallbackTeam] = useState<AnnouncementTeamRow | null>(null);
  const normalized = normalizeAnnouncementText(content, contentFormat, mentionDirectory);

  const markdownComponents: Components = {
    a: ({ children, href }) => {
      if (href?.startsWith("mention://")) {
        const mentionTarget = href.replace("mention://", "");
        const label = Children.toArray(children).join("");

        if (mentionTarget.startsWith("entry/")) {
          const entry = mentionLookup.get(mentionTarget.replace("entry/", ""));
          return (
            <MentionPill
              label={label}
              title={entry?.team?.name ?? entry?.profile?.name ?? label}
              onClick={entry ? () => setActiveEntry(entry) : undefined}
            />
          );
        }

        if (mentionTarget.startsWith("fallback-team/") || mentionTarget.startsWith("team/")) {
          const teamHandle = mentionTarget.replace(/^fallback-team\/|^team\//, "");
          const team = teamLookup.get(teamHandle);
          return <MentionPill label={label} title={team?.name ?? label} onClick={team ? () => setFallbackTeam(team) : undefined} />;
        }

        return <MentionPill label={label} title={label} />;
      }

      return (
        <a href={href} target="_blank" rel="noreferrer" className="font-medium text-primary underline decoration-primary/40 underline-offset-4">
          {children}
        </a>
      );
    },
    blockquote: ({ children }) => (
      <blockquote className="rounded-r-2xl border-l-2 border-primary/30 bg-card/70 py-2 pl-4 italic text-foreground/85">{children}</blockquote>
    ),
    code: ({ children, className }) => {
      if (className) {
        return <code className={className}>{children}</code>;
      }

      return <code className="rounded bg-accent/80 px-1.5 py-0.5 text-[0.92em] text-foreground">{children}</code>;
    },
    hr: () => <hr className="border-border" />,
    li: ({ children }) => <li className="leading-7 text-foreground/90 marker:text-muted-foreground">{children}</li>,
    ol: ({ children }) => <ol className="list-decimal space-y-1.5 pl-6">{children}</ol>,
    p: ({ children }) => <p className="whitespace-pre-wrap text-base leading-7 text-foreground/90">{children}</p>,
    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
    ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-6">{children}</ul>
  };

  if (contentFormat === "plain_text") {
    return (
      <div
        className={cn(
          "space-y-3 whitespace-pre-wrap text-foreground/90",
          tone === "title" ? "text-base font-semibold text-foreground" : "text-base leading-7",
          dense && tone === "body" && "text-sm leading-6 text-foreground/85"
        )}
      >
        {normalized}
      </div>
    );
  }

  return (
    <>
      <div
        className={cn(
          "space-y-3 [&_blockquote]:my-3 [&_ol]:my-0 [&_p]:my-0 [&_ul]:my-0",
          tone === "title" && "[&_p]:text-base [&_p]:font-semibold [&_p]:text-foreground",
          dense && tone === "body" && "[&_p]:text-sm [&_p]:leading-6 [&_p]:text-foreground/85"
        )}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={markdownComponents}
          urlTransform={(url) => (url.startsWith("mention://") ? url : defaultUrlTransform(url))}
        >
          {normalized}
        </ReactMarkdown>
      </div>
      <AnnouncementMentionDrawer
        activeEntry={activeEntry}
        fallbackTeam={fallbackTeam}
        onClose={() => {
          setActiveEntry(null);
          setFallbackTeam(null);
        }}
      />
    </>
  );
}
