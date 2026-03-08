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
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-600" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-8 w-48 rounded-lg border border-white/[0.06] bg-white/[0.03] pl-8 pr-3 text-xs text-slate-300 outline-none placeholder:text-slate-600 focus:border-white/15"
        />
        {searchValue && (
          <button
            type="button"
            onClick={() => onSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {filters.map((filter) => (
        <select
          key={filter.key}
          value={activeFilters[filter.key] || ""}
          onChange={(e) => onFilterChange?.(filter.key, e.target.value)}
          className={cn(
            "h-8 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 text-xs text-slate-400 outline-none",
            "focus:border-white/15 [&>option]:bg-slate-900 [&>option]:text-slate-200"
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
  );
}
