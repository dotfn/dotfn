'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { JourneyLogoBadge, type JourneyLogoKey } from '@/components/logos/journey-logos';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { GSAP_ENTER, MOTION_DUR, MOTION_EASE, MOTION_SPRING } from '@/lib/motion';
import { localizePath, type Locale } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';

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
    summary: 'Sistemas internos y producto digital full-time.',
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
    role: 'Cofundador & Frontend',
    summary: 'PWA de colectivos en vivo.',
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
    summary: 'dotphin, macroblank, lumus-control y brewmenu.',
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
    summary: 'Carta digital en mesa con pedidos a caja (prototipo).',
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
    summary: 'Atención al cliente, caja y cocina bajo presión.',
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
    summary: 'Frontend, sistemas de diseño, IA y agentes.',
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
    shortDetail: 'Tec. en Programación · algoritmos e ingeniería',
    yearRange: '2025 – 2026',
    compactYear: '2025 – 2026',
    startYear: 2025.0,
    endYear: 2026.5,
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
    summary:
      'Facultad de Artes (3 años): interfaces, UX, prototipado y videojuego con alfombra sensorizada (+100 personas).',
    shortDetail: 'Diseño Multimedial · UX y juego con sensores',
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
    shortDetail: 'Artes Audiovisuales · ritmo y composición',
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
    shortDetail: 'Lic. en Informática · lógica y estructuras',
    yearRange: '2018',
    compactYear: '2018',
    startYear: 2018.0,
    endYear: 2018.55,
  },
];

type MilestoneText = Pick<JourneyMilestone, 'barLabel' | 'role' | 'summary' | 'yearRange'> &
  Partial<Pick<JourneyMilestone, 'title' | 'shortDetail' | 'compactYear'>>;

// English copy per milestone id; dates, tracks and geometry stay in the Spanish source above.
const MILESTONES_EN: Record<string, MilestoneText> = {
  'grupo-becon': {
    barLabel: 'Grupo Becon',
    role: 'Full Stack Engineer',
    summary: 'Internal systems and digital product, full-time.',
    yearRange: 'Sep 2026 – Present',
  },
  bondimdp: {
    barLabel: 'BondiMDP',
    role: 'Co-founder & Frontend',
    summary: 'Live bus arrivals PWA.',
    yearRange: 'Jan 2026 – Present',
  },
  'productos-propios': {
    title: 'Own products',
    barLabel: 'Own products',
    role: 'dotfn',
    summary: 'dotphin, macroblank, lumus-control and brewmenu.',
    yearRange: '2025 – Present',
  },
  freelance: {
    barLabel: 'Freelance',
    role: 'Local websites',
    summary:
      'Sites for small businesses: Graciela Soria (jewelry and goldsmithing, MdP) and other sites for local shops.',
    yearRange: '2023 – Present',
  },
  'menu-r': {
    barLabel: 'menu-r (prototype)',
    role: 'Prototype · private repo',
    summary: 'Digital table menu with orders to the register (prototype).',
    yearRange: 'Dec 2024',
  },
  gastronomia: {
    title: 'Hospitality',
    barLabel: 'Hospitality',
    role: 'Waiter, register and kitchen',
    summary: 'Customers, register and kitchen, under pressure.',
    yearRange: '2023 – 2024',
  },
  autoformacion: {
    title: 'Self-taught',
    barLabel: 'Self-taught · always learning',
    role: 'Ongoing',
    summary: 'Frontend, design systems, AI and agents.',
    yearRange: '2018 – Present',
  },
  utn: {
    barLabel: 'UTN · MdP',
    role: 'Associate Degree in Programming',
    summary: 'Mar del Plata: architecture, algorithms and software engineering.',
    shortDetail: 'Programming degree · algorithms and engineering',
    yearRange: '2025 – 2026',
    compactYear: '2025 – 2026',
  },
  'diseno-multimedial': {
    barLabel: 'UNLP · Multimedia Design',
    role: 'B.A. in Multimedia Design',
    summary:
      'School of Arts (3 years): interfaces, UX, prototyping and a sensor-mat video game (100+ players).',
    shortDetail: 'Multimedia Design · UX and a sensor game',
    yearRange: '2019 – 2022',
  },
  'artes-audiovisuales': {
    barLabel: 'UNLP · Audiovisual Arts',
    role: 'Audiovisual Arts',
    summary: 'School of Arts (1 year): visual storytelling, rhythm and digital composition.',
    shortDetail: 'Audiovisual Arts · rhythm and composition',
    yearRange: '2018',
  },
  informatica: {
    barLabel: 'UNLP · Computer Science',
    role: 'B.S. in Computer Science',
    summary: 'School of Computer Science (1 semester): programming logic and data structures.',
    shortDetail: 'Computer Science · logic and structures',
    yearRange: '2018',
  },
};

