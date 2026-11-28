'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { JourneyLogoBadge, type JourneyLogoKey } from '@/components/logos/journey-logos';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { GSAP_ENTER, MOTION_DUR, MOTION_EASE } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type LaneKey = 'profesional' | 'academico';

interface JourneyMilestone {
  id: string;
  lane: LaneKey;
  logoKey: JourneyLogoKey;
  title: string;
  role: string;
  meta: string;
  description: string;
  yearRange: string;
  startYear: number;
  endYear: number;
  current?: boolean;
}

const TIMELINE_START = 2018;
const TIMELINE_END = 2027;
const TIMELINE_SPAN = TIMELINE_END - TIMELINE_START;
const YEAR_MARKERS = [2018, 2020, 2022, 2024, 2026] as const;

const PROFESSIONAL_ITEMS: JourneyMilestone[] = [
  {
    id: 'grupo-becon',
    lane: 'profesional',
    logoKey: 'grupo-becon',
    title: 'Grupo Becon',
    role: 'Full Stack Engineer',
    meta: 'Mar del Plata',
    description: 'Desarrollo full stack full-time para sistemas internos y producto digital.',
    yearRange: 'Sep 2026 – Actualidad',
    startYear: 2026.67,
    endYear: 2027,
    current: true,
  },
  {
    id: 'bondimdp',
    lane: 'profesional',
    logoKey: 'bondimdp',
    title: 'BondiMDP',
    role: 'Co-creador & Frontend',
    meta: 'PWA · Transporte en vivo',
    description: 'PWA de colectivos en tiempo real con más de 21.000 usuarios orgánicos.',
    yearRange: 'Ene 2026 – Actualidad',
    startYear: 2026.0,
    endYear: 2027,
    current: true,
  },
  {
    id: 'productos-propios',
    lane: 'profesional',
    logoKey: 'productos-propios',
    title: 'Productos propios',
    role: 'dotfn',
    meta: 'dotphin · macroblank · lumus ·\u00A0brewmenu',
    description: 'Diseño, desarrollo y deploy de punta a punta para herramientas propias.',
    yearRange: '2025 – Actualidad',
    startYear: 2025.0,
    endYear: 2027,
    current: true,
  },
];

const ACADEMIC_ITEMS: JourneyMilestone[] = [
  {
    id: 'utn',
    lane: 'academico',
    logoKey: 'utn',
    title: 'UTN · Mar del Plata',
    role: 'Tecnicatura en Programación',
    meta: 'Universidad Tecnológica Nacional',
    description: 'Fundamentos de arquitectura, algoritmos e ingeniería de software.',
    yearRange: '2025 – Actualidad',
    startYear: 2025.0,
    endYear: 2027,
    current: true,
  },
  {
    id: 'diseno-multimedial',
    lane: 'academico',
    logoKey: 'diseno-multimedial',
    title: 'UNLP · Facultad de Artes',
    role: 'Lic. en Diseño Multimedial',
    meta: '3 años cursados',
    description: 'Diseño de interfaces, UX, prototipado interactivo y sistemas visuales.',
    yearRange: '2019 – 2022',
    startYear: 2019.0,
    endYear: 2022.9,
  },
  {
    id: 'artes-audiovisuales',
    lane: 'academico',
    logoKey: 'artes-audiovisuales',
    title: 'UNLP · Facultad de Artes',
    role: 'Artes Audiovisuales',
    meta: '1 año cursado',
    description: 'Narrativa visual, ritmo y composición aplicados a experiencias digitales.',
    yearRange: '2018',
    startYear: 2018.0,
    endYear: 2018.9,
  },
  {
    id: 'informatica',
    lane: 'academico',
    logoKey: 'informatica',
    title: 'UNLP · Facultad de Informática',
    role: 'Lic. en Informática',
    meta: '1 cuatrimestre cursado',
    description: 'Primer acercamiento formal a la lógica de programación y estructuras.',
    yearRange: '2018',
    startYear: 2018.0,
    endYear: 2018.55,
  },
];

const LANES: { key: LaneKey; label: string; items: JourneyMilestone[] }[] = [
  { key: 'profesional', label: 'Profesional', items: PROFESSIONAL_ITEMS },
  { key: 'academico', label: 'Académico', items: ACADEMIC_ITEMS },
];

const ALL_ITEMS: JourneyMilestone[] = [...PROFESSIONAL_ITEMS, ...ACADEMIC_ITEMS];

function getBarGeometry(startYear: number, endYear: number): { leftPct: number; widthPct: number } {
  const rawLeft = ((startYear - TIMELINE_START) / TIMELINE_SPAN) * 100;
  const rawWidth = ((endYear - startYear) / TIMELINE_SPAN) * 100;
  const widthPct = Math.max(rawWidth, 6);
  const leftPct = Math.min(Math.max(rawLeft, 0), 100 - widthPct);
  return { leftPct, widthPct };
}

function getYearPercent(year: number): number {
  return ((year - TIMELINE_START) / TIMELINE_SPAN) * 100;
}

