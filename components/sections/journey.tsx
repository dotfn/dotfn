'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { JourneyLogoBadge, type JourneyLogoKey } from '@/components/logos/journey-logos';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { GSAP_ENTER } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type LaneKey = 'profesional' | 'academico';
type LabelPlacement = 'inside' | 'left' | 'right';
type MilestoneTier = 'software' | 'prototype' | 'field' | 'continuous' | 'academic';

interface JourneyMilestone {
  id: string;
  lane: LaneKey;
  tier: MilestoneTier;
  track: number;
  logoKey: JourneyLogoKey;
  title: string;
  barLabel: string;
  labelPlacement: LabelPlacement;
  role: string;
  summary: string;
  shortDetail?: string;
  yearRange: string;
  compactYear?: string;
  startYear: number;
  endYear: number;
  current?: boolean;
  pointMilestone?: boolean;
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
    tier: 'software',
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
    tier: 'software',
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
    tier: 'software',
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
  {
    id: 'freelance',
    lane: 'profesional',
    tier: 'software',
    track: 3,
    logoKey: 'freelance',
    title: 'Freelance',
    barLabel: 'Freelance',
    labelPlacement: 'inside',
    role: 'Sitios web locales',
    summary:
      'Sitios para pequeños negocios: Graciela Soria (Joyería y Orfebrería, MdP) y otros sitios para comercios locales.',
    yearRange: '2023 – Actualidad',
    startYear: 2023.0,
    endYear: 2027,
    current: true,
  },
  {
    id: 'menu-r',
    lane: 'profesional',
    tier: 'prototype',
    track: 0,
    logoKey: 'menu-r',
    title: 'menu-r',
    barLabel: 'menu-r (prototipo)',
    labelPlacement: 'left',
    role: 'Prototipo · repo privado',
    summary:
      'De la cocina al código: carta digital en mesa con pedidos a caja y control del local (prototipo).',
    yearRange: 'Dic 2024',
    startYear: 2024 + 11 / 12,
    endYear: 2025.0,
    pointMilestone: true,
  },
  {
    id: 'gastronomia',
    lane: 'profesional',
    tier: 'field',
    track: 2,
    logoKey: 'gastronomia',
    title: 'Gastronomía',
    barLabel: 'Gastronomía',
    labelPlacement: 'inside',
    role: 'Camarero, caja y cocina',
    summary: 'Trabajo en el terreno con clientes y ritmo bajo presión.',
    yearRange: '2023 – 2024',
    startYear: 2023.0,
    endYear: 2024 + 10 / 12,
  },
  {
    id: 'autoformacion',
    lane: 'profesional',
    tier: 'continuous',
    track: 4,
    logoKey: 'autoformacion',
    title: 'Autoformación',
    barLabel: 'Autoformación · aprendizaje continuo',
    labelPlacement: 'inside',
    role: 'Continua',
    summary:
      'Aprendizaje constante: Frontend Mentor, Astro, sistemas de diseño, IA y agentes.',
    yearRange: '2018 – Actualidad',
    startYear: 2018.0,
    endYear: 2027,
    current: true,
  },
];

