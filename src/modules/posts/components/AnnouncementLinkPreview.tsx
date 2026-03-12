import { ExternalLink, FileText, Table2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { cn } from "@/lib/utils";
import { buildFallbackLinkPreview, type LinkPreviewPayload } from "@/modules/posts/lib/announcement-utils";
import { supabaseClient } from "@/utility/supabase-client";

async function fetchLinkPreview(url: string) {
  const fallback = buildFallbackLinkPreview(url);

  if (fallback?.siteName === "Google Workspace") {
    return fallback;
  }

  const { data, error } = await supabaseClient.functions.invoke("link-preview", {
    body: { url }
  });

  if (error) {
    return fallback;
  }

  const preview = data as Partial<{
    description: string | null;
    imageUrl: string | null;
    siteName: string | null;
    title: string | null;
    url: string;
  }> | null;

  if (!preview?.title) {
    return fallback;
  }

  return {
    description: preview.description ?? fallback?.description ?? null,
    imageUrl: preview.imageUrl ?? fallback?.imageUrl ?? null,
    siteName: preview.siteName ?? fallback?.siteName ?? null,
    title: preview.title,
    url: preview.url ?? url
  } satisfies LinkPreviewPayload;
}

function PreviewIcon({ siteName }: { siteName: string | null }) {
  if (siteName === "Google Workspace") {
    return <Table2 className="h-4 w-4" />;
  }

  return siteName ? <ExternalLink className="h-4 w-4" /> : <FileText className="h-4 w-4" />;
}

export function AnnouncementLinkPreview({
  compact = false,
  url
}: {
  compact?: boolean;
  url: string;
}) {
  const previewQuery = useQuery({
    queryKey: ["announcement-link-preview", url],
    queryFn: () => fetchLinkPreview(url)
  });

  const preview = previewQuery.data ?? buildFallbackLinkPreview(url);

  if (!preview) {
    return null;
  }

  return (
    <a
      href={preview.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "group flex items-start gap-3 rounded-[1.25rem] border border-border bg-card/80 px-4 py-3 transition-colors hover:border-primary/35 hover:bg-accent/70",
        compact && "rounded-xl px-3 py-2"
      )}
    >
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-accent/60 text-primary">
        <PreviewIcon siteName={preview.siteName} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary">{preview.title}</p>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        {preview.description && <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{preview.description}</p>}
        <p className="mt-1 truncate typography-metadata uppercase tracking-[0.16em] text-muted-foreground">{preview.siteName ?? preview.url}</p>
      </div>
    </a>
  );
}
