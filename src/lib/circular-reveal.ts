export interface CircularRevealOrigin {
  x: number;
  y: number;
  duration?: number;
  easing?: string;
}

export function isViewTransitionsSupported(): boolean {
  return typeof document !== "undefined" && "startViewTransition" in document;
}

function getDefaultOrigin(): CircularRevealOrigin {
  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };
}

export async function withCircularReveal(
  applyChange: () => void,
  origin?: CircularRevealOrigin
): Promise<void> {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targetOrigin = origin ?? getDefaultOrigin();
  const { x, y, duration = 500, easing = "ease-in-out" } = targetOrigin;

  if (reduceMotion || !isViewTransitionsSupported()) {
    applyChange();
    return;
  }

  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = document.startViewTransition(() => {
    applyChange();
  });

  try {
    await transition.ready;

    document.documentElement.animate(
      {
        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`],
      },
      {
        duration,
        easing,
        pseudoElement: "::view-transition-new(root)",
      }
    );

    await transition.finished;
  } catch {}
}
