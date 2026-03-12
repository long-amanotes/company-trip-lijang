import { describe, expect, it } from "vitest";

import {
  createRichTextDocumentFromMarkdown,
  createRichTextDocumentFromPlainText,
  extractRichTextPlainText,
  renderRichTextToHtml,
  resolveInitialRichTextDocument,
  serializeRichTextBundle,
} from "@/lib/rich-text";

describe("rich-text helpers", () => {
  it("builds a document from plain text and preserves paragraph breaks", () => {
    const document = createRichTextDocumentFromPlainText("First line\n\nSecond paragraph");

    expect(extractRichTextPlainText(document)).toBe("First line\n\nSecond paragraph");
  });

  it("round-trips markdown through the canonical rich-text document", () => {
    const document = createRichTextDocumentFromMarkdown("## Heading\n\n- One\n- Two");
    const bundle = serializeRichTextBundle(document, "markdown");

    expect(bundle.document.type).toBe("doc");
    expect(bundle.markdown).toContain("## Heading");
    expect(bundle.markdown).toContain("- One");
  });

  it("renders static html for read-only rich text surfaces", () => {
    const document = createRichTextDocumentFromMarkdown("**Bold** body");

    expect(renderRichTextToHtml(document)).toContain("<strong>");
  });

  it("falls back to plain text when the stored value is not a rich-text document", () => {
    const document = resolveInitialRichTextDocument(null, "Legacy body", "plain_text");

    expect(extractRichTextPlainText(document)).toBe("Legacy body");
  });
});
