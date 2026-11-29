'use client';

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { XIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { StatItem } from '@/components/ui/stat-item';
import { GSAP_ENTER, GSAP_STAGGER } from '@/lib/motion';
import { useLocale } from '@/components/i18n/locale-provider';
import {
  HeroProductDeck,
  HeroProductDeckCaption,
} from '@/components/sections/hero-product-deck';

gsap.registerPlugin(useGSAP);

const COPY = {
  es: {
    available: 'Disponible',
    h1Lead: 'Full Stack Engineer con mentalidad',
    h1Accent: 'Forward Deployed.',
    h1Tail: '',
    subtitle: 'Diseño, código e IA de punta a punta, sin handoff.',
    linkedin: 'Hablemos por LinkedIn',
    projects: 'Ver proyectos',
    xLabel: 'Escribir en X a @dotfn_',
    statValue: '22,9k',
    statLabel: 'usuarios en BondiMDP (90 días)',
  },
  en: {
    available: 'Available',
    h1Lead: 'Full Stack Engineer with a',
    h1Accent: 'Forward Deployed',
    h1Tail: ' mindset.',
    subtitle: 'Design, code and AI, end to end. No handoff.',
    linkedin: "Let's talk on LinkedIn",
    projects: 'See projects',
    xLabel: 'Message @dotfn_ on X',
    statValue: '22.9k',
    statLabel: 'BondiMDP users (90 days)',
  },
} as const;

export function Hero() {
  const t = COPY[useLocale()];
  const scopeRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Keep H1 visible at opacity: 1 from first paint so LCP is never delayed;
        // animate crisp upward settle on secondary elements only.
        gsap.from('[data-hero-stagger]', {
          ...GSAP_ENTER,
          stagger: GSAP_STAGGER,
          clearProps: 'transform,opacity',
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      id="inicio"
      ref={scopeRef}
      className="mx-auto max-w-[1160px] overflow-x-clip px-4 pt-6 pb-0 sm:px-6 sm:pt-[var(--section-y-tight)] lg:px-12"
    >
      {/* Top 2-column showcase: 7/5 alignment on the 12-column grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-8 lg:grid-cols-12 lg:items-center lg:gap-6">
        <div className="min-w-0 lg:col-span-7">
          <div data-hero-stagger className="flex items-center gap-3">
            <Image
              src="/contact-profile.jpg"
              alt="Nicolás Jiménez"
              width={44}
              height={44}
              priority
              className="h-9 w-9 shrink-0 rounded-full border border-[var(--border-strong)] object-cover sm:h-11 sm:w-11"
            />
            {/* TODO(nicolas): confirmar ciudad pública (Mar del Plata vs Buenos Aires) */}
            <div className="min-w-0 flex-1 sm:flex sm:flex-none sm:items-center sm:gap-2">
              <span className="block font-[family-name:var(--font-sans)] text-sm font-medium leading-tight text-[var(--ink-primary)] sm:text-[var(--ink-secondary)]">
                Nicolás Jiménez
                <span className="hidden sm:inline"> · Mar del Plata</span>
              </span>
              <span className="block font-[family-name:var(--font-sans)] text-xs font-medium leading-tight text-[var(--ink-muted)] sm:hidden">
                Mar del Plata
              </span>
            </div>
            <Chip variant="accent" shape="pill" size="sm" className="shrink-0 sm:px-3">
              {t.available}
            </Chip>
          </div>

          <h1 className="mt-4 text-[clamp(2.5rem,4.5vw,4.125rem)] font-bold leading-[1.02] tracking-[-0.035em] text-[var(--ink-primary)] sm:mt-5 lg:max-w-[15ch]">
            {t.h1Lead}{' '}
            <em className="italic text-[var(--accent-ink)]">{t.h1Accent}</em>
            {t.h1Tail}
          </h1>

          <p className="mt-3 max-w-[44ch] text-base leading-[1.5] text-[var(--ink-secondary)] sm:mt-5 sm:text-lg">
            {t.subtitle}
          </p>

          <div data-hero-stagger className="mt-4 flex flex-wrap items-center gap-2 sm:mt-7 sm:gap-3">
            <Button
              href="https://www.linkedin.com/in/dotfn/"
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="lg"
              magnetic
            >
              <span>{t.linkedin}</span>
              <ArrowUpRight
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Button>
            <Button href="#trabajo" variant="secondary" size="lg">
              <span>{t.projects}</span>
              <ArrowDown
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-y-0.5"
              />
            </Button>
            <Button
              href="https://x.com/dotfn_"
              target="_blank"
              rel="noopener noreferrer"
              variant="ghost"
              size="lg"
              aria-label={t.xLabel}
            >
              <XIcon size={14} aria-hidden="true" />
              <span>@dotfn_</span>
              <ArrowUpRight
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Button>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-5">
          <HeroProductDeck
            activeIndex={activeIndex}
            hoveredIndex={hoveredIndex}
            isPaused={isPaused}
            focusWithin={focusWithin}
            onActiveIndexChange={setActiveIndex}
            onHoveredIndexChange={setHoveredIndex}
            onFocusWithinChange={setFocusWithin}
          />
        </div>
      </div>

      {/* Unified full-width bottom rail sharing ONE continuous hairline and aligned grid */}
      <div
        data-hero-stagger
        data-dock-avoid
        className="mt-6 grid grid-cols-1 gap-3 border-t border-[var(--hairline)] pt-4 sm:mt-8 sm:gap-4 sm:pt-5 lg:grid-cols-12 lg:items-center lg:gap-6"
      >
        <div className="flex min-h-11 items-center lg:col-span-6 xl:col-span-7">
          <StatItem variant="hero" value={t.statValue} label={t.statLabel} />
        </div>

        <div className="lg:col-span-6 xl:col-span-5">
          <HeroProductDeckCaption
            activeIndex={activeIndex}
            hoveredIndex={hoveredIndex}
            isPaused={isPaused}
            focusWithin={focusWithin}
            onSelectIndex={setActiveIndex}
            onTogglePause={handleTogglePause}
            onFocusWithinChange={setFocusWithin}
          />
        </div>
      </div>
    </section>
  );
}
