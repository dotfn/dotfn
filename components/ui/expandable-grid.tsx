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

const ExpandableGridContext = createContext<{ open: boolean; peek: boolean }>({
  open: true,
  peek: false,
});

export interface ExpandableGridProps {
  id?: string;
  open: boolean;
  /** Optional collapsed preview height (px) for Akila-style peeking cards under a canvas fade. */
  peekHeight?: number;
  children: ReactNode;
  className?: string;
  onSettled?: (open: boolean) => void;
}

/**
 * Smooth disclosure container that stays mounted in the DOM so aria-controls always
 * resolves to a live element. Uses inert + aria-hidden while collapsed (including when
 * peeking visually under a fade veil) and notifies Lenis + ScrollTrigger once settled.
 */
export function ExpandableGrid({
  id,
  open,
  peekHeight,
  children,
  className,
  onSettled,
}: ExpandableGridProps) {
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const prevOpenRef = useRef(open);
  const settledRef = useRef(true);
  const timerRef = useRef<number | null>(null);
  const onSettledRef = useRef(onSettled);
  const hasPeek = typeof peekHeight === 'number' && peekHeight > 0;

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

    const delayMs = reducedMotion ? 20 : 480;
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

  if (hasPeek) {
    return (
      <m.div
        id={id}
        data-open={open ? 'true' : 'false'}
        aria-hidden={!open}
        inert={!open}
        initial={false}
        animate={{ height: open ? 'auto' : peekHeight }}
        transition={
          reducedMotion
            ? { duration: 0.12, ease: 'easeOut' }
            : { duration: MOTION_DUR.editorial, ease: MOTION_EASE.editorial }
        }
        onAnimationComplete={() => flushSettled(open)}
        className={cn(
          'overflow-hidden',
          !open && 'pointer-events-none select-none',
          className,
        )}
      >
        <ExpandableGridContext.Provider value={{ open, peek: true }}>
          {children}
        </ExpandableGridContext.Provider>
      </m.div>
    );
  }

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
        <ExpandableGridContext.Provider value={{ open, peek: false }}>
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
 * Keeps cards visibly rendered when ExpandableGrid is in peek mode so the next row
 * genuinely emerges under the canvas-fade veil.
 */
export function ExpandableItem({ index, children, className }: ExpandableItemProps) {
  const { open, peek } = useContext(ExpandableGridContext);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);

  if (peek) {
    return <div className={className}>{children}</div>;
  }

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
