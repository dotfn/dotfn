'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';
import { m, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { cn } from '@/lib/cn';

const SPRING = { stiffness: 260, damping: 20, mass: 0.5 } as const;

interface MagneticProps {
  children: ReactNode;
  className?: string;
  /** Maximum pull distance in pixels along X and Y (kept subtle for precision). */
  strength?: number;
}

/**
 * Tactile magnetic pull for primary CTAs on fine pointers (mouse/trackpad).
 * Automatically inert on touch pointers and under `prefers-reduced-motion: reduce`.
 * Keeps identical DOM structure across SSR and client hydration.
 */
export function Magnetic({ children, className, strength = 6 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING);
  const y = useSpring(rawY, SPRING);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType !== 'mouse') return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const relX = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(Math.max(-1, Math.min(1, relX)) * strength);
    rawY.set(Math.max(-1, Math.min(1, relY)) * strength);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn('inline-flex', className)}
    >
      <m.div style={reduced ? undefined : { x, y }} className="inline-flex">
        {children}
      </m.div>
    </div>
  );
}
