'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Giant open-canvas dotfn wordmark directly on the footer surface (zero outer box/grid).
 * Matches dotphin.vercel.app proportions: small centered monochrome dot + "fn" in Urbanist 600.
 */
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
      className="border-b border-[var(--hairline)] pb-6 sm:pb-8"
    >
      <div
        style={{
          clipPath: isVisible ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)',
          transition: reducedMotion ? 'none' : 'clip-path 800ms var(--ease-editorial)',
        }}
        className="w-full"
      >
        <svg
          role="img"
          aria-label="dotfn"
          viewBox="0 0 360 180"
          className="block h-auto w-full max-w-[260px] select-none sm:max-w-[360px]"
        >
          {/* Monochrome small dot optically centered on fn, exact dotphin proportions */}
          <circle cx="32" cy="108" r="24" fill="var(--ink-primary)" />

          <text
            x="78"
            y="148"
            fill="var(--ink-primary)"
            fontSize="156"
            fontWeight="600"
            letterSpacing="-1.2"
            style={{ fontFamily: 'var(--font-sans), ui-sans-serif, system-ui, sans-serif' }}
          >
            fn
          </text>
        </svg>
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
