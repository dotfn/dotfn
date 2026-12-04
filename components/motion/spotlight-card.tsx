'use client';

import { useRef, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  as?: 'article' | 'div';
}

/**
 * Refined version of dotfn's cursor-tracking card sheen (no `cursor: grabbing` bug,
 * zero React re-renders: writes `--mx`/`--my` CSS variables directly on fine pointers).
 */
export function SpotlightCard({ children, className, as = 'article' }: SpotlightCardProps) {
  const ref = useRef<HTMLElement>(null);

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    el.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  if (as === 'div') {
    return (
      <div
        ref={ref as React.RefObject<HTMLDivElement>}
        onPointerMove={onPointerMove}
        className={cn('spotlight-card', className)}
      >
        {children}
      </div>
    );
  }

  return (
    <article
      ref={ref}
      onPointerMove={onPointerMove}
      className={cn('spotlight-card', className)}
    >
      {children}
    </article>
  );
}
