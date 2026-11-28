'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import { cn } from '@/lib/cn';
import { JourneyLogoBadge, type JourneyLogoKey } from '@/components/logos/journey-logos';
import { playTick } from '@/lib/sound';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface JourneyItem {
  logoKey: JourneyLogoKey;
  year: string;
  title: string;
  shortLabel: string;
  institution: string;
  description: string;
  current?: boolean;
}

const ITEMS: JourneyItem[] = [
  {
    logoKey: 'grupo-becon',
    year: 'Sep 2026 – Pres.',
    title: 'Full Stack Engineer · Grupo Becon',
    shortLabel: 'Grupo Becon',
    institution: 'Constructora · Mar del Plata',
    description: 'Desarrollo full stack full-time en Mar del Plata.',
    current: true,
  },
  {
    logoKey: 'bondimdp',
    year: 'Ene 2026 – Pres.',
    title: 'Co-creador & desarrollador · BondiMDP',
    shortLabel: 'BondiMDP',
    institution: 'PWA · 21k+ usuarios',
    description: 'PWA de transporte en tiempo real con más de 21.000 usuarios orgánicos.',
    current: true,
  },
  {
    logoKey: 'productos-propios',
    year: '2025 – Pres.',
    title: 'Productos propios · dotfn',
    shortLabel: 'dotfn',
    institution: 'dotphin · macroblank · lumus · brewmenu',
    description: 'Diseño, código y deploy propio de punta a punta en producción.',
  },
  {
    logoKey: 'utn',
    year: '2025 – Pres.',
    title: 'Tecnicatura en Programación UTN - MDP',
    shortLabel: 'UTN · MDP',
    institution: 'Universidad Tecnológica Nacional',
    description: 'Fundamentos sólidos en arquitectura y desarrollo de software.',
  },
  {
    logoKey: 'diseno-multimedial',
    year: '2019 – 2022',
    title: 'Licenciatura en Diseño Multimedial (UNLP - FDA)',
    shortLabel: 'UNLP · Multimedial',
    institution: 'Facultad de Artes · UNLP',
    description: 'Diseño de interfaces, UX, prototipado y desarrollo interactivo.',
  },
  {
    logoKey: 'artes-audiovisuales',
    year: '2018',
    title: 'Artes Audiovisuales (UNLP - FDA)',
    shortLabel: 'UNLP · Audiovisuales',
    institution: 'Facultad de Artes · UNLP',
    description: 'Narrativa, lenguaje visual y comunicación de experiencia.',
  },
  {
    logoKey: 'informatica',
    year: '2018',
    title: 'Licenciatura en Informática (UNLP - FI)',
    shortLabel: 'UNLP · Informática',
    institution: 'Facultad de Informática · UNLP',
    description: 'Primer acercamiento a la programación y pensamiento lógico.',
  },
];

export function Journey() {
  const scopeRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        if (railRef.current && listRef.current) {
          gsap.fromTo(
            railRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: listRef.current,
                start: 'top 62%',
                end: 'bottom 58%',
                scrub: 0.35,
              },
            },
          );
        }

        const nodes = gsap.utils.toArray<HTMLElement>('[data-journey-item]');
        nodes.forEach((node, idx) => {
          gsap.from(node, {
            x: -14,
            opacity: 0,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: node,
              start: 'top 86%',
              once: true,
            },
          });

          ScrollTrigger.create({
            trigger: node,
            start: 'top 52%',
            end: 'bottom 48%',
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          });
        });
      });
    },
    { scope: scopeRef },
  );

  const selectMilestone = (index: number) => {
    playTick();
    setActiveIndex(index);
    const el = itemRefs.current[index];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const activeItem = ITEMS[activeIndex] ?? ITEMS[0];

  return (
    <section
      ref={scopeRef}
      id="journey"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-12"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
            05 / Trayectoria
          </span>
          <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
            Un criterio de producto construido desde distintas disciplinas
          </h2>
          <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            Informática, arte, diseño e ingeniería: la mezcla que me permite pensar negocio,
            experiencia y código de punta a punta.
          </p>

          {/* Desktop sticky Logo Stage synced with scroll + clickable emblems */}
          <div className="mt-6 hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5 lg:block">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-3 font-[family-name:var(--font-mono)] text-xs">
              <span className="uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Etapa en foco
              </span>
              <span className="tabular-nums font-semibold text-[var(--accent-ink)]">
                {activeItem.year}
              </span>
            </div>

            <div className="flex min-h-[156px] flex-col items-center justify-center py-4 text-center">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={activeItem.logoKey}
                  initial={{ opacity: 0, scale: 0.94, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -6 }}
                  transition={{ duration: 0.24, ease: [0.2, 0.9, 0.3, 1] }}
                  className="flex flex-col items-center"
                >
                  <JourneyLogoBadge logoKey={activeItem.logoKey} size="stage" />
                  <p className="mt-3 font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink-primary)]">
                    {activeItem.shortLabel}
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                    {activeItem.institution}
                  </p>
                </m.div>
              </AnimatePresence>
            </div>

            {/* Interactive institution/brand emblem selector */}
            <div
              className="flex flex-wrap items-center justify-center gap-2 border-t border-[var(--hairline)] pt-4"
              role="group"
              aria-label="Seleccionar etapa de trayectoria"
            >
              {ITEMS.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={item.logoKey}
                    type="button"
                    onClick={() => selectMilestone(idx)}
                    aria-label={`${item.shortLabel} (${item.year})`}
                    aria-pressed={isSelected}
                    title={item.title}
                    className={cn(
                      'inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border p-1 cursor-pointer transition-[border-color,background-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] active:scale-[0.95]',
                      isSelected
                        ? 'border-[var(--accent-fill)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-control)] bg-[var(--surface-canvas)] hover:border-[var(--accent-border)]',
                    )}
                  >
                    <JourneyLogoBadge logoKey={item.logoKey} size="thumb" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <ol ref={listRef} className="relative border-l border-[var(--border-subtle)] pl-6">
          {/* Scrubbed emerald progress beam */}
          <span
            ref={railRef}
            aria-hidden="true"
            className="pointer-events-none absolute -left-px top-0 bottom-0 w-[2px] origin-top bg-[var(--accent-fill)] will-change-transform"
            style={{ transform: 'scaleY(0)' }}
          />

          {ITEMS.map((item, idx) => {
            const reached = idx <= activeIndex;
            const isCurrent = idx === activeIndex;
            return (
              <li
                key={`${item.year}-${item.title}`}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                data-journey-item
                onMouseEnter={() => setActiveIndex(idx)}
                className="relative pb-10 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -left-[31px] top-2 h-3 w-3 rounded-full border-2 transition-[background-color,border-color,transform] duration-[var(--dur-base)] ease-[var(--ease-out)]',
                    item.current || reached
                      ? 'border-[var(--accent-fill)] bg-[var(--accent-fill)]'
                      : 'border-[var(--accent-ink)] bg-[var(--surface-canvas)]',
                    isCurrent ? 'scale-125' : 'scale-100',
                  )}
                />
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <h3 className="inline-flex items-center gap-3 text-lg font-bold leading-snug tracking-[-0.015em] text-[var(--ink-primary)]">
                    <JourneyLogoBadge logoKey={item.logoKey} size="thumb" />
                    <span>{item.title}</span>
                  </h3>
                  <span className="tabular-nums shrink-0 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
                    {item.year}
                  </span>
                </div>
                <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {item.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
