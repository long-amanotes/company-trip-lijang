import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AdminConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  variant?: "danger" | "warning" | "default";
}

const confirmVariants = {
  danger: "bg-red-600 hover:bg-red-700 text-foreground",
  warning: "bg-amber-600 hover:bg-amber-700 text-foreground",
  default: "bg-primary text-primary-foreground hover:bg-primary/90",
};

export function AdminConfirmDialog({
  open,
  onConfirm,
  onCancel,
  title,
  description,
  confirmLabel = "Confirm",
  variant = "default",
}: AdminConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[1300] bg-background/84"
            onClick={onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed left-1/2 top-1/2 z-[1300] w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl border border-border/70 bg-background p-5 shadow-2xl"
          >
            <h3 className="font-display text-base font-bold text-foreground">{title}</h3>
            {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-lg px-3.5 py-2 text-xs font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={cn("rounded-lg px-3.5 py-2 text-xs font-semibold", confirmVariants[variant])}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
