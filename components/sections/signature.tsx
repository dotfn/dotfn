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
      className="surface-grid-subtle relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material px-4 py-4 sm:px-8 sm:py-8"
    >
      {/* Top architectural drafting callout line */}
      <div
        aria-hidden="true"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] pb-3 font-[family-name:var(--font-sans)] text-xs font-medium tabular-nums text-[var(--ink-muted)]"
      >
        <span>dotfn · marca</span>
        <span>tracking -3,4 % · Bricolage 800</span>
      </div>

      {/* Giant wordmark (>= 60% container width, >= 640px at 1440) with real drafting dimension lines & end-ticks */}
      <div className="relative py-2 sm:py-6">
        <div
          style={{
            clipPath: isVisible ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
            transition: reducedMotion ? 'none' : 'clip-path 900ms var(--ease-editorial)',
          }}
          className="w-full"
        >
          <svg
            role="img"
            aria-label="dotfn"
            viewBox="0 0 600 248"
            className="block h-auto w-full max-w-[820px] select-none"
          >
            {/* Cap-height & baseline drafting hairlines */}
            <line x1="0" y1="32" x2="540" y2="32" stroke="var(--hairline)" strokeWidth="1" />
            <line x1="0" y1="200" x2="540" y2="200" stroke="var(--hairline)" strokeWidth="1" />

            {/* Signal Emerald dot (diameter 84, anchored to baseline y=200) */}
            <circle cx="62" cy="158" r="42" fill="var(--accent-fill)" />

            {/* Giant fn glyphs in Bricolage Grotesque 800 */}
            <text
              x="128"
              y="200"
              fill="var(--ink-primary)"
              fontSize="232"
              fontWeight="800"
              letterSpacing="-7.8"
              style={{ fontFamily: 'var(--font-display), system-ui, sans-serif' }}
            >
              fn
            </text>

            {/* Horizontal dimension callout: dot diameter with end-ticks */}
            <g aria-hidden="true">
              <line x1="20" y1="222" x2="104" y2="222" stroke="var(--border-strong)" strokeWidth="1" />
              <line x1="20" y1="216" x2="20" y2="228" stroke="var(--border-strong)" strokeWidth="1" />
              <line x1="104" y1="216" x2="104" y2="228" stroke="var(--border-strong)" strokeWidth="1" />
              <text
                x="62"
                y="242"
                textAnchor="middle"
                fill="var(--ink-muted)"
                fontSize="12"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                Ø 0,42 em
              </text>
            </g>

            {/* Vertical dimension callout: f cap height with end-ticks */}
            <g aria-hidden="true">
              <line x1="486" y1="32" x2="486" y2="200" stroke="var(--border-strong)" strokeWidth="1" />
              <line x1="480" y1="32" x2="492" y2="32" stroke="var(--border-strong)" strokeWidth="1" />
              <line x1="480" y1="200" x2="492" y2="200" stroke="var(--border-strong)" strokeWidth="1" />
              <text
                x="500"
                y="120"
                fill="var(--ink-muted)"
                fontSize="12"
                style={{ fontFamily: 'var(--font-mono), monospace' }}
              >
                h 1,00 em
              </text>
            </g>
          </svg>
        </div>
      </div>

      {/* Bottom drafting color & scale specification */}
      <div
        aria-hidden="true"
        className={cn(
          'flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3 font-[family-name:var(--font-mono)] text-xs font-medium tabular-nums text-[var(--ink-muted)]',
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
