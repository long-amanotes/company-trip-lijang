import { describe, expect, it } from "vitest";

import { applyAdminContentEditorAction } from "@/modules/admin/shared/admin-content-editor-formatting";

describe("admin content editor formatting", () => {
  it("wraps markdown selections with bold markers and keeps the inner text selected", () => {
    const result = applyAdminContentEditorAction({
      action: "bold",
      mode: "markdown",
      value: "Plan travel",
      selectionStart: 5,
      selectionEnd: 11
    });

    expect(result).toEqual({
      value: "Plan **travel**",
      selectionStart: 7,
      selectionEnd: 13
    });
  });

  it("adds markdown bullets to each selected line", () => {
    const result = applyAdminContentEditorAction({
      action: "bulletList",
      mode: "markdown",
      value: "Alpha\nBeta",
      selectionStart: 0,
      selectionEnd: "Alpha\nBeta".length
    });

    expect(result).toEqual({
      value: "- Alpha\n- Beta",
      selectionStart: 0,
      selectionEnd: 14
    });
  });

  it("inserts an mrkdwn link and selects the url placeholder when the selection is a label", () => {
    const result = applyAdminContentEditorAction({
      action: "link",
      mode: "mrkdwn",
      value: "Deck",
      selectionStart: 0,
      selectionEnd: 4
    });

    expect(result).toEqual({
      value: "<https://example.com|Deck>",
      selectionStart: 1,
      selectionEnd: 20
    });
  });

  it("inserts an mrkdwn mention placeholder when there is no selection", () => {
    const result = applyAdminContentEditorAction({
      action: "mention",
      mode: "mrkdwn",
      value: "Ping ",
      selectionStart: 5,
      selectionEnd: 5
    });

    expect(result).toEqual({
      value: "Ping @team_handle",
      selectionStart: 6,
      selectionEnd: 17
    });
  });
});
