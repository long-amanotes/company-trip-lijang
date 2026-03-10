import { cn } from "@/lib/utils";

export function getHeaderShellClasses(scrolled: boolean) {
  return cn(
    "fixed inset-x-0 z-40 mx-auto transition-all duration-500 ease-out",
    scrolled
      ? "top-2 w-[calc(100%-1rem)] max-w-7xl px-2 sm:top-3 sm:w-[calc(100%-1.5rem)] sm:px-3"
      : "top-0 w-full px-0"
  );
}

export function getHeaderInnerClasses(scrolled: boolean) {
  return cn(
    "trip-glass-nav mx-auto flex h-14 items-center justify-between gap-2 px-3 transition-all duration-500 sm:h-16 sm:gap-3 sm:px-4 md:px-6",
    scrolled
      ? "max-w-7xl rounded-[1.25rem] border border-white/10 px-3 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:rounded-full sm:px-5"
      : "max-w-full rounded-none border-x-0 border-b border-t-0 px-3 sm:px-4 md:px-8"
  );
}

export function getDesktopNavLinkClasses(active: boolean, showLabel: boolean, scrolled: boolean) {
  return cn(
    "inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold tracking-[0.08em] uppercase transition-all duration-300 ease-out",
    scrolled
      ? active
        ? "rounded-full px-3 py-2 text-primary"
        : showLabel
          ? "rounded-full px-3 py-2 text-slate-400 hover:text-white"
          : "rounded-full p-2 text-slate-400 hover:text-white"
      : active
        ? "border-b-2 border-primary px-1 py-2 text-primary"
        : "border-b-2 border-transparent px-1 py-2 text-slate-400 hover:text-white"
  );
}

export function getHeaderSearchClasses(scrolled: boolean) {
  return cn(
    "transition-all duration-300 ease-out",
    scrolled ? "w-0 overflow-hidden opacity-0 xl:w-0" : "w-48 opacity-100 xl:w-56"
  );
}

export function getHeaderActionButtonClasses() {
  return cn(
    "inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-slate-400 transition-colors hover:text-white hover:bg-white/[0.06]"
  );
}