function localizeItems(items: JourneyMilestone[], locale: Locale): JourneyMilestone[] {
  if (locale === 'es') return items;
  return items.map((item) => ({ ...item, ...MILESTONES_EN[item.id] }));
}

const JOURNEY_COPY = {
  es: {
    title: 'Producto, diseño y código',
    description: 'Del diseño multimedial a ingeniería full stack.',
    cv: 'Ver CV completo',
    timeline: 'Línea de tiempo profesional y académica 2018 a 2026',
    professional: 'Profesional',
    academic: 'Académico',
    milestones: 'Hitos profesionales',
    education: 'Formación académica',
    freelanceLead: 'Sitios para pequeños negocios:',
    freelanceTail: 'y otros sitios para comercios locales.',
    gracielaTitle: 'Graciela Soria, Joyería y Orfebrería en Mar del Plata',
    gracielaAlt: 'Captura del sitio web de Graciela Soria, Joyería y Orfebrería en Mar del Plata',
  },
  en: {
    title: 'Product, design and code',
    description: 'From multimedia design to full stack engineering.',
    cv: 'See the full CV',
    timeline: 'Professional and academic timeline, 2018 to 2026',
    professional: 'Professional',
    academic: 'Academic',
    milestones: 'Professional milestones',
    education: 'Education',
    freelanceLead: 'Sites for small businesses:',
    freelanceTail: 'and other sites for local shops.',
    gracielaTitle: 'Graciela Soria, jewelry and goldsmithing in Mar del Plata',
    gracielaAlt: 'Screenshot of the Graciela Soria website, a jewelry and goldsmithing studio in Mar del Plata',
  },
};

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

function JourneyLogoLoupe({
  logoKey,
  align = 'left',
}: {
  logoKey: JourneyLogoKey;
  align?: 'left' | 'right';
}) {
  return (
    <m.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.38, y: 10, rotate: align === 'right' ? 6 : -6, filter: 'blur(3px)' }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        rotate: 0,
        filter: 'blur(0px)',
        transition: {
          scale: MOTION_SPRING.lift,
          y: MOTION_SPRING.lift,
          rotate: MOTION_SPRING.lift,
          opacity: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
          filter: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
        },
      }}
      exit={{
        opacity: 0,
        scale: 0.38,
        y: 8,
        rotate: align === 'right' ? -4 : 4,
        filter: 'blur(3px)',
        transition: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
      }}
      style={{
        transformOrigin: align === 'right' ? 'calc(100% - 12px) calc(100% + 12px)' : '12px calc(100% + 12px)',
      }}
      className={cn(
        'pointer-events-none absolute bottom-full z-30 mb-2 hidden will-change-transform md:block',
        align === 'left' ? 'left-0' : 'right-0',
      )}
    >
      <JourneyLogoBadge logoKey={logoKey} size="preview" highlighted decorative />
    </m.div>
  );
}