export function Journey() {
  const scopeRef = useRef<HTMLElement>(null);
  const [activeId, setActiveId] = useState<string>(PROFESSIONAL_ITEMS[0].id);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-journey-heading]', {
          ...GSAP_ENTER,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-journey-heading]',
            start: 'top 86%',
            once: true,
          },
        });
      });
    },
    { scope: scopeRef },
  );

  const activeItem = ALL_ITEMS.find((item) => item.id === activeId) ?? PROFESSIONAL_ITEMS[0];
  const activeLaneLabel = activeItem.lane === 'profesional' ? 'Profesional' : 'Académico';

  return (
    <section
      ref={scopeRef}
      id="trayectoria"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 py-[var(--section-y)] sm:px-6 lg:px-12"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* Left sticky column (4 cols) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          {/* TODO(nicolas): confirmar copy del título de Trayectoria */}
          <SectionHeader
            index="03 / Trayectoria"
            title="Producto, diseño y código"
            description="Informática, arte, diseño e ingeniería: la mezcla para pensar negocio, experiencia y código de punta a punta."
            className="mb-0"
            dataAttr={{ 'data-journey-heading': '' }}
          />

          {/* Minimal active milestone text readout (desktop only, zero interactive buttons) */}
          <div
            aria-live="polite"
            className="mt-8 hidden border-t border-[var(--hairline)] pt-6 lg:block"
          >
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={activeItem.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: MOTION_DUR.base, ease: MOTION_EASE.editorial },
                }}
                exit={{
                  opacity: 0,
                  y: -4,
                  transition: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
                }}
              >
                <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-xs tabular-nums">
                  <span className="uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    {activeLaneLabel}
                  </span>
                  <span className="font-medium text-[var(--accent-ink)]">
                    {activeItem.yearRange}
                  </span>
                </div>
                <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold leading-tight tracking-[-0.02em] text-[var(--ink-primary)]">
                  {activeItem.title}
                </p>
                <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                  {activeItem.role} · {activeItem.meta}
                </p>
              </m.div>
            </AnimatePresence>
          </div>

          <div className="mt-6">
            <Button href="/cv" variant="link" size="md">
              <span>Ver CV completo</span>
              <ArrowRight
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
          </div>
        </div>

        {/* Right two-lane Gantt timeline column (8 cols) */}
        <div className="lg:col-span-8">
          <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-5 sm:p-6">
            {/* Shared 2018 -> 2026 year axis header (desktop) */}
            <div
              aria-hidden="true"
              className="relative mb-6 hidden h-6 border-b border-[var(--hairline)] font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)] tabular-nums lg:block"
            >
              {YEAR_MARKERS.map((year) => (
                <span
                  key={year}
                  className="absolute top-0"
                  style={{ left: `${getYearPercent(year)}%` }}
                >
                  {year}
                </span>
              ))}
            </div>

            <div className="flex flex-col gap-8">
              {LANES.map((lane, laneIdx) => (
                <div
                  key={lane.key}
                  className={cn(laneIdx > 0 && 'border-t border-[var(--hairline)] pt-8')}
                >
                  <div className="mb-4 flex items-baseline justify-between gap-4">
                    <h3 className="font-[family-name:var(--font-display)] text-base font-bold tracking-[-0.01em] text-[var(--ink-primary)]">
                      {lane.label}
                    </h3>
                    <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                      {lane.items.length} etapas
                    </span>
                  </div>

                  <ol className="flex flex-col gap-3">
                    {lane.items.map((item) => {
                      const isActive = item.id === activeId;
                      const { leftPct, widthPct } = getBarGeometry(item.startYear, item.endYear);
                      const isProfessional = lane.key === 'profesional';

                      return (
                        <li
                          key={item.id}
                          onMouseEnter={() => setActiveId(item.id)}
                          className={cn(
                            'rounded-[var(--radius-md)] border p-4 transition-[background-color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                            isActive
                              ? 'border-[var(--border-strong)] bg-[var(--surface-canvas)]'
                              : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] hover:border-[var(--border-strong)]',
                          )}
                        >
                          <div className="flex items-start gap-3">
                            <JourneyLogoBadge logoKey={item.logoKey} size="thumb" />

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                                <div className="min-w-0">
                                  <span className="font-[family-name:var(--font-display)] text-base font-bold leading-snug tracking-[-0.015em] text-[var(--ink-primary)]">
                                    {item.title}
                                  </span>
                                  <span className="text-sm text-[var(--ink-secondary)]">
                                    {' · '}
                                    {item.role}
                                  </span>
                                </div>
                                <span
                                  className={cn(
                                    'tabular-nums shrink-0 font-[family-name:var(--font-mono)] text-xs font-medium',
                                    item.current
                                      ? 'text-[var(--accent-ink)]'
                                      : 'text-[var(--ink-muted)]',
                                  )}
                                >
                                  {item.yearRange}
                                </span>
                              </div>

                              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                                {item.description}
                              </p>

                              <p className="mt-1 text-xs font-medium text-[var(--ink-muted)]">
                                {item.meta}
                              </p>
                            </div>
                          </div>

                          {/* Proportional 2018 -> 2026 Gantt bar track */}
                          <div
                            aria-hidden="true"
                            className="relative mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]"
                          >
                            {YEAR_MARKERS.slice(1).map((year) => (
                              <span
                                key={year}
                                className="pointer-events-none absolute inset-y-0 hidden w-px bg-[var(--hairline)] lg:block"
                                style={{ left: `${getYearPercent(year)}%` }}
                              />
                            ))}
                            <span
                              className={cn(
                                'absolute inset-y-0 rounded-full transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                                isProfessional
                                  ? isActive
                                    ? 'bg-[var(--accent-fill)]'
                                    : 'bg-[var(--accent-border)]'
                                  : isActive
                                    ? 'bg-[var(--accent-fill)]'
                                    : 'bg-[var(--border-strong)]',
                              )}
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
