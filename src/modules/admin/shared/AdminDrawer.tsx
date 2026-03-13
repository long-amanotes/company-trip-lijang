import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AdminDrawerProps {
  children: ReactNode;
  contentClassName?: string;
  description?: string;
  dismissBehavior?: "escape" | "overlay";
  footerActions?: ReactNode;
  headerActions?: ReactNode;
  open: boolean;
  onClose: () => void;
  size?: "compact" | "default" | "workspace";
  title: string;
  variant?: "edit" | "detail";
}

const SIZE_CLASSES: Record<NonNullable<AdminDrawerProps["size"]>, string> = {
  compact: "sm:w-[min(92vw,34rem)] sm:max-w-[34rem]",
  default: "sm:w-[min(94vw,46rem)] sm:max-w-[46rem]",
  workspace: "sm:w-[min(92vw,73.75rem)] sm:max-w-[73.75rem]",
};

function getFocusableElements(container: HTMLElement | null) {
  if (!container) {
    return [];
  }

  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !element.hasAttribute("disabled") && element.getAttribute("aria-hidden") !== "true");
}

export function AdminDrawer({
  children,
  contentClassName,
  description,
  dismissBehavior,
  footerActions,
  headerActions,
  open,
  onClose,
  size = "default",
  title,
  variant = "edit",
}: AdminDrawerProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const resolvedDismissBehavior = dismissBehavior ?? "overlay";
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const surfaceLabel = useMemo(() => (variant === "detail" ? "Detail view" : "Edit surface"), [variant]);

  useEffect(() => {
    if (!open) {
      return;
    }

    previousActiveElementRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusInitialElement = () => {
      const focusable = getFocusableElements(dialogRef.current);
      const nextTarget = focusable[0] ?? dialogRef.current;
      nextTarget?.focus();
    };

    const focusFrame = window.requestAnimationFrame(focusInitialElement);

    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusable = getFocusableElements(dialogRef.current);
      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (event.shiftKey) {
        if (!activeElement || activeElement === first) {
          event.preventDefault();
          last.focus();
        }
        return;
      }

      if (activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handler);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = previousOverflow;
      previousActiveElementRef.current?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            data-testid="admin-drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1200] bg-background/72 backdrop-blur-0 sm:backdrop-blur-md"
            onClick={resolvedDismissBehavior === "overlay" ? onClose : undefined}
          />
          <div className="pointer-events-none fixed inset-0 z-[1200] flex items-end justify-center sm:items-center sm:p-4 lg:p-6">
            <motion.div
              data-testid="admin-drawer-panel"
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={description ? descriptionId : undefined}
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.98, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 24 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={cn(
                "pointer-events-auto flex h-[var(--app-dvh)] max-h-[var(--app-dvh)] w-full flex-col overflow-hidden border border-border/70 bg-background/98 shadow-[0_20px_56px_rgba(15,23,42,0.14)]",
                "sm:h-auto sm:max-h-[90vh] sm:rounded-[2rem]",
                SIZE_CLASSES[size],
                size === "workspace" && "sm:max-h-[94vh]",
              )}
            >
              <div className="flex items-start justify-between gap-4 border-b border-border/70 px-5 py-4">
                <div className="min-w-0">
                  <p className="typography-label text-muted-foreground/80">{surfaceLabel}</p>
                  <h3 id={titleId} className="mt-1 text-lg font-semibold text-foreground">
                    {title}
                  </h3>
                  {description && (
                    <p id={descriptionId} className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                      {description}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {headerActions}
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="rounded-xl border border-transparent p-2 text-muted-foreground hover:border-border/70 hover:bg-accent/60 hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className={cn("custom-scrollbar flex-1 overflow-y-auto p-5", contentClassName)}>
                {children}
              </div>
              {footerActions && (
                <div className="border-t border-border/70 bg-background/98 px-5 py-4">
                  <div className="flex flex-wrap items-center justify-end gap-2">{footerActions}</div>
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
