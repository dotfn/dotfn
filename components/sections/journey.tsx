'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { JourneyLogoBadge, type JourneyLogoKey } from '@/components/logos/journey-logos';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { GSAP_ENTER } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type LaneKey = 'profesional' | 'academico';
type LabelPlacement = 'inside' | 'left' | 'right';

interface JourneyMilestone {
  id: string;
  lane: LaneKey;
  track: number;
  logoKey: JourneyLogoKey;
  title: string;
  barLabel: string;
  labelPlacement: LabelPlacement;
  role: string;
  summary: string;
  yearRange: string;
  startYear: number;
  endYear: number;
  current?: boolean;
}

const TIMELINE_START = 2018;
const TIMELINE_END = 2027;
const TIMELINE_SPAN = TIMELINE_END - TIMELINE_START;
const YEAR_TICKS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] as const;
const MOBILE_YEAR_TICKS = [2018, 2020, 2022, 2024, 2026] as const;

const PROFESSIONAL_ITEMS: JourneyMilestone[] = [
  {
    id: 'grupo-becon',
    lane: 'profesional',
    track: 0,
    logoKey: 'grupo-becon',
    title: 'Grupo Becon',
    barLabel: 'Grupo Becon',
    labelPlacement: 'left',
    role: 'Full Stack Engineer',
    summary: 'Desarrollo full stack full-time para sistemas internos y producto digital.',
    yearRange: 'Sep 2026 – Actualidad',
    startYear: 2026 + 8 / 12,
    endYear: 2027,
    current: true,
  },
  {
    id: 'bondimdp',
    lane: 'profesional',
    track: 1,
    logoKey: 'bondimdp',
    title: 'BondiMDP',
    barLabel: 'BondiMDP',
    labelPlacement: 'left',
    role: 'Co-creador & Frontend',
    summary: 'PWA de colectivos en tiempo real para Mar del Plata.',
    yearRange: 'Ene 2026 – Actualidad',
    startYear: 2026.0,
    endYear: 2027,
    current: true,
  },
  {
    id: 'productos-propios',
    lane: 'profesional',
    track: 2,
    logoKey: 'productos-propios',
    title: 'Productos propios',
    barLabel: 'Productos propios',
    labelPlacement: 'inside',
    role: 'dotfn',
    summary: 'Diseño, desarrollo y deploy de dotphin, macroblank, lumus y brewmenu.',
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
    track: 0,
    logoKey: 'utn',
    title: 'UTN',
    barLabel: 'UTN · MdP',
    labelPlacement: 'inside',
    role: 'Tecnicatura en Programación',
    summary: 'Mar del Plata: arquitectura, algoritmos e ingeniería de software.',
    yearRange: '2025 – Actualidad',
    startYear: 2025.0,
    endYear: 2027,
    current: true,
  },
  {
    id: 'diseno-multimedial',
    lane: 'academico',
    track: 0,
    logoKey: 'diseno-multimedial',
    title: 'UNLP',
    barLabel: 'UNLP · Diseño Multimedial',
    labelPlacement: 'inside',
    role: 'Lic. en Diseño Multimedial',
    summary: 'Facultad de Artes (3 años): interfaces, UX, prototipado y sistemas visuales.',
    yearRange: '2019 – 2022',
    startYear: 2019.0,
    endYear: 2022.9,
  },
  {
    id: 'artes-audiovisuales',
    lane: 'academico',
    track: 1,
    logoKey: 'artes-audiovisuales',
    title: 'UNLP',
    barLabel: 'UNLP · Artes Audiovisuales',
    labelPlacement: 'right',
    role: 'Artes Audiovisuales',
    summary: 'Facultad de Artes (1 año): narrativa visual, ritmo y composición digital.',
    yearRange: '2018',
    startYear: 2018.0,
    endYear: 2018.9,
  },
  {
    id: 'informatica',
    lane: 'academico',
    track: 2,
    logoKey: 'informatica',
    title: 'UNLP',
    barLabel: 'UNLP · Informática',
    labelPlacement: 'right',
    role: 'Lic. en Informática',
    summary: 'Facultad de Informática (1 cuatrimestre): lógica de programación y estructuras.',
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

function getYearPercent(year: number): number {
  return ((year - TIMELINE_START) / TIMELINE_SPAN) * 100;
}

function getBarGeometry(startYear: number, endYear: number): { leftPct: number; widthPct: number } {
  const leftPct = ((startYear - TIMELINE_START) / TIMELINE_SPAN) * 100;
  const widthPct = ((endYear - startYear) / TIMELINE_SPAN) * 100;
  return { leftPct, widthPct };
}

function groupByTrack(items: JourneyMilestone[]): JourneyMilestone[][] {
  const maxTrack = items.reduce((max, item) => Math.max(max, item.track), 0);
  return Array.from({ length: maxTrack + 1 }, (_, trackIdx) =>
    items.filter((item) => item.track === trackIdx),
  );
}

export function Journey() {
  const scopeRef = useRef<HTMLElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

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

  return (
    <section
      ref={scopeRef}
      id="trayectoria"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 pt-[var(--section-y)] pb-0 sm:px-6 lg:px-12"
    >
      {/* TODO(nicolas): confirmar copy del título de Trayectoria */}
      <SectionHeader
        index="03 / Trayectoria"
        title="Producto, diseño y código"
        description="Informática, arte, diseño e ingeniería de punta a punta."
        className="mb-4"
        dataAttr={{ 'data-journey-heading': '' }}
        action={
          <Button
            href="/cv"
            variant="link"
            size="md"
            className="font-[family-name:var(--font-sans)]"
            style={{ fontFamily: 'var(--font-sans)' }}
          >
            <span>Ver CV completo</span>
            <ArrowRight
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
            />
          </Button>
        }
      />

      {/* Desktop shared-axis 2018 -> 2026 Gantt chart (>= 768px) */}
      <div
        role="region"
        aria-label="Línea de tiempo profesional y académica 2018 a 2026"
        className="hidden md:block"
      >
        {/* Shared year axis */}
        <div className="flex items-end border-b border-[var(--hairline)] pb-1">
          <div className="hidden lg:block lg:w-24 lg:shrink-0 lg:pr-4" aria-hidden="true" />
          <div className="relative h-5 flex-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)] tabular-nums">
            {YEAR_TICKS.map((year) => (
              <span
                key={year}
                data-journey-tick={year}
                className="absolute top-0 leading-none"
                style={{ left: `${getYearPercent(year)}%` }}
              >
                {year}
              </span>
            ))}
          </div>
        </div>

        {/* Two horizontal lanes sharing exact vertical hairlines */}
        <div className="border-b border-[var(--hairline)]">
          {LANES.map((lane, laneIdx) => {
            const tracks = groupByTrack(lane.items);
            const isProfessional = lane.key === 'profesional';

            return (
              <div
                key={lane.key}
                className={cn(
                  'flex flex-col lg:flex-row lg:items-stretch',
                  laneIdx > 0 && 'border-t border-[var(--hairline)]',
                )}
              >
                <div className="pt-2 lg:flex lg:w-24 lg:shrink-0 lg:items-center lg:py-2 lg:pr-4">
                  <span className="font-[family-name:var(--font-sans)] text-xs font-semibold text-[var(--ink-secondary)]">
                    {lane.label}
                  </span>
                </div>

                <div className="relative flex-1 py-2">
                  {/* Vertical year hairlines aligned 1:1 with axis ticks */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    {YEAR_TICKS.map((year) => (
                      <span
                        key={year}
                        className="absolute inset-y-0 w-px bg-[var(--hairline)]"
                        style={{ left: `${getYearPercent(year)}%` }}
                      />
                    ))}
                    <span className="absolute inset-y-0 right-0 w-px bg-[var(--hairline)]" />
                  </div>

                  {/* Non-overlapping sub-tracks */}
                  <div className="relative flex flex-col gap-1">
                    {tracks.map((trackItems, trackIdx) => (
                      <div key={trackIdx} className="relative h-6 w-full">
                        {trackItems.map((item) => {
                          const { leftPct, widthPct } = getBarGeometry(
                            item.startYear,
                            item.endYear,
                          );
                          const isHovered = hoveredId === item.id;

                          return (
                            <div
                              key={item.id}
                              data-journey-bar={item.id}
                              onMouseEnter={() => setHoveredId(item.id)}
                              onMouseLeave={() => setHoveredId(null)}
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                              className={cn(
                                'absolute inset-y-0 flex items-center rounded-[var(--radius-xs)] ring-1 ring-inset transition-[background-color,box-shadow] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                                isProfessional
                                  ? isHovered
                                    ? 'bg-[var(--accent-soft)] ring-[var(--accent-fill)]'
                                    : 'bg-[var(--accent-soft)] ring-[var(--accent-border)]'
                                  : isHovered
                                    ? 'bg-[var(--surface-raised)] ring-[var(--accent-ink)]'
                                    : 'bg-[var(--surface-raised)] ring-[var(--border-strong)]',
                              )}
                            >
                              <JourneyLogoBadge
                                logoKey={item.logoKey}
                                size="sm"
                                framed={false}
                                decorative
                              />

                              {item.labelPlacement === 'inside' ? (
                                <span className="min-w-0 whitespace-nowrap pl-2 pr-2 font-[family-name:var(--font-sans)] text-sm font-semibold leading-none text-[var(--ink-primary)]">
                                  {item.barLabel}
                                </span>
                              ) : item.labelPlacement === 'left' ? (
                                <span className="pointer-events-none absolute right-full mr-2 whitespace-nowrap font-[family-name:var(--font-sans)] text-sm font-semibold leading-none text-[var(--ink-primary)]">
                                  {item.barLabel}
                                </span>
                              ) : (
                                <span className="pointer-events-none absolute left-full ml-2 whitespace-nowrap font-[family-name:var(--font-sans)] text-sm font-semibold leading-none text-[var(--ink-primary)]">
                                  {item.barLabel}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile condensed shared-axis 2018 -> 2026 Gantt (< 768px, 0 horizontal overflow) */}
      <div
        aria-hidden="true"
        className="border-b border-[var(--hairline)] pb-2 md:hidden"
      >
        <div className="relative h-5 border-b border-[var(--hairline)] font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)] tabular-nums">
          {MOBILE_YEAR_TICKS.map((year) => (
            <span
              key={year}
              className="absolute top-0 leading-none"
              style={{ left: `${getYearPercent(year)}%` }}
            >
              {year}
            </span>
          ))}
        </div>

        <div className="relative pt-2">
          <div className="pointer-events-none absolute inset-0">
            {MOBILE_YEAR_TICKS.map((year) => (
              <span
                key={year}
                className="absolute inset-y-0 w-px bg-[var(--hairline)]"
                style={{ left: `${getYearPercent(year)}%` }}
              />
            ))}
            <span className="absolute inset-y-0 right-0 w-px bg-[var(--hairline)]" />
          </div>

          <div className="relative flex flex-col gap-2">
            {LANES.map((lane) => {
              const tracks = groupByTrack(lane.items);
              const isProfessional = lane.key === 'profesional';

              return (
                <div key={lane.key} className="flex flex-col gap-1">
                  <span className="font-[family-name:var(--font-sans)] text-xs font-semibold leading-none text-[var(--ink-secondary)]">
                    {lane.label}
                  </span>
                  <div className="flex flex-col gap-1">
                    {tracks.map((trackItems, trackIdx) => (
                      <div key={trackIdx} className="relative h-2 w-full">
                        {trackItems.map((item) => {
                          const { leftPct, widthPct } = getBarGeometry(
                            item.startYear,
                            item.endYear,
                          );
                          return (
                            <span
                              key={item.id}
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                              className={cn(
                                'absolute inset-y-0 rounded-full',
                                isProfessional
                                  ? 'bg-[var(--accent-fill)]'
                                  : 'bg-[var(--border-strong)]',
                              )}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact 7-row hairline list directly on canvas paper (0 cards, 0 nested borders) */}
      <ol className="mt-4 border-b border-[var(--hairline)]">
        {ALL_ITEMS.map((item) => {
          const isHovered = hoveredId === item.id;

          return (
            <li
              key={item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                'grid grid-cols-[24px_minmax(0,1fr)] items-start gap-x-3 border-t border-[var(--hairline)] py-2 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:grid-cols-[24px_304px_minmax(0,1fr)_auto] lg:items-center lg:gap-x-4 lg:py-1',
                isHovered && 'bg-[var(--surface-subtle)]',
              )}
            >
              <JourneyLogoBadge logoKey={item.logoKey} size="sm" decorative />

              {/* Mobile top line: Title + Date; Desktop col 2: Title · Role */}
              <div className="min-w-0 lg:contents">
                <div className="flex items-baseline justify-between gap-2 lg:block lg:min-w-0">
                  <div className="min-w-0 font-[family-name:var(--font-sans)] text-sm leading-snug">
                    <span className="font-semibold text-[var(--ink-primary)]">{item.title}</span>
                    <span className="hidden text-[var(--ink-secondary)] lg:inline">
                      {' · '}
                      {item.role}
                    </span>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium lg:hidden',
                      item.current ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                    )}
                  >
                    {item.yearRange}
                  </span>
                </div>

                <p className="mt-1 font-[family-name:var(--font-sans)] text-sm leading-snug text-[var(--ink-secondary)] lg:mt-0">
                  <span className="font-medium text-[var(--ink-primary)] lg:hidden">
                    {item.role}
                    {': '}
                  </span>
                  {item.summary}
                </p>

                <span
                  className={cn(
                    'hidden shrink-0 justify-self-end whitespace-nowrap tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium lg:block',
                    item.current ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                  )}
                >
                  {item.yearRange}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
