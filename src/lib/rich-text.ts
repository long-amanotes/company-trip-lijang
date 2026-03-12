import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import TextAlign from "@tiptap/extension-text-align";
import { Markdown, MarkdownManager } from "@tiptap/markdown";
import { renderToHTMLString } from "@tiptap/static-renderer/pm/html-string";
import { renderToMarkdown } from "@tiptap/static-renderer/pm/markdown";
import StarterKit from "@tiptap/starter-kit";
import type { Extensions, JSONContent } from "@tiptap/core";

export type RichTextDocument = JSONContent;

export type RichTextFallbackMode = "markdown" | "plain_text";

function buildStarterKit() {
  return StarterKit.configure({
    heading: {
      levels: [1, 2, 3],
    },
    link: {
      autolink: true,
      linkOnPaste: true,
      openOnClick: false,
    },
    underline: {},
  });
}

export function createAdminRichTextExtensions(): Extensions {
  return [
    buildStarterKit(),
    TextAlign.configure({
      types: ["heading", "paragraph"],
    }),
    TaskList,
    TaskItem.configure({
      nested: false,
    }),
    Markdown,
  ];
}

function createMarkdownManager() {
  return new MarkdownManager({
    extensions: createAdminRichTextExtensions(),
  });
}

function buildParagraphContent(paragraph: string) {
  const lines = paragraph.split("\n");
  const content: JSONContent[] = [];

  lines.forEach((line, index) => {
    if (line.length > 0) {
      content.push({
        type: "text",
        text: line,
      });
    }

    if (index < lines.length - 1) {
      content.push({
        type: "hardBreak",
      });
    }
  });

  return content.length > 0 ? content : undefined;
}

export function createEmptyRichTextDocument(): RichTextDocument {
  return {
    type: "doc",
    content: [{ type: "paragraph" }],
  };
}

export function isRichTextDocument(value: unknown): value is RichTextDocument {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value) && (value as RichTextDocument).type === "doc";
}

export function createRichTextDocumentFromPlainText(text: string | null | undefined): RichTextDocument {
  const normalized = (text ?? "").replace(/\r\n/g, "\n").trim();

  if (!normalized) {
    return createEmptyRichTextDocument();
  }

  return {
    type: "doc",
    content: normalized.split(/\n{2,}/).map((paragraph) => ({
      type: "paragraph",
      content: buildParagraphContent(paragraph),
    })),
  };
}

export function createRichTextDocumentFromMarkdown(markdown: string | null | undefined): RichTextDocument {
  const normalized = (markdown ?? "").trim();

  if (!normalized) {
    return createEmptyRichTextDocument();
  }

  try {
    return createMarkdownManager().parse(normalized);
  } catch {
    return createRichTextDocumentFromPlainText(normalized);
  }
}

export function resolveInitialRichTextDocument(
  document: unknown,
  fallback: string | null | undefined,
  fallbackMode: RichTextFallbackMode = "plain_text",
): RichTextDocument {
  if (isRichTextDocument(document)) {
    return document;
  }

  return fallbackMode === "markdown"
    ? createRichTextDocumentFromMarkdown(fallback)
    : createRichTextDocumentFromPlainText(fallback);
}

function extractNodeText(node: JSONContent | null | undefined): string {
  if (!node) {
    return "";
  }

  if (node.type === "text") {
    return typeof node.text === "string" ? node.text : "";
  }

  if (node.type === "hardBreak") {
    return "\n";
  }

  const children = Array.isArray(node.content)
    ? node.content.map((child: JSONContent) => extractNodeText(child)).join("")
    : "";

  if (["paragraph", "heading", "blockquote", "codeBlock", "listItem"].includes(node.type ?? "")) {
    return `${children}\n\n`;
  }

  if (["bulletList", "orderedList", "taskList"].includes(node.type ?? "")) {
    return `${children}\n`;
  }

  return children;
}

export function extractRichTextPlainText(document: RichTextDocument | null | undefined) {
  return extractNodeText(document).replace(/\n{3,}/g, "\n\n").trim();
}

export function serializeRichTextToMarkdown(document: RichTextDocument | null | undefined) {
  if (!document) {
    return "";
  }

  try {
    return renderToMarkdown({
      content: document,
      extensions: createAdminRichTextExtensions(),
    }).trim();
  } catch {
    return extractRichTextPlainText(document);
  }
}

export function renderRichTextToHtml(document: RichTextDocument | null | undefined) {
  if (!document) {
    return "";
  }

  return renderToHTMLString({
    content: document,
    extensions: createAdminRichTextExtensions(),
  });
}

export function serializeRichTextBundle(
  document: RichTextDocument | null | undefined,
  fallbackMode: RichTextFallbackMode = "plain_text",
) {
  const resolved = document ?? createEmptyRichTextDocument();
  const plainText = extractRichTextPlainText(resolved);
  const markdown =
    fallbackMode === "markdown" ? serializeRichTextToMarkdown(resolved) : plainText;

  return {
    document: resolved,
    html: renderRichTextToHtml(resolved),
    markdown,
    plainText,
  };
}
