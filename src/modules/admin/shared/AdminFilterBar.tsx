import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterOption {
  label: string;
  value: string;
}

interface FilterConfig {
  key: string;
  label: string;
  options: FilterOption[];
}

interface AdminFilterBarProps {
  searchValue: string;
  onSearch: (value: string) => void;
  searchPlaceholder?: string;
  filters?: FilterConfig[];
  activeFilters?: Record<string, string>;
  onFilterChange?: (key: string, value: string) => void;
}

export function AdminFilterBar({
  searchValue,
  onSearch,
  searchPlaceholder = "Search...",
  filters = [],
  activeFilters = {},
  onFilterChange,
}: AdminFilterBarProps) {
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-[1.5rem] border border-border/70 bg-card/65 p-3 shadow-sm lg:flex-row lg:items-center lg:justify-between">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/80" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-10 w-full rounded-xl border border-border/70 bg-background/90 pl-8 pr-8 text-sm text-foreground/90 outline-none placeholder:text-muted-foreground/80 focus:border-border"
        />
        {searchValue && (
          <button
            type="button"
            onClick={() => onSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/80 hover:text-muted-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {filters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => (
            <select
              key={filter.key}
              value={activeFilters[filter.key] || ""}
              onChange={(e) => onFilterChange?.(filter.key, e.target.value)}
              className={cn(
                "h-10 rounded-xl border border-border/70 bg-background/90 px-3 text-sm text-foreground/85 outline-none",
                "focus:border-border [&>option]:bg-background [&>option]:text-foreground/90"
              )}
            >
              <option value="">{filter.label}</option>
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ))}
        </div>
      )}
    </div>
  );
}
