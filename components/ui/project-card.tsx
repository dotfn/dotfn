'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type Ref,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, ArrowUpRight, Radio } from 'lucide-react';
import { cn } from '@/lib/cn';
import { GithubIcon } from '@/components/icons';
import { SpotlightCard } from '@/components/motion/spotlight-card';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { StatItem } from '@/components/ui/stat-item';
import { useLocale } from '@/components/i18n/locale-provider';
import { localizePath } from '@/lib/i18n/config';

const CARD_COPY = {
  es: {
    openCase: (name: string) => `Ver caso de estudio de ${name}`,
    preview: (name: string) => `Vista previa de ${name}`,
    screenshot: (name: string) => `Captura de ${name}`,
    placeholderMeta: 'Mar del Plata · Agroindustria · Equipo de 4',
    placeholderTitle: 'De problema real a demo funcional',
    placeholderSub: 'Flujo agéntico Human in the Loop con Cursor',
    viewCase: 'Ver caso',
    freshness: 'Simular estado de frescura de BondiMDP',
    live: 'En vivo · 4 min',
    stale: 'Aviso · 18 min',
    tech: (name: string) => `Tecnologías de ${name}`,
    openWeb: (name: string) => `Abrir web de ${name}`,
    openRepo: (name: string) => `Ver código de ${name} en GitHub`,
    readCase: (name: string) => `Leer caso de estudio de ${name}`,
  },
  en: {
    openCase: (name: string) => `Open the ${name} case study`,
    preview: (name: string) => `${name} preview`,
    screenshot: (name: string) => `${name} screenshot`,
    placeholderMeta: 'Mar del Plata · Agribusiness · Team of 4',
    placeholderTitle: 'From a real problem to a working demo',
    placeholderSub: 'Human in the Loop agentic workflow with Cursor',
    viewCase: 'View case',
    freshness: 'Simulate BondiMDP data freshness',
    live: 'Live · 4 min',
    stale: 'Stale · 18 min',
    tech: (name: string) => `${name} tech stack`,
    openWeb: (name: string) => `Open the ${name} website`,
    openRepo: (name: string) => `View the ${name} source on GitHub`,
    readCase: (name: string) => `Read the ${name} case study`,
  },
};

export interface ProjectStat {
  value: string;
  label: string;
}

export interface ProjectMetricsPeriod {
  title: string;
  source: string;
  items: ProjectStat[];
}

export interface ProjectPressItem {
  outlet: string;
  date: string;
  title: string;
  url?: string;
}

export interface ProjectCaseStudy {
  seoTitle: string;
  seoDescription: string;
  h1: string;
  role: string;
  team?: string;
  timeline: string;
  award?: string;
  problem: string;
  approach: string;
  decisions: string[];
  outcome: string;
  metricsPeriods?: ProjectMetricsPeriod[];
  press?: ProjectPressItem[];
  schemaType: 'SoftwareApplication' | 'CreativeWork';
  isEvent?: boolean;
  applicationCategory?: string;
  operatingSystem?: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  year: string;
  highlight: string;
  description: string;
  tech: string[];
  stack?: string[];
  featured: boolean;
  archive?: boolean;
  url?: string;
  urlLabel?: string;
  repoUrl?: string;
  image?: string;
  /** Descriptive alt for photos; screenshots fall back to "Captura de {name}" / "{name} screenshot". */
  imageAlt?: string;
  icon?: string;
  video?: string;
  stats?: ProjectStat[];
  caseStudy?: ProjectCaseStudy;
}

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function ProjectVideoPreview({
  poster,
  videoSrc,
  alt,
}: {
  poster: string;
  videoSrc: string;
  alt: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const [inView, setInView] = useState(false);
  const [hasIntersected, setHasIntersected] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setInView(visible);
        if (visible) setHasIntersected(true);
      },
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (reducedMotion || !inView) {
      video.pause();
      return;
    }
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {});
    }
  }, [inView, reducedMotion]);

  const shouldMountVideo = !reducedMotion && hasIntersected;

  return (
    <div ref={containerRef} className="relative h-full w-full bg-[var(--surface-canvas)]">
      <Image
        src={poster}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 540px"
        className="object-cover transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)] group-hover/media:scale-[1.02]"
      />
      {shouldMountVideo ? (
        <video
          ref={videoRef}
          src={videoSrc}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onCanPlay={() => {
            setVideoReady(true);
            if (inView && !reducedMotion) {
              videoRef.current?.play().catch(() => {});
            }
          }}
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-[var(--dur-editorial)] ease-[var(--ease-editorial)]',
            videoReady ? 'opacity-100' : 'opacity-0',
          )}
        />
      ) : null}
    </div>
  );
}

