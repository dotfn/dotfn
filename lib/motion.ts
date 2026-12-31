export const MOTION_DUR = {
  instant: 0.1,
  micro: 0.16,
  base: 0.26,
  layout: 0.38,
  editorial: 0.44,
} as const;

export const MOTION_EASE = {
  out: [0.22, 1, 0.36, 1] as const,
  editorial: [0.2, 0.9, 0.3, 1] as const,
  tactile: [0.3, 0.7, 0.3, 1] as const,
};

export const MOTION_SPRING = {
  snap: { type: 'spring' as const, stiffness: 420, damping: 36, mass: 0.9 },
  lift: { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.72 },
  drift: { type: 'spring' as const, stiffness: 130, damping: 24, mass: 0.75 },
} as const;

export const GSAP_ENTER = { y: 16, opacity: 0, duration: 0.6, ease: 'power3.out' } as const;
export const GSAP_STAGGER = 0.06;

/** Touch screens (phones, tablets): native momentum scrolling, no Lenis. */
export function isTouchViewport(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
}

/**
 * Section entrance, per device. On touch a momentum fling outruns a late trigger and the
 * visitor sees blank space that fades in after the fact, so content starts arriving the
 * moment it enters the viewport, with a shorter, smaller move.
 */
export function enterFrom() {
  return isTouchViewport()
    ? ({ y: 10, opacity: 0, duration: 0.45, ease: 'power2.out' } as const)
    : GSAP_ENTER;
}

export function enterStart(): string {
  return isTouchViewport() ? 'top bottom' : 'top 86%';
}

let stableVh = 0;
let stableVhWidth = 0;

/**
 * Viewport height that ignores the mobile address bar showing and hiding (`100svh`), so
 * scroll-linked math does not jump mid-scroll. Re-measured when the width changes
 * (rotation), cached otherwise.
 */
export function stableViewportHeight(): number {
  if (typeof window === 'undefined') return 800;
  if (stableVh && stableVhWidth === window.innerWidth) return stableVh;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  stableVh = probe.offsetHeight || window.innerHeight;
  probe.remove();
  stableVhWidth = window.innerWidth;
  return stableVh;
}

/**
 * Notifies Lenis smooth scroll and GSAP ScrollTrigger after a layout-changing
 * transition (accordion, expandable grid) finishes animating.
 */
export function notifyLayoutSettled() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('dotfn:layout-change'));
  }
}
