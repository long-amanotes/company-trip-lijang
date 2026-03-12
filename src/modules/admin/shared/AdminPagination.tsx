import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const DEFAULT_PAGE_SIZE = 10;

export interface AdminPaginationProps {
  /** Total number of items */
  totalCount: number;
  /** Current 1-based page */
  page: number;
  /** Items per page (default 10) */
  pageSize?: number;
  /** Called with next page (1-based) */
  onPageChange: (page: number) => void;
  /** Optional i18n: "Showing X–Y of Z" - pass a function (start, end, total) => string */
  label?: (start: number, end: number, total: number) => string;
}

export function AdminPagination({
  totalCount,
  page,
  pageSize = DEFAULT_PAGE_SIZE,
  onPageChange,
  label,
}: AdminPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalCount);

  const labelText =
    label?.(start, end, totalCount) ??
    (totalCount === 0 ? "0 items" : `Showing ${start}–${end} of ${totalCount}`);

  const canPrev = safePage > 1;
  const canNext = safePage < totalPages;

  // Show at most 5 page numbers: first, ... middle ..., last
  const pageNumbers: number[] = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pageNumbers.push(i);
  } else {
    pageNumbers.push(1);
    const low = Math.max(2, safePage - 1);
    const high = Math.min(totalPages - 1, safePage + 1);
    if (low > 2) pageNumbers.push(-1); // ellipsis
    for (let i = low; i <= high; i++) {
      if (!pageNumbers.includes(i)) pageNumbers.push(i);
    }
    if (high < totalPages - 1) pageNumbers.push(-2); // ellipsis
    if (totalPages > 1) pageNumbers.push(totalPages);
  }

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[1.3rem] border border-border/70 bg-card/65 px-4 py-3">
      <span className="text-xs text-muted-foreground">{labelText}</span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange(safePage - 1)}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors",
            canPrev ? "hover:bg-accent/70 hover:text-foreground" : "cursor-not-allowed opacity-50",
          )}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pageNumbers.map((n) =>
          n < 0 ? (
            <span key={n} className="px-1 text-muted-foreground/80">
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => onPageChange(n)}
              className={cn(
                "flex h-8 min-w-[2rem] items-center justify-center rounded-xl px-2 text-xs font-medium transition-colors",
                n === safePage
                  ? "border border-border/70 bg-background/90 text-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent/70 hover:text-foreground",
              )}
            >
              {n}
            </button>
          ),
        )}
        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange(safePage + 1)}
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors",
            canNext ? "hover:bg-accent/70 hover:text-foreground" : "cursor-not-allowed opacity-50",
          )}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export const ADMIN_PAGE_SIZE = DEFAULT_PAGE_SIZE;
