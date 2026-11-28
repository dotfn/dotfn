'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { StatItem } from '@/components/ui/stat-item';
import {
  HeroProductDeck,
  HeroProductDeckCaption,
} from '@/components/sections/hero-product-deck';

gsap.registerPlugin(useGSAP);

const PROOF_SIGNALS = [
  { metric: '21k+', label: 'usuarios en BondiMDP' },
  { metric: '6', label: 'productos publicados' },
  { metric: '<6 h', label: 'Hackathon Cursor MdP' },
];

export function Hero() {
  const scopeRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Keep H1 visible at opacity: 1 from first paint so LCP is never delayed;
        // animate crisp upward settle on secondary elements only.
        gsap.from('[data-hero-stagger]', {
          y: 14,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      className="mx-auto max-w-[1160px] overflow-x-clip px-4 pt-6 pb-10 sm:px-6 sm:pt-10 sm:pb-14 lg:px-12 lg:pt-10 lg:pb-14"
    >
      {/* Top 2-column showcase: headline/CTAs on the left, open-canvas 3D Product Deck on the right */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-10">
        <div className="min-w-0">
          <div data-hero-stagger className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              <span
                className="inline-block h-2 w-2 rounded-full bg-[var(--accent-fill)]"
                aria-hidden="true"
              />
              Nicolás Jiménez · dotfn
            </span>
            <Chip variant="accent" shape="pill">
              Disponible · Respuesta &lt;24 h
            </Chip>
          </div>

          <h1 className="mt-5 max-w-[18ch] text-[clamp(2.15rem,3.6vw,3.35rem)] font-extrabold leading-[1.04] tracking-[-0.032em] text-[var(--ink-primary)]">
            Full Stack Engineer con mentalidad{' '}
            <em className="italic text-[var(--accent-ink)]">Forward Deployed.</em>
          </h1>

          <p className="mt-5 max-w-[46ch] text-[clamp(1.0625rem,1.25vw,1.1875rem)] leading-[1.5] tracking-[-0.01em] text-[var(--ink-secondary)]">
            Diseño, programo y llevo a producción productos digitales con IA — sin handoff.
          </p>

          <div data-hero-stagger className="mt-7 flex flex-wrap items-center gap-3">
            <Button href="#contacto" variant="primary" size="lg" magnetic>
              <span>Agendar llamada</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
            <Button href="#proyectos" variant="secondary" size="lg">
              <span>Ver proyectos</span>
            </Button>
          </div>
        </div>

        <div className="min-w-0">
          <HeroProductDeck
            activeIndex={activeIndex}
            hoveredIndex={hoveredIndex}
            onActiveIndexChange={setActiveIndex}
            onHoveredIndexChange={setHoveredIndex}
          />
        </div>
      </div>

      {/* Unified full-width bottom rail sharing ONE continuous hairline and aligned 2-column grid */}
      <div
        data-hero-stagger
        className="mt-8 grid grid-cols-1 gap-4 border-t border-[var(--hairline)] pt-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center lg:gap-10"
      >
        <div className="flex min-h-11 items-center gap-4">
          <Image
            src="/contact-profile.jpg"
            alt="Nicolás Jiménez"
            width={40}
            height={40}
            priority
            className="h-10 w-10 shrink-0 rounded-full border border-[var(--border-strong)] object-cover"
          />
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {PROOF_SIGNALS.map((signal) => (
              <li key={signal.label}>
                <StatItem variant="inline" value={signal.metric} label={signal.label} />
              </li>
            ))}
          </ul>
        </div>

        <HeroProductDeckCaption activeIndex={activeIndex} hoveredIndex={hoveredIndex} />
      </div>
    </section>
  );
}
