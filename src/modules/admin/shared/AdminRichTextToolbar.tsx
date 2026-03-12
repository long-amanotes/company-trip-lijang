import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListChecks,
  ListOrdered,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import type { Editor } from "@tiptap/react";

import { AdminToolbarButton } from "@/modules/admin/shared/AdminToolbarButton";
import { cn } from "@/lib/utils";

interface AdminRichTextToolbarProps {
  compact?: boolean;
  editor: Editor | null;
  onImageAction?: () => void;
}

function ToolbarDivider() {
  return <span className="h-5 w-px bg-border/80" aria-hidden="true" />;
}

function promptForUrl() {
  if (typeof window === "undefined") {
    return "";
  }

  return window.prompt("Enter a URL")?.trim() ?? "";
}

export function AdminRichTextToolbar({
  compact = false,
  editor,
  onImageAction,
}: AdminRichTextToolbarProps) {
  if (!editor) {
    return null;
  }

  const shouldShowLabels = !compact;
  const run = (callback: () => void) => {
    callback();
    editor.commands.focus();
  };

  return (
    <div className={cn("admin-toolbar-strip flex flex-wrap items-center gap-1.5", compact && "gap-1")}>
      <AdminToolbarButton compact={compact} icon={Undo2} label="Undo" onClick={() => run(() => editor.chain().focus().undo().run())} disabled={!editor.can().chain().focus().undo().run()} />
      <AdminToolbarButton compact={compact} icon={Redo2} label="Redo" onClick={() => run(() => editor.chain().focus().redo().run())} disabled={!editor.can().chain().focus().redo().run()} />
      <ToolbarDivider />
      <AdminToolbarButton compact={compact} icon={Heading1} label="H1" showLabel={shouldShowLabels} active={editor.isActive("heading", { level: 1 })} onClick={() => run(() => editor.chain().focus().toggleHeading({ level: 1 }).run())} />
      <AdminToolbarButton compact={compact} icon={Heading2} label="H2" showLabel={shouldShowLabels} active={editor.isActive("heading", { level: 2 })} onClick={() => run(() => editor.chain().focus().toggleHeading({ level: 2 }).run())} />
      <AdminToolbarButton compact={compact} icon={Heading3} label="H3" showLabel={shouldShowLabels} active={editor.isActive("heading", { level: 3 })} onClick={() => run(() => editor.chain().focus().toggleHeading({ level: 3 }).run())} />
      <ToolbarDivider />
      <AdminToolbarButton compact={compact} icon={Bold} label="Bold" active={editor.isActive("bold")} onClick={() => run(() => editor.chain().focus().toggleBold().run())} />
      <AdminToolbarButton compact={compact} icon={Italic} label="Italic" active={editor.isActive("italic")} onClick={() => run(() => editor.chain().focus().toggleItalic().run())} />
      <AdminToolbarButton compact={compact} icon={UnderlineIcon} label="Underline" active={editor.isActive("underline")} onClick={() => run(() => editor.chain().focus().toggleUnderline().run())} />
      <AdminToolbarButton compact={compact} icon={Strikethrough} label="Strike" active={editor.isActive("strike")} onClick={() => run(() => editor.chain().focus().toggleStrike().run())} />
      <ToolbarDivider />
      <AdminToolbarButton compact={compact} icon={List} label="Bullets" active={editor.isActive("bulletList")} onClick={() => run(() => editor.chain().focus().toggleBulletList().run())} />
      <AdminToolbarButton compact={compact} icon={ListOrdered} label="Numbered" active={editor.isActive("orderedList")} onClick={() => run(() => editor.chain().focus().toggleOrderedList().run())} />
      <AdminToolbarButton compact={compact} icon={ListChecks} label="Checklist" active={editor.isActive("taskList")} onClick={() => run(() => editor.chain().focus().toggleTaskList().run())} />
      <AdminToolbarButton compact={compact} icon={Quote} label="Quote" active={editor.isActive("blockquote")} onClick={() => run(() => editor.chain().focus().toggleBlockquote().run())} />
      <ToolbarDivider />
      <AdminToolbarButton compact={compact} icon={AlignLeft} label="Left" active={editor.isActive({ textAlign: "left" })} onClick={() => run(() => editor.chain().focus().setTextAlign("left").run())} />
      <AdminToolbarButton compact={compact} icon={AlignCenter} label="Center" active={editor.isActive({ textAlign: "center" })} onClick={() => run(() => editor.chain().focus().setTextAlign("center").run())} />
      <AdminToolbarButton compact={compact} icon={AlignRight} label="Right" active={editor.isActive({ textAlign: "right" })} onClick={() => run(() => editor.chain().focus().setTextAlign("right").run())} />
      <ToolbarDivider />
      <AdminToolbarButton
        compact={compact}
        icon={Link2}
        label="Link"
        active={editor.isActive("link")}
        onClick={() =>
          run(() => {
            const url = promptForUrl();

            if (!url) {
              editor.chain().focus().unsetLink().run();
              return;
            }

            editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
          })
        }
      />
      {onImageAction && (
        <AdminToolbarButton compact={compact} icon={ImagePlus} label="Media" onClick={onImageAction} />
      )}
      <AdminToolbarButton compact={compact} icon={RemoveFormatting} label="Clear" onClick={() => run(() => editor.chain().focus().clearNodes().unsetAllMarks().run())} />
    </div>
  );
}
