import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";

import { cn } from "@/lib/utils";
import {
  type RichTextDocument,
  type RichTextFallbackMode,
  renderRichTextToHtml,
} from "@/lib/rich-text";

interface RichTextDocumentProps {
  className?: string;
  document: RichTextDocument | null | undefined;
  fallback?: string | null;
  fallbackMode?: RichTextFallbackMode;
}

export function RichTextDocumentView({
  className,
  document,
  fallback,
  fallbackMode = "plain_text",
}: RichTextDocumentProps) {
  if (document) {
    const html = renderRichTextToHtml(document);

    return (
      <div
        className={cn("rich-text-document", className)}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  if (!fallback) {
    return null;
  }

  if (fallbackMode === "markdown") {
    return (
      <div className={cn("rich-text-document", className)}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          urlTransform={(url) => defaultUrlTransform(url)}
        >
          {fallback}
        </ReactMarkdown>
      </div>
    );
  }

  return (
    <div className={cn("rich-text-document whitespace-pre-wrap", className)}>
      {fallback}
    </div>
  );
}
