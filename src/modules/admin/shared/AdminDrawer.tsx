import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

interface AdminDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width?: string;
}

export function AdminDrawer({ open, onClose, title, children, width = "w-[420px]" }: AdminDrawerProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) {
      document.addEventListener("keydown", handler);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/72 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className={`fixed right-0 top-0 z-40 h-full ${width} border-l border-border/70 bg-background/98 shadow-[0_32px_90px_rgba(15,23,42,0.18)]`}
          >
            <div className="flex h-16 items-center justify-between border-b border-border/70 px-5">
              <div>
                <p className="typography-label text-muted-foreground/80">Edit surface</p>
                <h3 className="text-base font-semibold text-foreground">{title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-transparent p-2 text-muted-foreground hover:border-border/70 hover:bg-accent/60 hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="custom-scrollbar h-[calc(100%-4rem)] overflow-y-auto p-5">
              {children}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
