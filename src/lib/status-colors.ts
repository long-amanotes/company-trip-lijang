const semantic = {
  info: {
    bg: "bg-cyan-100/80",
    text: "text-cyan-900",
    border: "border-cyan-200"
  },
  warning: {
    bg: "bg-amber-100/80",
    text: "text-amber-900",
    border: "border-amber-200"
  },
  critical: {
    bg: "bg-rose-100/80",
    text: "text-rose-900",
    border: "border-rose-200"
  }
} as const;

export type SemanticStatus = keyof typeof semantic;

export function getSemanticStatusColors(status: SemanticStatus) {
  return semantic[status];
}