const ACADEMIC_ITEMS: JourneyMilestone[] = [
  {
    id: 'utn',
    lane: 'academico',
    tier: 'academic',
    track: 0,
    logoKey: 'utn',
    title: 'UTN',
    barLabel: 'UTN · MdP',
    labelPlacement: 'inside',
    role: 'Tecnicatura en Programación',
    summary: 'Mar del Plata: arquitectura, algoritmos e ingeniería de software.',
    shortDetail: 'Tec. en Programación',
    yearRange: '2025 – Actualidad',
    compactYear: '2025 – Act.',
    startYear: 2025.0,
    endYear: 2027,
    current: true,
  },
  {
    id: 'diseno-multimedial',
    lane: 'academico',
    tier: 'academic',
    track: 0,
    logoKey: 'diseno-multimedial',
    title: 'UNLP',
    barLabel: 'UNLP · Diseño Multimedial',
    labelPlacement: 'inside',
    role: 'Lic. en Diseño Multimedial',
    summary: 'Facultad de Artes (3 años): interfaces, UX, prototipado y sistemas visuales.',
    shortDetail: 'Diseño Multimedial',
    yearRange: '2019 – 2022',
    compactYear: '2019 – 2022',
    startYear: 2019.0,
    endYear: 2022.9,
  },
  {
    id: 'artes-audiovisuales',
    lane: 'academico',
    tier: 'academic',
    track: 1,
    logoKey: 'artes-audiovisuales',
    title: 'UNLP',
    barLabel: 'UNLP · Artes Audiovisuales',
    labelPlacement: 'right',
    role: 'Artes Audiovisuales',
    summary: 'Facultad de Artes (1 año): narrativa visual, ritmo y composición digital.',
    shortDetail: 'Artes Audiovisuales',
    yearRange: '2018',
    compactYear: '2018',
    startYear: 2018.0,
    endYear: 2018.9,
  },
  {
    id: 'informatica',
    lane: 'academico',
    tier: 'academic',
    track: 2,
    logoKey: 'informatica',
    title: 'UNLP',
    barLabel: 'UNLP · Informática',
    labelPlacement: 'right',
    role: 'Lic. en Informática',
    summary: 'Facultad de Informática (1 cuatrimestre): lógica de programación y estructuras.',
    shortDetail: 'Lic. en Informática',
    yearRange: '2018',
    compactYear: '2018',
    startYear: 2018.0,
    endYear: 2018.55,
  },
];

const LANES: { key: LaneKey; label: string; items: JourneyMilestone[] }[] = [
  { key: 'profesional', label: 'Profesional', items: PROFESSIONAL_ITEMS },
  { key: 'academico', label: 'Académico', items: ACADEMIC_ITEMS },
];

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

function getDesktopBarClasses(tier: MilestoneTier, isHovered: boolean): string {
  switch (tier) {
    case 'software':
      return isHovered
        ? 'bg-[var(--accent-soft)] ring-1 ring-inset ring-[var(--accent-fill)]'
        : 'bg-[var(--accent-soft)] ring-1 ring-inset ring-[var(--accent-border)]';
    case 'prototype':
      return isHovered
        ? 'border border-dashed border-[var(--accent-fill)] bg-[var(--accent-soft)]'
        : 'border border-dashed border-[var(--accent-border)] bg-[var(--surface-raised)]';
    case 'field':
      return isHovered
        ? 'bg-[var(--surface-subtle)] ring-1 ring-inset ring-[var(--border-strong)]'
        : 'bg-[var(--surface-subtle)] ring-1 ring-inset ring-[var(--border-subtle)]';
    case 'continuous':
      return isHovered
        ? 'border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)]'
        : 'border border-dashed border-[var(--border-subtle)] bg-[var(--surface-canvas)]';
    case 'academic':
      return isHovered
        ? 'bg-[var(--surface-raised)] ring-1 ring-inset ring-[var(--accent-ink)]'
        : 'bg-[var(--surface-raised)] ring-1 ring-inset ring-[var(--border-strong)]';
  }
}

