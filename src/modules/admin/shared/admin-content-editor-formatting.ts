export type AdminContentEditorMode = "markdown" | "mrkdwn";

export type AdminContentEditorAction =
  | "heading"
  | "bold"
  | "italic"
  | "link"
  | "quote"
  | "bulletList"
  | "numberedList"
  | "mention";

export interface ApplyAdminContentEditorActionInput {
  action: AdminContentEditorAction;
  mode: AdminContentEditorMode;
  selectionEnd: number;
  selectionStart: number;
  value: string;
}

export interface AdminContentEditorActionResult {
  selectionEnd: number;
  selectionStart: number;
  value: string;
}

const LINK_LABEL_PLACEHOLDER = "link label";
const LINK_URL_PLACEHOLDER = "https://example.com";
const MARKDOWN_BULLET_PLACEHOLDER = "List item";
const MRKDWN_BULLET_PLACEHOLDER = "List item";
const MARKDOWN_HEADING_PLACEHOLDER = "Section title";
const MARKDOWN_BOLD_PLACEHOLDER = "bold text";
const MRKDWN_BOLD_PLACEHOLDER = "important";
const MARKDOWN_ITALIC_PLACEHOLDER = "emphasis";
const MRKDWN_ITALIC_PLACEHOLDER = "highlight";
const QUOTE_PLACEHOLDER = "Quoted note";
const NUMBERED_LIST_PLACEHOLDER = "First item";
const MENTION_PLACEHOLDER = "team_handle";
const URL_SELECTION_PATTERN = /^https?:\/\/\S+$/i;

function clampSelection(value: string, selectionIndex: number) {
  return Math.max(0, Math.min(selectionIndex, value.length));
}

function replaceSelection(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  insertedText: string,
  nextSelectionStartOffset = insertedText.length,
  nextSelectionEndOffset = insertedText.length
): AdminContentEditorActionResult {
  const safeStart = clampSelection(value, selectionStart);
  const safeEnd = clampSelection(value, selectionEnd);
  const nextValue = `${value.slice(0, safeStart)}${insertedText}${value.slice(safeEnd)}`;

  return {
    value: nextValue,
    selectionStart: safeStart + nextSelectionStartOffset,
    selectionEnd: safeStart + nextSelectionEndOffset
  };
}

function wrapSelection(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: string,
  suffix: string,
  placeholder: string
) {
  const safeStart = clampSelection(value, selectionStart);
  const safeEnd = clampSelection(value, selectionEnd);
  const selectedText = value.slice(safeStart, safeEnd);
  const innerText = selectedText || placeholder;

  return replaceSelection(
    value,
    safeStart,
    safeEnd,
    `${prefix}${innerText}${suffix}`,
    prefix.length,
    prefix.length + innerText.length
  );
}

function getSelectedLineRange(value: string, selectionStart: number, selectionEnd: number) {
  const safeStart = clampSelection(value, selectionStart);
  const safeEnd = clampSelection(value, selectionEnd);
  const blockStart = value.lastIndexOf("\n", Math.max(0, safeStart - 1)) + 1;
  const selectionTail = safeEnd > safeStart && value[safeEnd - 1] === "\n" ? safeEnd - 1 : safeEnd;
  const nextBreak = value.indexOf("\n", selectionTail);

  return {
    start: blockStart,
    end: nextBreak === -1 ? value.length : nextBreak
  };
}

function transformSelectedLines(
  value: string,
  selectionStart: number,
  selectionEnd: number,
  transformLine: (line: string, index: number) => string,
  placeholderLine: string
) {
  const lineRange = getSelectedLineRange(value, selectionStart, selectionEnd);
  const selectedBlock = value.slice(lineRange.start, lineRange.end);
  const lines = selectedBlock.length > 0 ? selectedBlock.split("\n") : [""];
  const nextLines =
    selectedBlock.trim().length === 0 ? [placeholderLine] : lines.map((line, index) => transformLine(line, index));
  const nextBlock = nextLines.join("\n");

  return replaceSelection(value, lineRange.start, lineRange.end, nextBlock, 0, nextBlock.length);
}

