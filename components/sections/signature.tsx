'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { cn } from '@/lib/cn';

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function FooterSignature() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const isVisible = reducedMotion || revealed;

  return (
    <div
      ref={containerRef}
      className="surface-grid-subtle relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material px-5 py-6 sm:px-8 sm:py-8"
    >
      {/* Top architectural drafting callout line */}
      <div
        aria-hidden="true"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] pb-3 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[var(--ink-muted)]"
      >
        <span>dotfn · marca</span>
        <span className="flex flex-wrap items-center gap-4">
          <span>tracking −3,4 %</span>
          <span>45°</span>
        </span>
      </div>

      {/* Giant wordmark revealed via clip-path (static under prefers-reduced-motion) */}
      <div className="relative py-4 sm:py-6">
        <div
          style={{
            clipPath: isVisible ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
            transition: reducedMotion ? 'none' : 'clip-path 900ms var(--ease-editorial)',
          }}
          className="flex items-baseline justify-between"
        >
          <p
            aria-label="dotfn"
            className="inline-flex items-baseline gap-3 font-[family-name:var(--font-display)] text-[clamp(4.5rem,20vw,15rem)] font-extrabold leading-[0.86] tracking-[-0.034em] text-[var(--ink-primary)] select-none sm:gap-5"
          >
            <span
              aria-hidden="true"
              className="inline-block h-[0.42em] w-[0.42em] shrink-0 rounded-full bg-[var(--accent-fill)]"
            />
            <span>fn</span>
          </p>

          <span
            aria-hidden="true"
            className="hidden self-end pb-2 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[var(--ink-muted)] md:inline-block"
          >
            Bricolage 800
          </span>
        </div>
      </div>

      {/* Bottom drafting color & scale specification */}
      <div
        aria-hidden="true"
        className={cn(
          'flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 font-[family-name:var(--font-mono)] text-xs tabular-nums text-[var(--ink-muted)]',
        )}
      >
        <span>oklch(0.51 0.135 158)</span>
        <span>Mar del Plata · 38°S 57°O</span>
      </div>
    </div>
  );
}

export function LocalArgentinaClock() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());

    const initId = window.setTimeout(() => setTime(format()), 0);
    const id = window.setInterval(() => setTime(format()), 30_000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(id);
    };
  }, []);

  if (!time) return null;

  return <span className="tabular-nums">· {time} ART</span>;
}