function getMobileBarClass(tier: MilestoneTier): string {
  switch (tier) {
    case 'software':
      return 'bg-[var(--accent-fill)]';
    case 'prototype':
      return 'border border-dashed border-[var(--accent-fill)] bg-[var(--accent-soft)]';
    case 'field':
      return 'bg-[var(--border-subtle)]';
    case 'continuous':
      return 'border border-dashed border-[var(--border-strong)] bg-transparent';
    case 'academic':
      return 'bg-[var(--border-strong)]';
  }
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
        description="Informática, arte, terreno con clientes e ingeniería de punta a punta."
        className="mb-2"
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

            return (
              <div
                key={lane.key}
                className={cn(
                  'flex flex-col lg:flex-row lg:items-stretch',
                  laneIdx > 0 && 'border-t border-[var(--hairline)]',
                )}
              >
                <div className="pt-2 lg:flex lg:w-24 lg:shrink-0 lg:items-center lg:py-1 lg:pr-4">
                  <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-secondary)]">
                    {lane.label}
                  </span>
                </div>

                <div className="relative flex-1 py-1">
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
                    {tracks.map((trackItems, trackIdx) => {
                      const isContinuousTrack =
                        trackItems.length === 1 && trackItems[0]?.tier === 'continuous';

                      return (
                        <div
                          key={trackIdx}
                          className={cn(
                            'relative w-full',
                            isContinuousTrack ? 'h-5' : 'h-6',
                          )}
                        >
                          {trackItems.map((item) => {
                            const { leftPct, widthPct } = getBarGeometry(
                              item.startYear,
                              item.endYear,
                            );
                            const isHovered = hoveredId === item.id;
                            const isContinuous = item.tier === 'continuous';
                            const labelTone =
                              item.tier === 'field' || isContinuous
                                ? 'text-[var(--ink-secondary)]'
                                : 'text-[var(--ink-primary)]';

                            return (
                              <div
                                key={item.id}
                                data-journey-bar={item.id}
                                onMouseEnter={() => setHoveredId(item.id)}
                                onMouseLeave={() => setHoveredId(null)}
                                style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                                className={cn(
                                  'absolute inset-y-0 flex items-center rounded-[var(--radius-xs)] transition-[background-color,box-shadow,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                                  item.pointMilestone && 'min-w-8',
                                  getDesktopBarClasses(item.tier, isHovered),
                                )}
                              >
                                {isContinuous ? (
                                  <span
                                    aria-hidden="true"
                                    className="ml-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-fill)]"
                                  />
                                ) : (
                                  <JourneyLogoBadge
                                    logoKey={item.logoKey}
                                    size="sm"
                                    framed={false}
                                    decorative
                                  />
                                )}

                                {item.labelPlacement === 'inside' ? (
                                  <span
                                    className={cn(
                                      'min-w-0 whitespace-nowrap pl-2 pr-2 font-[family-name:var(--font-sans)] leading-none',
                                      isContinuous
                                        ? 'text-xs font-medium'
                                        : 'text-sm font-semibold',
                                      labelTone,
                                    )}
                                  >
                                    {item.barLabel}
                                  </span>
                                ) : item.labelPlacement === 'left' ? (
                                  <span
                                    className={cn(
                                      'pointer-events-none absolute right-full mr-2 whitespace-nowrap font-[family-name:var(--font-sans)] text-sm font-semibold leading-none',
                                      labelTone,
                                    )}
                                  >
                                    {item.barLabel}
                                  </span>
                                ) : (
                                  <span
                                    className={cn(
                                      'pointer-events-none absolute left-full ml-2 whitespace-nowrap font-[family-name:var(--font-sans)] text-sm font-semibold leading-none',
                                      labelTone,
                                    )}
                                  >
                                    {item.barLabel}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile condensed shared-axis 2018 -> 2026 Gantt (< 768px, 0 horizontal overflow) */}
      <div aria-hidden="true" className="border-b border-[var(--hairline)] pb-2 md:hidden">
        <div className="relative h-5 border-b border-[var(--hairline)] font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)] tabular-nums">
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

              return (
                <div key={lane.key} className="flex flex-col gap-1">
                  <span className="font-[family-name:var(--font-sans)] text-xs font-medium leading-none text-[var(--ink-secondary)]">
                    {lane.label}
                  </span>
                  <div className="flex flex-col gap-1">
                    {tracks.map((trackItems, trackIdx) => {
                      const isContinuousTrack =
                        trackItems.length === 1 && trackItems[0]?.tier === 'continuous';

                      return (
                        <div
                          key={trackIdx}
                          className={cn(
                            'relative w-full',
                            isContinuousTrack ? 'h-1' : 'h-2',
                          )}
                        >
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
                                  item.pointMilestone && 'min-w-2',
                                  getMobileBarClass(item.tier),
                                )}
                              />
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact 7-row hairline list for Profesional directly on canvas paper (0 cards) */}
      <ol aria-label="Hitos profesionales" className="mt-2">
        {PROFESSIONAL_ITEMS.map((item) => {
          const isHovered = hoveredId === item.id;
          const isSubtle = item.tier === 'field' || item.tier === 'continuous';
          const isFreelance = item.id === 'freelance';

          return (
            <li
              key={item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                'grid grid-cols-[24px_minmax(0,1fr)] items-start gap-x-3 border-t border-[var(--hairline)] py-2 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:grid-cols-[24px_264px_minmax(0,1fr)_auto] lg:items-center lg:gap-x-4 lg:py-1',
                isHovered && 'bg-[var(--surface-subtle)]',
              )}
            >
              <JourneyLogoBadge logoKey={item.logoKey} size="sm" decorative />

              {/* Mobile top line: Title + Date; Desktop col 2: Title · Role */}
              <div className="min-w-0 lg:contents">
                <div className="flex items-baseline justify-between gap-2 lg:block lg:min-w-0">
                  <div className="min-w-0 font-[family-name:var(--font-sans)] text-sm leading-snug">
                    <span
                      className={cn(
                        'font-semibold',
                        isSubtle ? 'text-[var(--ink-secondary)]' : 'text-[var(--ink-primary)]',
                      )}
                    >
                      {item.title}
                    </span>
                    <span className="hidden text-[var(--ink-secondary)] lg:inline">
                      {' · '}
                      {item.role}
                    </span>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium lg:hidden',
                      item.current && !isSubtle
                        ? 'text-[var(--accent-ink)]'
                        : 'text-[var(--ink-muted)]',
                    )}
                  >
                    {item.yearRange}
                  </span>
                </div>

                {isFreelance ? (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0 font-[family-name:var(--font-sans)] text-sm leading-snug text-[var(--ink-secondary)]">
                    <span>
                      <span className="font-medium text-[var(--ink-primary)] lg:hidden">
                        {item.role}
                        {': '}
                      </span>
                      Sitios para pequeños negocios:
                    </span>
                    <a
                      href="https://gracielasoria.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Graciela Soria, Joyería y Orfebrería en Mar del Plata"
                      className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-xs)] font-[family-name:var(--font-sans)] text-sm font-medium text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 transition-colors duration-[var(--dur-micro)] hover:decoration-[var(--accent-ink)] lg:min-h-6"
                    >
                      <span className="relative inline-block h-6 w-10 shrink-0 overflow-hidden rounded-[4px] border border-[var(--border-subtle)] bg-[var(--logo-tile-bg)]">
                        <Image
                          src="/assets/graciela-soria-thumb.webp"
                          alt="Captura del sitio web de Graciela Soria, Joyería y Orfebrería en Mar del Plata"
                          width={40}
                          height={24}
                          sizes="40px"
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span>Graciela Soria</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                    <span>y otros sitios para comercios locales.</span>
                  </div>
                ) : (
                  <p className="font-[family-name:var(--font-sans)] text-sm leading-snug text-[var(--ink-secondary)]">
                    <span className="font-medium text-[var(--ink-primary)] lg:hidden">
                      {item.role}
                      {': '}
                    </span>
                    {item.summary}
                  </p>
                )}

                <span
                  className={cn(
                    'hidden shrink-0 justify-self-end whitespace-nowrap tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium lg:block',
                    item.current && !isSubtle
                      ? 'text-[var(--accent-ink)]'
                      : 'text-[var(--ink-muted)]',
                  )}
                >
                  {item.yearRange}
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Compact 4-column Academic hairline strip (2x2 on mobile, 4-col on desktop) */}
      <ol
        aria-label="Formación académica"
        className="grid grid-cols-2 border-y border-[var(--hairline)] lg:grid-cols-4"
      >
        {ACADEMIC_ITEMS.map((item, idx) => {
          const isHovered = hoveredId === item.id;

          return (
            <li
              key={item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={cn(
                'flex items-start gap-2 py-2 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:items-center lg:py-1',
                idx % 2 === 1 && 'border-l border-[var(--hairline)] pl-3 lg:pl-4',
                idx % 2 === 0 && 'pr-3 lg:pr-4',
                idx >= 2 && 'border-t border-[var(--hairline)] lg:border-t-0',
                idx > 0 && 'lg:border-l lg:border-[var(--hairline)] lg:pl-4',
                isHovered && 'bg-[var(--surface-subtle)]',
              )}
            >
              <JourneyLogoBadge logoKey={item.logoKey} size="sm" decorative />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-[family-name:var(--font-sans)] text-sm font-semibold leading-snug text-[var(--ink-primary)]">
                    {item.title}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 whitespace-nowrap tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium',
                      item.current ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                    )}
                  >
                    {item.compactYear ?? item.yearRange}
                  </span>
                </div>
                <p className="truncate font-[family-name:var(--font-sans)] text-xs font-medium leading-snug text-[var(--ink-secondary)]">
                  {item.shortDetail ?? item.role}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
