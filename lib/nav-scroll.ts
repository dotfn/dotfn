// "This navigation places the scroll itself": the language switch restores the reader's spot
// and browser back/forward restores the entry's saved position, so SmoothScroll must not jump
// to the top on the route change. Both the outgoing and incoming trees may run their route
// effects (a root layout remount), so it is a short time window, not a one-shot flag.

const WINDOW_MS = 1500;
let keptAt = -Infinity;
let target: number | null = null;

/** Marks the navigation as scroll-owning; `y` is where it put (or will put) the reader. */
export function keepScrollPosition(y: number | null = null): void {
  keptAt = performance.now();
  // Without a position the navigation is just starting: forget the previous target.
  target = y;
}

export function isScrollPositionKept(): boolean {
  return performance.now() - keptAt < WINDOW_MS;
}

/**
 * The position a kept navigation settled on. ScrollTrigger.refresh() (run right after the
 * route change) can shift the scroll by its pin spacing; SmoothScroll puts it back here in the
 * same frame, so the shift is never painted.
 */
export function keptScrollTarget(): number | null {
  return isScrollPositionKept() ? target : null;
}
