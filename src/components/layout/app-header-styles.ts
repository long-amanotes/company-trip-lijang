import { cn } from "@/lib/utils";

export function getHeaderShellClasses(scrolled: boolean) {
  return cn(
    "fixed inset-x-0 z-40 mx-auto transition-all duration-500 ease-out",
    scrolled
      ? "top-3 w-[calc(100%-1.25rem)] max-w-5xl rounded-[1.35rem] border border-white/60 bg-white/72 shadow-[0_18px_50px_rgba(15,23,42,0.14)] backdrop-blur-xl"
      : "top-0 w-full rounded-none border-b border-white/60 bg-white/55 shadow-none backdrop-blur-lg"
  );
}

export function getHeaderInnerClasses(scrolled: boolean) {
  return cn(
    "mx-auto flex h-16 items-center justify-between gap-3 px-4 transition-all duration-500 md:px-6",
    scrolled ? "max-w-5xl" : "max-w-7xl md:px-8"
  );
}

export function getDesktopNavLinkClasses(active: boolean, showLabel: boolean) {
  return cn(
    "inline-flex items-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-all duration-300 ease-out",
    active
      ? "bg-amanotes-gradient px-3 py-2 text-white shadow-[0_8px_20px_rgba(108,43,255,0.2)]"
      : showLabel
        ? "px-3 py-2 text-slate-700 hover:bg-white/80"
        : "p-2 text-slate-700 hover:bg-white/80"
  );
}