export function Journey() {
  const locale = useLocale();
  const t = JOURNEY_COPY[locale];
  const PROFESSIONAL = localizeItems(PROFESSIONAL_ITEMS, locale);
  const ACADEMIC = localizeItems(ACADEMIC_ITEMS, locale);
  const LANES: { key: LaneKey; label: string; items: JourneyMilestone[] }[] = [
    { key: 'profesional', label: t.professional, items: PROFESSIONAL },
    { key: 'academico', label: t.academic, items: ACADEMIC },
  ];
  const scopeRef = useRef<HTMLElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [gracielaPreviewOpen, setGracielaPreviewOpen] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<{
    id: string;
    surface: 'bar' | 'pro-icon' | 'academic';
  } | null>(null);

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
        title={t.title}
        description={t.description}
        className="mb-2"
        dataAttr={{ 'data-journey-heading': '' }}
        action={
          <Button href={localizePath('/cv', locale)} variant="link" size="md">
            <span>{t.cv}</span>
            <ArrowRight
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
            />
          </Button>
        }
      />

      {/* Desktop shared-axis 2018 -> 2026 Gantt chart (>= 768px) */}
      <div
        role="region"
        aria-label={t.timeline}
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
            const laneHasPreview =
              previewTarget?.surface === 'bar' &&
              lane.items.some((item) => item.id === previewTarget.id);

            return (
              <div
                key={lane.key}
                className={cn(
                  'relative flex flex-col lg:flex-row lg:items-stretch',
                  laneIdx > 0 && 'border-t border-[var(--hairline)]',
                  laneHasPreview && 'z-20',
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
                      const trackHasPreview =
                        previewTarget?.surface === 'bar' &&
                        trackItems.some((item) => item.id === previewTarget.id);

                      return (
                        <div
                          key={trackIdx}
                          className={cn(
                            'relative w-full',
                            isContinuousTrack ? 'h-5' : 'h-6',
                            trackHasPreview && 'z-20',
                          )}
                        >
                          {trackItems.map((item) => {
                            const { leftPct, widthPct } = getBarGeometry(
                              item.startYear,
                              item.endYear,
                            );
                            const isHovered = hoveredId === item.id;
                            const showBarPreview =
                              previewTarget?.surface === 'bar' && previewTarget.id === item.id;
                            const isContinuous = item.tier === 'continuous';
                            const loupeAlign: 'left' | 'right' = leftPct > 85 ? 'right' : 'left';
                            const labelTone =
                              item.tier === 'field' || isContinuous
                                ? 'text-[var(--ink-secondary)]'
                                : 'text-[var(--ink-primary)]';

                            return (
                              <div
                                key={item.id}
                                data-journey-bar={item.id}
                                onMouseEnter={() => {
                                  setHoveredId(item.id);
                                  setPreviewTarget({ id: item.id, surface: 'bar' });
                                }}
                                onMouseLeave={() => {
                                  setHoveredId(null);
                                  setPreviewTarget(null);
                                }}
                                style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                                className={cn(
                                  'absolute inset-y-0 flex items-center rounded-[var(--radius-xs)] transition-[background-color,box-shadow,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                                  item.pointMilestone && 'min-w-8',
                                  showBarPreview && 'z-20',
                                  getDesktopBarClasses(item.tier, isHovered),
                                )}
                              >
                                <AnimatePresence>
                                  {showBarPreview ? (
                                    <JourneyLogoLoupe
                                      key={item.id}
                                      logoKey={item.logoKey}
                                      align={loupeAlign}
                                    />
                                  ) : null}
                                </AnimatePresence>

                                {isContinuous ? (
                                  <span
                                    aria-hidden="true"
                                    className="ml-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-fill)]"
                                  />
                                ) : (
                                  <span
                                    className={cn(
                                      'inline-flex shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                                      showBarPreview && 'scale-95',
                                    )}
                                  >
                                    <JourneyLogoBadge
                                      logoKey={item.logoKey}
                                      size="sm"
                                      highlighted={isHovered}
                                      decorative
                                    />
                                  </span>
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
      <ol aria-label={t.milestones} className="mt-2">
        {PROFESSIONAL.map((item) => {
          const isHovered = hoveredId === item.id;
          const showIconPreview =
            previewTarget?.surface === 'pro-icon' && previewTarget.id === item.id;
          const isSubtle = item.tier === 'field' || item.tier === 'continuous';
          const isFreelance = item.id === 'freelance';

          return (
            <li
              key={item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => {
                setHoveredId(null);
                setPreviewTarget((prev) =>
                  prev?.surface === 'pro-icon' && prev.id === item.id ? null : prev,
                );
              }}
              className={cn(
                'hover-row relative -mx-2 grid grid-cols-[24px_minmax(0,1fr)] items-start gap-x-3 border-t border-[var(--hairline)] px-2 py-2 lg:grid-cols-[24px_264px_minmax(0,1fr)_auto] lg:items-center lg:gap-x-4 lg:py-1',
                (showIconPreview || (isFreelance && gracielaPreviewOpen)) && 'z-20',
              )}
              data-hover={isHovered}
            >
              <span
                onMouseEnter={() => setPreviewTarget({ id: item.id, surface: 'pro-icon' })}
                onMouseLeave={() =>
                  setPreviewTarget((prev) =>
                    prev?.surface === 'pro-icon' && prev.id === item.id ? null : prev,
                  )
                }
                className="relative inline-flex shrink-0"
              >
                <AnimatePresence>
                  {showIconPreview ? (
                    <JourneyLogoLoupe key={item.id} logoKey={item.logoKey} align="left" />
                  ) : null}
                </AnimatePresence>
                <span
                  className={cn(
                    'inline-flex shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                    showIconPreview && 'scale-95',
                  )}
                >
                  <JourneyLogoBadge
                    logoKey={item.logoKey}
                    size="sm"
                    highlighted={isHovered}
                    decorative
                  />
                </span>
              </span>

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
                      {t.freelanceLead}
                    </span>
                    <a
                      href="https://gracielasoria.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t.gracielaTitle}
                      onMouseEnter={() => setGracielaPreviewOpen(true)}
                      onMouseLeave={() => setGracielaPreviewOpen(false)}
                      onFocus={() => setGracielaPreviewOpen(true)}
                      onBlur={() => setGracielaPreviewOpen(false)}
                      className="relative inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-xs)] font-[family-name:var(--font-sans)] text-sm font-medium text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 transition-colors duration-[var(--dur-micro)] hover:decoration-[var(--accent-ink)] lg:min-h-6"
                    >
                      <AnimatePresence>
                        {gracielaPreviewOpen ? (
                          <m.span
                            aria-hidden="true"
                            initial={{ opacity: 0, scale: 0.24, y: 12, rotate: -3, filter: 'blur(3px)' }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                              y: 0,
                              rotate: 0,
                              filter: 'blur(0px)',
                              transition: {
                                scale: MOTION_SPRING.lift,
                                y: MOTION_SPRING.lift,
                                rotate: MOTION_SPRING.lift,
                                opacity: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
                                filter: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
                              },
                            }}
                            exit={{
                              opacity: 0,
                              scale: 0.24,
                              y: 10,
                              rotate: 2,
                              filter: 'blur(3px)',
                              transition: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
                            }}
                            style={{ transformOrigin: '20px calc(100% + 12px)' }}
                            className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 hidden aspect-[16/10] w-72 overflow-hidden rounded-[var(--radius-inner)] border border-[var(--border-strong)] bg-[var(--logo-tile-bg)] shadow-[var(--shadow-float)] will-change-transform md:block"
                          >
                            <Image
                              src="/assets/graciela-soria-preview.webp"
                              alt=""
                              fill
                              sizes="288px"
                              className="object-cover object-top"
                            />
                          </m.span>
                        ) : null}
                      </AnimatePresence>
                      <span
                        className={cn(
                          'relative inline-block h-6 w-10 shrink-0 overflow-hidden rounded-[var(--radius-xs)] border bg-[var(--logo-tile-bg)] transition-[border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                          gracielaPreviewOpen
                            ? 'scale-95 border-[var(--accent-ink)]'
                            : 'border-[var(--border-strong)]',
                        )}
                      >
                        <Image
                          src="/assets/graciela-soria-thumb.webp"
                          alt={t.gracielaAlt}
                          width={40}
                          height={24}
                          sizes="40px"
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span>Graciela Soria</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                    <span>{t.freelanceTail}</span>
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
        aria-label={t.education}
        className="grid grid-cols-2 border-y border-[var(--hairline)] lg:grid-cols-4"
      >
        {ACADEMIC.map((item, idx) => {
          const isHovered = hoveredId === item.id;
          const showAcademicPreview =
            previewTarget?.surface === 'academic' && previewTarget.id === item.id;

          return (
            <li
              key={item.id}
              onMouseEnter={() => {
                setHoveredId(item.id);
                setPreviewTarget({ id: item.id, surface: 'academic' });
              }}
              onMouseLeave={() => {
                setHoveredId(null);
                setPreviewTarget(null);
              }}
              className={cn(
                'relative flex items-start gap-2 py-2 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:items-center lg:py-1',
                idx % 2 === 1 && 'border-l border-[var(--hairline)] pl-3 lg:pl-4',
                idx % 2 === 0 && 'pr-3 lg:pr-4',
                idx >= 2 && 'border-t border-[var(--hairline)] lg:border-t-0',
                idx > 0 && 'lg:border-l lg:border-[var(--hairline)] lg:pl-4',
                isHovered && 'bg-[var(--surface-subtle)]',
                showAcademicPreview && 'z-20',
              )}
            >
              <span className="relative inline-flex shrink-0">
                <AnimatePresence>
                  {showAcademicPreview ? (
                    <JourneyLogoLoupe
                      key={item.id}
                      logoKey={item.logoKey}
                      align="left"
                    />
                  ) : null}
                </AnimatePresence>
                <span
                  className={cn(
                    'inline-flex shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                    showAcademicPreview && 'scale-95',
                  )}
                >
                  <JourneyLogoBadge
                    logoKey={item.logoKey}
                    size="sm"
                    highlighted={isHovered}
                    decorative
                  />
                </span>
              </span>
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
