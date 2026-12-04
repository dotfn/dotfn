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

/**
 * Notifies Lenis smooth scroll and GSAP ScrollTrigger after a layout-changing
 * transition (accordion, expandable grid) finishes animating.
 */
export function notifyLayoutSettled() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('dotfn:layout-change'));
  }
}
