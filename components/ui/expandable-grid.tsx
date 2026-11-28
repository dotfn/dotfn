'use client';

import { useSyncExternalStore, type ReactNode } from 'react';
import { AnimatePresence, m } from 'motion/react';
import { MOTION_DUR, MOTION_EASE, notifyLayoutSettled } from '@/lib/motion';

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface ExpandableGridProps {
  id?: string;
  open: boolean;
  children: ReactNode;
  className?: string;
  onSettled?: (open: boolean) => void;
}

/**
 * Smooth height-animated disclosure container for expandable project grids and accordions.
 * Animates height: 0 <-> auto without downstream jumps and refreshes Lenis + ScrollTrigger
 * once the transition settles. Under prefers-reduced-motion: short opacity crossfade only.
 */
export function ExpandableGrid({
  id,
  open,
  children,
  className,
  onSettled,
}: ExpandableGridProps) {
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);

  return (
    <AnimatePresence
      initial={false}
      onExitComplete={() => {
        notifyLayoutSettled();
        onSettled?.(false);
      }}
    >
      {open ? (
        <m.div
          key="expandable-content"
          id={id}
          initial={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
          transition={
            reducedMotion
              ? { duration: 0.14, ease: 'easeOut' }
              : {
                  height: { duration: MOTION_DUR.editorial, ease: MOTION_EASE.out },
                  opacity: { duration: MOTION_DUR.base, ease: MOTION_EASE.out },
                }
          }
          onAnimationComplete={() => {
            notifyLayoutSettled();
            onSettled?.(true);
          }}
          className={className ? `overflow-hidden ${className}` : 'overflow-hidden'}
        >
          {children}
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}

export interface ExpandableItemProps {
  index: number;
  children: ReactNode;
  className?: string;
}

/**
 * Staggered entrance wrapper for cards revealed inside ExpandableGrid:
 * fade + gentle translateY/scale + subtle blur-to-sharp, clamped to a short
 * opacity fade under prefers-reduced-motion.
 */
export function ExpandableItem({ index, children, className }: ExpandableItemProps) {
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);

  return (
    <m.div
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: 18, scale: 0.985, filter: 'blur(6px)' }
      }
      animate={
        reducedMotion
          ? { opacity: 1 }
          : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
      }
      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.99 }}
      transition={
        reducedMotion
          ? { duration: 0.12, ease: 'easeOut' }
          : {
              duration: MOTION_DUR.layout,
              delay: index * 0.07,
              ease: MOTION_EASE.out,
            }
      }
      className={className}
    >
      {children}
    </m.div>
  );
}
