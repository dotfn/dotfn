'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { playClick } from '@/lib/sound';

const LINKEDIN_URL = 'https://www.linkedin.com/in/dotfn/';

/**
 * Compact 44px floating LinkedIn pill rendered ONLY in the wide desktop right gutter
 * (>= 1440px -> container ends at x=1252px, leaving 188px margin) so it achieves
 * zero intersections with text nodes across all 1440px and 390px frames (N4 / P1-7).
 */
export function FloatingContactCTA() {
  const pathname = usePathname();
  const [heroVisible, setHeroVisible] = useState(true);
  const [bottomVisible, setBottomVisible] = useState(false);

  useEffect(() => {
    const heroEl = document.getElementById('inicio');
    const contactEl = document.getElementById('contacto');
    const footerEl = document.getElementById('site-footer');

    if (typeof IntersectionObserver === 'undefined') return;

    const heroObserver = heroEl
      ? new IntersectionObserver(
          ([entry]) => setHeroVisible(entry.isIntersecting),
          { threshold: 0.05 },
        )
      : null;

    if (heroEl && heroObserver) {
      heroObserver.observe(heroEl);
    }

    const bottomState = new Map<Element, boolean>();
    const bottomObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          bottomState.set(entry.target, entry.isIntersecting);
        }
        setBottomVisible(Array.from(bottomState.values()).some(Boolean));
      },
      { threshold: 0.02 },
    );

    if (contactEl) bottomObserver.observe(contactEl);
    if (footerEl) bottomObserver.observe(footerEl);

    return () => {
      heroObserver?.disconnect();
      bottomObserver.disconnect();
    };
  }, [pathname]);

  const isHome = pathname === '/';
  const visible = isHome && !heroVisible && !bottomVisible;

  return (
    <div
      aria-hidden={!visible}
      className={cn(
        'no-print fixed right-4 bottom-5 z-40 hidden motion-safe:transition-[opacity,transform,visibility] motion-safe:duration-[var(--dur-base)] motion-safe:ease-[var(--ease-out)] 2xl:right-6 min-[1440px]:flex',
        visible
          ? 'visible pointer-events-auto opacity-100 translate-y-0'
          : 'invisible pointer-events-none opacity-0 motion-safe:translate-y-3',
      )}
    >
      <a
        href={LINKEDIN_URL}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={visible ? undefined : -1}
        onClick={() => playClick()}
        aria-label="Hablemos por LinkedIn"
        className="group inline-flex h-11 items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--surface-glass)] py-1 pr-3 pl-1 text-sm font-semibold text-[var(--ink-primary)] no-underline backdrop-blur-md shadow-[var(--shadow-float)] transition-[border-color,background-color,color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--accent-fill)] hover:text-[var(--accent-ink)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)]"
      >
        <Image
          src="/contact-profile.jpg"
          alt=""
          width={32}
          height={32}
          aria-hidden="true"
          className="h-8 w-8 shrink-0 rounded-full border border-[var(--border-subtle)] object-cover"
        />
        <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-[-0.01em]">
          LinkedIn
        </span>
        <ArrowUpRight
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
          className="shrink-0 text-[var(--accent-ink)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </a>
    </div>
  );
}
