'use client';

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
  type TransitionEvent,
} from 'react';
import { m } from 'motion/react';
import { cn } from '@/lib/cn';
import { MOTION_DUR, MOTION_EASE, notifyLayoutSettled } from '@/lib/motion';

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const ExpandableGridContext = createContext<boolean>(true);

export interface ExpandableGridProps {
  id?: string;
  open: boolean;
  children: ReactNode;
  className?: string;
  onSettled?: (open: boolean) => void;
}

/**
 * Smooth grid-template-rows disclosure container that stays mounted in the DOM
 * so aria-controls always resolves to a live element. Uses inert + aria-hidden
 * while collapsed and notifies Lenis + ScrollTrigger once the layout settles.
 */
export function ExpandableGrid({
  id,
  open,
  children,
  className,
  onSettled,
}: ExpandableGridProps) {
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const prevOpenRef = useRef(open);
  const settledRef = useRef(true);
  const timerRef = useRef<number | null>(null);
  const onSettledRef = useRef(onSettled);

  useEffect(() => {
    onSettledRef.current = onSettled;
  }, [onSettled]);

  const flushSettled = (nextOpen: boolean) => {
    if (settledRef.current) return;
    settledRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    notifyLayoutSettled();
    onSettledRef.current?.(nextOpen);
  };

  useEffect(() => {
    if (prevOpenRef.current === open) return;
    prevOpenRef.current = open;
    settledRef.current = false;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    const delayMs = reducedMotion ? 20 : 460;
    timerRef.current = window.setTimeout(() => {
      flushSettled(open);
    }, delayMs);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [open, reducedMotion]);

  const handleTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'grid-template-rows') {
      return;
    }
    flushSettled(open);
  };

  return (
    <div
      id={id}
      data-open={open ? 'true' : 'false'}
      aria-hidden={!open}
      inert={!open}
      onTransitionEnd={handleTransitionEnd}
      className={cn('disclosure-body', className)}
    >
      <div className="disclosure-inner">
        <ExpandableGridContext.Provider value={open}>
          {children}
        </ExpandableGridContext.Provider>
      </div>
    </div>
  );
}

export interface ExpandableItemProps {
  index: number;
  children: ReactNode;
  className?: string;
}

/**
 * Staggered entrance wrapper for cards revealed inside ExpandableGrid.
 * Respects grid open state and clamps to an opacity fade under reduced motion.
 */
export function ExpandableItem({ index, children, className }: ExpandableItemProps) {
  const open = useContext(ExpandableGridContext);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);

  return (
    <m.div
      initial={false}
      animate={
        reducedMotion
          ? { opacity: open ? 1 : 0 }
          : open
            ? { opacity: 1, y: 0 }
            : { opacity: 0, y: 12 }
      }
      transition={
        reducedMotion
          ? { duration: 0.12, ease: 'easeOut' }
          : {
              duration: MOTION_DUR.layout,
              delay: open ? index * 0.06 : 0,
              ease: MOTION_EASE.out,
            }
      }
      className={className}
    >
      {children}
    </m.div>
  );
}
