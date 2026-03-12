import type * as React from "react";
import { AtSign, Bold, Heading2, Italic, Link2, List, ListOrdered, Quote } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  applyAdminContentEditorAction,
  type AdminContentEditorAction,
  type AdminContentEditorMode
} from "@/modules/admin/shared/admin-content-editor-formatting";

interface AdminContentEditorToolbarProps {
  mode: AdminContentEditorMode;
  onChange: (nextValue: string) => void;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  value: string;
}

type ToolbarActionConfig = {
  action: AdminContentEditorAction;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
};

const TOOLBAR_GROUPS: Record<AdminContentEditorMode, ToolbarActionConfig[][]> = {
  markdown: [
    [
      { action: "heading", label: "Heading", icon: Heading2, hint: "Insert an H2 heading" },
      { action: "bold", label: "Bold", icon: Bold, hint: "Wrap selection in **bold**" },
      { action: "italic", label: "Italic", icon: Italic, hint: "Wrap selection in *italic*" },
      { action: "link", label: "Link", icon: Link2, hint: "Insert [label](url)" }
    ],
    [
      { action: "bulletList", label: "Bullets", icon: List, hint: "Prefix selected lines with -" },
      { action: "numberedList", label: "Numbered", icon: ListOrdered, hint: "Prefix selected lines with numbers" },
      { action: "quote", label: "Quote", icon: Quote, hint: "Prefix selected lines with >" }
    ]
  ],
  mrkdwn: [
    [
      { action: "bold", label: "Bold", icon: Bold, hint: "Wrap selection in *bold*" },
      { action: "italic", label: "Italic", icon: Italic, hint: "Wrap selection in _italic_" },
      { action: "link", label: "Link", icon: Link2, hint: "Insert <url|label>" },
      { action: "mention", label: "Mention", icon: AtSign, hint: "Insert an @handle" }
    ],
    [
      { action: "bulletList", label: "Bullets", icon: List, hint: "Prefix selected lines with bullets" },
      { action: "numberedList", label: "Numbered", icon: ListOrdered, hint: "Prefix selected lines with numbers" },
      { action: "quote", label: "Quote", icon: Quote, hint: "Prefix selected lines with >" }
    ]
  ]
};

const TOOLBAR_HELP_TEXT: Record<AdminContentEditorMode, string> = {
  markdown: "Applies Markdown syntax to the current selection or inserts a starter template.",
  mrkdwn: "Applies Slack-style mrkdwn to the current selection and can insert @handles or link syntax."
};

function restoreSelection(textareaRef: React.RefObject<HTMLTextAreaElement>, selectionStart: number, selectionEnd: number) {
  const focusTextarea = () => {
    const node = textareaRef.current;
    if (!node) {
      return;
    }

    node.focus();
    node.setSelectionRange(selectionStart, selectionEnd);
  };

  if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
    window.requestAnimationFrame(focusTextarea);
    return;
  }

  setTimeout(focusTextarea, 0);
}

export function AdminContentEditorToolbar({
  mode,
  onChange,
  textareaRef,
  value
}: AdminContentEditorToolbarProps) {
  return (
    <div className="rounded-[1.1rem] border border-border bg-card/80 p-2.5">
      <div className="flex flex-wrap gap-2">
        {TOOLBAR_GROUPS[mode].map((group, groupIndex) => (
          <div key={`${mode}-${groupIndex}`} className="flex flex-wrap items-center gap-1 rounded-xl border border-border bg-accent/70 p-1">
            {group.map((item) => {
              const Icon = item.icon;

              return (
                <Button
                  key={item.action}
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1.5 px-2.5 text-xs"
                  title={item.hint}
                  aria-label={item.label}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    const textarea = textareaRef.current;
                    if (!textarea) {
                      return;
                    }

                    const result = applyAdminContentEditorAction({
                      action: item.action,
                      mode,
                      value,
                      selectionStart: textarea.selectionStart ?? value.length,
                      selectionEnd: textarea.selectionEnd ?? value.length
                    });

                    onChange(result.value);
                    restoreSelection(textareaRef, result.selectionStart, result.selectionEnd);
                  }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </Button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="mt-2 typography-metadata text-muted-foreground">{TOOLBAR_HELP_TEXT[mode]}</p>
    </div>
  );
}
