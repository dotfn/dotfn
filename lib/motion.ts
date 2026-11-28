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
  snappy: { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.85 },
  tactile: { type: 'spring' as const, stiffness: 320, damping: 28, mass: 0.75 },
  deck: { type: 'spring' as const, stiffness: 200, damping: 26, mass: 0.95 },
};

/**
 * Notifies Lenis smooth scroll and GSAP ScrollTrigger after a layout-changing
 * transition (accordion, expandable grid) finishes animating.
 */
export function notifyLayoutSettled() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('dotfn:layout-change'));
  }
}