function applyLinkAction(value: string, selectionStart: number, selectionEnd: number, mode: AdminContentEditorMode) {
  const safeStart = clampSelection(value, selectionStart);
  const safeEnd = clampSelection(value, selectionEnd);
  const selectedText = value.slice(safeStart, safeEnd).trim();
  const selectionLooksLikeUrl = URL_SELECTION_PATTERN.test(selectedText);

  if (mode === "markdown") {
    if (selectionLooksLikeUrl) {
      const insertedText = `[${LINK_LABEL_PLACEHOLDER}](${selectedText})`;
      return replaceSelection(
        value,
        safeStart,
        safeEnd,
        insertedText,
        1,
        1 + LINK_LABEL_PLACEHOLDER.length
      );
    }

    const label = selectedText || LINK_LABEL_PLACEHOLDER;
    const insertedText = `[${label}](${LINK_URL_PLACEHOLDER})`;
    const linkStartOffset = label.length + 3;
    return replaceSelection(
      value,
      safeStart,
      safeEnd,
      insertedText,
      linkStartOffset,
      linkStartOffset + LINK_URL_PLACEHOLDER.length
    );
  }

  if (selectionLooksLikeUrl) {
    const insertedText = `<${selectedText}|${LINK_LABEL_PLACEHOLDER}>`;
    const labelStartOffset = selectedText.length + 2;
    return replaceSelection(
      value,
      safeStart,
      safeEnd,
      insertedText,
      labelStartOffset,
      labelStartOffset + LINK_LABEL_PLACEHOLDER.length
    );
  }

  const label = selectedText || LINK_LABEL_PLACEHOLDER;
  const insertedText = `<${LINK_URL_PLACEHOLDER}|${label}>`;
  return replaceSelection(
    value,
    safeStart,
    safeEnd,
    insertedText,
    1,
    1 + LINK_URL_PLACEHOLDER.length
  );
}

export function applyAdminContentEditorAction({
  action,
  mode,
  selectionEnd,
  selectionStart,
  value
}: ApplyAdminContentEditorActionInput): AdminContentEditorActionResult {
  switch (action) {
    case "heading":
      return wrapSelection(value, selectionStart, selectionEnd, "## ", "", MARKDOWN_HEADING_PLACEHOLDER);
    case "bold":
      return mode === "markdown"
        ? wrapSelection(value, selectionStart, selectionEnd, "**", "**", MARKDOWN_BOLD_PLACEHOLDER)
        : wrapSelection(value, selectionStart, selectionEnd, "*", "*", MRKDWN_BOLD_PLACEHOLDER);
    case "italic":
      return mode === "markdown"
        ? wrapSelection(value, selectionStart, selectionEnd, "*", "*", MARKDOWN_ITALIC_PLACEHOLDER)
        : wrapSelection(value, selectionStart, selectionEnd, "_", "_", MRKDWN_ITALIC_PLACEHOLDER);
    case "link":
      return applyLinkAction(value, selectionStart, selectionEnd, mode);
    case "quote":
      return transformSelectedLines(value, selectionStart, selectionEnd, (line) => `> ${line}`, `> ${QUOTE_PLACEHOLDER}`);
    case "bulletList":
      return transformSelectedLines(
        value,
        selectionStart,
        selectionEnd,
        (line) => `${mode === "markdown" ? "- " : "• "}${line}`,
        `${mode === "markdown" ? "- " : "• "}${mode === "markdown" ? MARKDOWN_BULLET_PLACEHOLDER : MRKDWN_BULLET_PLACEHOLDER}`
      );
    case "numberedList":
      return transformSelectedLines(
        value,
        selectionStart,
        selectionEnd,
        (line, index) => `${index + 1}. ${line}`,
        `1. ${NUMBERED_LIST_PLACEHOLDER}`
      );
    case "mention": {
      const safeStart = clampSelection(value, selectionStart);
      const safeEnd = clampSelection(value, selectionEnd);
      const selectedHandle = value.slice(safeStart, safeEnd).trim().replace(/^@+/, "") || MENTION_PLACEHOLDER;
      return replaceSelection(value, safeStart, safeEnd, `@${selectedHandle}`, 1, 1 + selectedHandle.length);
    }
    default:
      return { value, selectionStart, selectionEnd };
  }
}
