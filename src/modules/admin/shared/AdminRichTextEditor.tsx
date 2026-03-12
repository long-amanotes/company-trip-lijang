import { useDeferredValue, useEffect, useMemo } from "react";
import { EditorContent, useEditor } from "@tiptap/react";

import { AdminRichTextToolbar } from "@/modules/admin/shared/AdminRichTextToolbar";
import {
  createAdminRichTextExtensions,
  type RichTextDocument,
  type RichTextFallbackMode,
  resolveInitialRichTextDocument,
  serializeRichTextBundle,
} from "@/lib/rich-text";
import { cn } from "@/lib/utils";

export interface AdminRichTextEditorChange {
  document: RichTextDocument;
  markdown: string;
  plainText: string;
}

interface AdminRichTextEditorProps {
  className?: string;
  compactToolbar?: boolean;
  fallback?: string | null;
  fallbackMode?: RichTextFallbackMode;
  minHeightClassName?: string;
  onChange: (nextValue: AdminRichTextEditorChange) => void;
  onImageAction?: () => void;
  placeholder?: string;
  value: RichTextDocument | null | undefined;
}

export function AdminRichTextEditor({
  className,
  compactToolbar = false,
  fallback,
  fallbackMode = "plain_text",
  minHeightClassName = "min-h-[280px]",
  onChange,
  onImageAction,
  placeholder,
  value,
}: AdminRichTextEditorProps) {
  const initialDocument = useMemo(
    () => resolveInitialRichTextDocument(value, fallback, fallbackMode),
    [fallback, fallbackMode, value],
  );
  const deferredFallback = useDeferredValue(fallback);
  const editor = useEditor({
    extensions: createAdminRichTextExtensions(),
    content: initialDocument,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: cn("admin-rich-text-editor__content", minHeightClassName),
        "data-placeholder": placeholder ?? "",
      },
    },
    onUpdate: ({ editor: nextEditor }) => {
      const bundle = serializeRichTextBundle(nextEditor.getJSON(), fallbackMode);
      onChange({
        document: bundle.document,
        markdown: bundle.markdown,
        plainText: bundle.plainText,
      });
    },
  });

  useEffect(() => {
    if (!editor) {
      return;
    }

    const nextDocument = resolveInitialRichTextDocument(value, deferredFallback, fallbackMode);

    if (JSON.stringify(editor.getJSON()) !== JSON.stringify(nextDocument)) {
      editor.commands.setContent(nextDocument, {
        emitUpdate: false,
      });
    }
  }, [deferredFallback, editor, fallbackMode, value]);

  return (
    <div className={cn("admin-rich-text-editor", className)}>
      <div className="admin-rich-text-editor__toolbar">
        <AdminRichTextToolbar
          compact={compactToolbar}
          editor={editor}
          onImageAction={onImageAction}
        />
      </div>
      <div className="admin-rich-text-editor__canvas">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
