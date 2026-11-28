'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  Briefcase,
  Bus,
  GraduationCap,
  LayoutTemplate,
  Package,
  Terminal,
  Video,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/cn';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface JourneyItem {
  year: string;
  title: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  current?: boolean;
}

const ITEMS: JourneyItem[] = [
  {
    year: 'Sep 2026 – Pres.',
    title: 'Full Stack Engineer · Grupo Becon',
    shortLabel: 'Grupo Becon',
    description: 'Full-time, en Mar del Plata.',
    icon: Briefcase,
    current: true,
  },
  {
    year: 'Ene 2026 – Pres.',
    title: 'Co-creador & desarrollador · BondiMDP',
    shortLabel: 'BondiMDP',
    description:
      'PWA de transporte público en tiempo real para Mar del Plata, con más de 21.000 usuarios orgánicos.',
    icon: Bus,
    current: true,
  },
  {
    year: '2025 – Pres.',
    title: 'Productos propios',
    shortLabel: 'lumus-control & brewmenu',
    description: 'lumus-control y brewmenu: los diseño, programo y mantengo en producción.',
    icon: Package,
  },
  {
    year: '2025 – Pres.',
    title: 'Tecnicatura en Programación UTN - MDP',
    shortLabel: 'UTN · Programación',
    description: 'Consolidé mis fundamentos en desarrollo de software.',
    icon: GraduationCap,
  },
  {
    year: '2019 – 2022',
    title: 'Licenciatura en Diseño Multimedial (UNLP - FDA)',
    shortLabel: 'UNLP · Diseño Multimedial',
    description:
      'Profundicé en diseño de interfaces, experiencia de usuario, prototipado y desarrollo interactivo. Fue la etapa donde entendí que el diseño y la tecnología no compiten: trabajan mejor cuando forman parte del mismo proceso.',
    icon: LayoutTemplate,
  },
  {
    year: '2018',
    title: 'Artes Audiovisuales (UNLP - FDA)',
    shortLabel: 'UNLP · Audiovisuales',
    description:
      'Exploré la narrativa, el lenguaje visual y la comunicación. Aprendí que toda experiencia transmite un mensaje, incluso cuando el espectador no lo percibe de forma consciente.',
    icon: Video,
  },
  {
    year: '2018',
    title: 'Licenciatura en Informática (UNLP - FI)',
    shortLabel: 'UNLP · Informática',
    description:
      'Mi primer acercamiento a la programación y al pensamiento lógico. Descubrí cómo descomponer problemas y construir soluciones paso a paso.',
    icon: Terminal,
  },
];

export function Journey() {
  const scopeRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLSpanElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Scrubbed Signal Emerald progress line down the timeline rail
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

        // Scroll-driven active milestone tracking (echoing dotfn/Journey.astro:389-407)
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

  const activeItem = ITEMS[activeIndex] ?? ITEMS[0];

  return (
    <section
      ref={scopeRef}
      id="journey"
      className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6 sm:py-24 lg:px-12"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
            05 / Trayectoria
          </span>
          <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
            Un criterio de producto construido desde distintas disciplinas
          </h2>
          <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            Pasé por la informática, el arte y el diseño antes de dedicarme al desarrollo de
            software. Esa mezcla es la que hoy me permite pensar tu producto de punta a punta:
            negocio, experiencia y código, no solo una parte.
          </p>

          {/* Live scroll-tracked era badge */}
          <div className="mt-6 hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4 lg:block">
            <span className="block font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Etapa en foco
            </span>
            <p className="mt-2 font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink-primary)]">
              {activeItem.shortLabel}
            </p>
            <p className="tabular-nums mt-1 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
              {activeItem.year}
            </p>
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
            const Icon = item.icon;
            const reached = idx <= activeIndex;
            const isCurrent = idx === activeIndex;
            return (
              <li
                key={`${item.year}-${item.title}`}
                data-journey-item
                className="relative pb-10 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 transition-[background-color,border-color,transform] duration-[var(--dur-base)] ease-[var(--ease-out)]',
                    item.current || reached
                      ? 'border-[var(--accent-fill)] bg-[var(--accent-fill)]'
                      : 'border-[var(--accent-ink)] bg-[var(--surface-canvas)]',
                    isCurrent ? 'scale-125' : 'scale-100',
                  )}
                />
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="inline-flex items-center gap-2 text-lg font-bold leading-snug tracking-[-0.015em] text-[var(--ink-primary)]">
                    <Icon
                      size={17}
                      className="shrink-0 text-[var(--accent-ink)]"
                      aria-hidden="true"
                    />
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
