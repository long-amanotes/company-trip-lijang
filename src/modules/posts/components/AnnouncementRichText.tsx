import { Children } from "react";
import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";
import { useAnnouncementTeams } from "@/modules/posts/hooks/usePosts";
import { buildAnnouncementTeamLookup, normalizeAnnouncementText } from "@/modules/posts/lib/announcement-utils";
import type { AnnouncementContentFormat } from "@/modules/posts/types/post.types";

function MentionPill({
  label,
  title
}: {
  label: string;
  title?: string;
}) {
  return (
    <span
      className="inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[0.82em] font-semibold text-primary"
      title={title ?? label}
    >
      {label}
    </span>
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
  const teamLookup = buildAnnouncementTeamLookup(teamsQuery.data ?? []);
  const normalized = normalizeAnnouncementText(content, contentFormat);
  const markdownComponents: Components = {
    a: ({ children, href }) => {
      if (href?.startsWith("mention://")) {
        const mentionTarget = href.replace("mention://", "");
        const [, mentionValue] = mentionTarget.split("/");
        const team = mentionTarget.startsWith("team/") ? teamLookup.get(mentionValue ?? "") : null;
        const label = Children.toArray(children).join("");

        return <MentionPill label={label} title={team?.name ?? label} />;
      }

      return (
        <a href={href} target="_blank" rel="noreferrer" className="font-medium text-primary underline decoration-primary/40 underline-offset-4">
          {children}
        </a>
      );
    },
    blockquote: ({ children }) => (
      <blockquote className="rounded-r-2xl border-l-2 border-primary/30 bg-white/[0.03] py-2 pl-4 italic text-slate-300">{children}</blockquote>
    ),
    code: ({ children, className }) => {
      if (className) {
        return <code className={className}>{children}</code>;
      }

      return <code className="rounded bg-white/10 px-1.5 py-0.5 text-[0.92em] text-white">{children}</code>;
    },
    hr: () => <hr className="border-white/10" />,
    li: ({ children }) => <li className="leading-7 text-slate-200 marker:text-slate-500">{children}</li>,
    ol: ({ children }) => <ol className="list-decimal space-y-1.5 pl-6">{children}</ol>,
    p: ({ children }) => <p className="whitespace-pre-wrap text-[15px] leading-7 text-slate-200">{children}</p>,
    strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
    ul: ({ children }) => <ul className="list-disc space-y-1.5 pl-6">{children}</ul>
  };

  if (contentFormat === "plain_text") {
    const plainText = normalized;

    return (
      <div
        className={cn(
          "space-y-3 whitespace-pre-wrap text-slate-200",
          tone === "title" ? "text-base font-semibold text-white" : "text-[15px] leading-7",
          dense && tone === "body" && "text-sm leading-6 text-slate-300"
        )}
      >
        {plainText}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "space-y-3 [&_blockquote]:my-3 [&_ol]:my-0 [&_p]:my-0 [&_ul]:my-0",
        tone === "title" && "[&_p]:text-base [&_p]:font-semibold [&_p]:text-white",
        dense && tone === "body" && "[&_p]:text-sm [&_p]:leading-6 [&_p]:text-slate-300"
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {normalized}
      </ReactMarkdown>
    </div>
  );
}