export interface ProjectCardProps {
  project: ProjectItem;
  freshnessDemo?: 'live' | 'stale';
  onFreshnessChange?: (mode: 'live' | 'stale') => void;
  animateAttr?: boolean;
  headingRef?: Ref<HTMLHeadingElement>;
  showStats?: boolean;
}

export function ProjectCard({
  project,
  freshnessDemo,
  onFreshnessChange,
  animateAttr = false,
  headingRef,
  showStats = true,
}: ProjectCardProps) {
  const liveBtnRef = useRef<HTMLButtonElement>(null);
  const staleBtnRef = useRef<HTMLButtonElement>(null);
  const isBondi = project.id === 'bondimdp';
  const isHackathon = project.id === 'hackathon-cursor-mdp';
  const usesWarmBadge = isBondi || isHackathon;
  const locale = useLocale();
  const t = CARD_COPY[locale];
  const caseHref = localizePath(`/proyectos/${project.id}`, locale);

  const handleFreshnessKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!onFreshnessChange || !freshnessDemo) return;
    if (
      event.key === 'ArrowRight' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp'
    ) {
      event.preventDefault();
      const next = freshnessDemo === 'live' ? 'stale' : 'live';
      onFreshnessChange(next);
      (next === 'live' ? liveBtnRef : staleBtnRef).current?.focus();
    }
  };

  return (
    <div
      id={`project-${project.id}`}
      {...(animateAttr ? { 'data-project-card': '' } : {})}
      className="flex h-full scroll-mt-24"
    >
      <SpotlightCard className="group/card card-material flex h-full w-full flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] transition-[border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--border-strong)]">
        {/* Full-bleed edge-to-edge media stage (zero nested bezel) */}
        <div className="relative overflow-hidden border-b border-[var(--hairline)] bg-[var(--surface-canvas)]">
          <Link
            href={caseHref}
            tabIndex={-1}
            aria-label={t.openCase(project.name)}
            className="group/media relative block aspect-[16/10] w-full overflow-hidden bg-[var(--surface-canvas)]"
          >
            {project.video && project.image ? (
              <ProjectVideoPreview
                poster={project.image}
                videoSrc={project.video}
                alt={project.imageAlt ?? t.preview(project.name)}
              />
            ) : project.image ? (
              <Image
                src={project.image}
                alt={project.imageAlt ?? t.screenshot(project.name)}
                fill
                sizes="(max-width: 768px) 100vw, 540px"
                className="object-cover transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)] group-hover/media:scale-[1.02]"
              />
            ) : (
              <div className="surface-grid-subtle flex h-full w-full flex-col justify-between bg-[var(--warm-soft)] p-6">
                <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--warm-ink)]">
                  {t.placeholderMeta}
                </span>
                <div>
                  <span className="block font-[family-name:var(--font-sans)] text-[1.375rem] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--warm-ink)]">
                    {t.placeholderTitle}
                  </span>
                  <span className="mt-2 block font-[family-name:var(--font-sans)] text-sm font-medium text-[var(--warm-ink)]">
                    {t.placeholderSub}
                  </span>
                </div>
              </div>
            )}

            {/* Fine-pointer hover pill */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 z-10 hidden items-center gap-1 rounded-[var(--radius-xs)] bg-[var(--accent-fill)] px-3 py-1 font-[family-name:var(--font-sans)] text-xs font-semibold leading-snug text-[var(--accent-on-fill)] opacity-0 translate-y-1 transition-[opacity,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:inline-flex group-hover/media:translate-y-0 group-hover/media:opacity-100"
            >
              <span>{t.viewCase}</span>
              <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </span>
          </Link>

          {isBondi && freshnessDemo && onFreshnessChange ? (
            <div
              role="radiogroup"
              aria-label={t.freshness}
              onClick={(event) => event.stopPropagation()}
              className="absolute bottom-3 left-3 z-20 inline-flex max-w-[calc(100%-24px)] flex-wrap items-center gap-2"
            >
              <button
                ref={liveBtnRef}
                type="button"
                role="radio"
                aria-checked={freshnessDemo === 'live'}
                tabIndex={freshnessDemo === 'live' ? 0 : -1}
                onKeyDown={handleFreshnessKeyDown}
                onClick={(event) => {
                  event.stopPropagation();
                  onFreshnessChange('live');
                }}
                className={cn(
                  'tabular-nums inline-flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-[var(--radius-sm)] border px-3 py-1 font-[family-name:var(--font-sans)] text-xs font-semibold leading-none shadow-[var(--shadow-float)] transition-[background-color,color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] active:scale-[0.98] sm:px-3 lg:min-h-8',
                  freshnessDemo === 'live'
                    ? 'border-transparent bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                    : 'border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                )}
              >
                <Radio size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>{t.live}</span>
              </button>
              <button
                ref={staleBtnRef}
                type="button"
                role="radio"
                aria-checked={freshnessDemo === 'stale'}
                tabIndex={freshnessDemo === 'stale' ? 0 : -1}
                onKeyDown={handleFreshnessKeyDown}
                onClick={(event) => {
                  event.stopPropagation();
                  onFreshnessChange('stale');
                }}
                className={cn(
                  'tabular-nums inline-flex min-h-11 cursor-pointer items-center justify-center gap-1 rounded-[var(--radius-sm)] border px-3 py-1 font-[family-name:var(--font-sans)] text-xs font-semibold leading-none shadow-[var(--shadow-float)] transition-[background-color,color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] active:scale-[0.98] sm:px-3 lg:min-h-8',
                  freshnessDemo === 'stale'
                    ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm-ink)]'
                    : 'border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                )}
              >
                <AlertTriangle size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>{t.stale}</span>
              </button>
            </div>
          ) : null}
        </div>

        {/* Content body: high-contrast hierarchy (22px Bold title > 15px 1-line desc > 12px meta) */}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {project.icon ? (
                  <Image
                    src={project.icon}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 shrink-0 rounded-[var(--radius-xs)] object-cover"
                  />
                ) : null}
                <h3
                  ref={headingRef}
                  tabIndex={headingRef ? -1 : undefined}
                  className="text-[1.375rem] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]"
                >
                  <Link
                    href={caseHref}
                    className="inline-flex min-h-11 items-center transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] lg:min-h-0"
                  >
                    {project.name}
                  </Link>
                </h3>
              </div>
              <span className="tabular-nums mt-1 block font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
                {project.category} · {project.year}
              </span>
            </div>

            <Chip variant={usesWarmBadge ? 'warm' : 'accent'} shape="pill" className="shrink-0">
              {project.highlight}
            </Chip>
          </div>

          {/* 1-line summary */}
          <p className="mt-3 flex-1 text-[15px] leading-[1.45] text-[var(--ink-secondary)]">
            {project.description}
          </p>

          {/* Compact telemetry strip (shown on /proyectos index when enabled) */}
          {showStats && project.stats && project.stats.length > 0 ? (
            <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              {project.stats.map((stat) => (
                <StatItem key={stat.label} value={stat.value} label={stat.label} variant="compact" />
              ))}
            </dl>
          ) : null}

          {/* Stack tags + action links */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-3">
            <ul className="flex flex-wrap gap-2" aria-label={t.tech(project.name)}>
              {project.tech.map((tech) => (
                <li key={tech}>
                  <Chip variant="neutral" shape="tag">
                    {tech}
                  </Chip>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4">
              {project.url ? (
                <Button
                  href={project.url}
                  variant="link"
                  size="sm"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.openWeb(project.name)}
                >
                  <span>Web</span>
                  <ArrowUpRight
                    size={14}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Button>
              ) : null}

              {project.repoUrl ? (
                <Button
                  href={project.repoUrl}
                  variant="link"
                  size="sm"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.openRepo(project.name)}
                  className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  <GithubIcon size={14} aria-hidden="true" />
                  <span>GitHub</span>
                  <ArrowUpRight
                    size={14}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Button>
              ) : null}

              {!project.url && !project.repoUrl ? (
                <Button
                  href={caseHref}
                  variant="link"
                  size="sm"
                  aria-label={t.readCase(project.name)}
                >
                  <span>{t.viewCase}</span>
                  <ArrowRight
                    size={14}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5"
                  />
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}
