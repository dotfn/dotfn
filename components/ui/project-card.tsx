'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type Ref } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AlertTriangle, ArrowRight, ArrowUpRight, Radio } from 'lucide-react';
import { cn } from '@/lib/cn';
import { GithubIcon } from '@/components/icons';
import { SpotlightCard } from '@/components/motion/spotlight-card';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { StatItem } from '@/components/ui/stat-item';

export interface ProjectStat {
  value: string;
  label: string;
}

export interface ProjectCaseStudy {
  seoTitle: string;
  seoDescription: string;
  h1: string;
  role: string;
  timeline: string;
  problem: string;
  approach: string;
  decisions: string[];
  outcome: string;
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
          poster={poster}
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
  const isBondi = project.id === 'bondimdp';
  const isHackathon = project.id === 'hackathon-cursor-mdp';
  const usesWarmBadge = isBondi || isHackathon;
  const caseHref = `/proyectos/${project.id}`;

  return (
    <div
      id={`project-${project.id}`}
      {...(animateAttr ? { 'data-project-card': '' } : {})}
      className="flex h-full scroll-mt-24"
    >
      <SpotlightCard className="group/card card-material flex h-full w-full flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] transition-[border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--border-strong)]">
        {/* Single-frame media stage: outer 20px - padding 8px = inner 12px */}
        <div className="p-2">
          <div className="relative overflow-hidden rounded-[12px] bg-[var(--surface-canvas)]">
            <Link
              href={caseHref}
              aria-label={`Ver caso de estudio de ${project.name}`}
              className="group/media relative block aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[var(--surface-canvas)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              {project.video && project.image ? (
                <ProjectVideoPreview
                  poster={project.image}
                  videoSrc={project.video}
                  alt={`Vista previa de ${project.name}`}
                />
              ) : project.image ? (
                <Image
                  src={project.image}
                  alt={`Captura de ${project.name}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 540px"
                  className="object-cover transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)] group-hover/media:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between bg-[var(--warm-soft)] p-5">
                  <span className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--warm-ink)]">
                    Agroindustria · Equipo de 4
                  </span>
                  <div>
                    <span className="tabular-nums block font-[family-name:var(--font-mono)] text-4xl font-bold leading-none tracking-[-0.03em] text-[var(--warm-ink)] sm:text-5xl">
                      &lt;6h
                    </span>
                    <span className="mt-2 block text-xs font-medium text-[var(--warm-ink)]">
                      De problema real a solución funcional con agentes IA
                    </span>
                  </div>
                </div>
              )}

              {/* Fine-pointer hover pill */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-3 z-10 hidden items-center gap-1 rounded-[var(--radius-pill)] bg-[var(--accent-fill)] px-3 py-1 font-[family-name:var(--font-sans)] text-[13px] font-semibold leading-snug text-[var(--accent-on-fill)] opacity-0 translate-y-1 transition-[opacity,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] [@media(hover:hover)_and_(pointer:fine)]:inline-flex group-hover/media:translate-y-0 group-hover/media:opacity-100 group-focus-visible/media:translate-y-0 group-focus-visible/media:opacity-100"
              >
                <span>Ver caso</span>
                <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </Link>

            {isBondi && freshnessDemo && onFreshnessChange ? (
              <div
                onClick={(event) => event.stopPropagation()}
                className="absolute bottom-3 left-3 z-20 flex max-w-[calc(100%-24px)] flex-wrap items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-glass)] p-1 backdrop-blur-sm"
              >
                <span
                  className={cn(
                    'tabular-nums inline-flex items-center gap-1 rounded-[var(--radius-xs)] border px-2 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold leading-none',
                    freshnessDemo === 'live'
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm-ink)]',
                  )}
                >
                  {freshnessDemo === 'live' ? (
                    <>
                      <Radio size={14} strokeWidth={1.75} aria-hidden="true" />
                      <span>En vivo · 4 min</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={14} strokeWidth={1.75} aria-hidden="true" />
                      <span>Sin actualizar</span>
                    </>
                  )}
                </span>

                <div
                  className="inline-flex items-center gap-1"
                  role="group"
                  aria-label="Simular estado de frescura de BondiMDP"
                >
                  <button
                    type="button"
                    aria-pressed={freshnessDemo === 'live'}
                    onClick={(event) => {
                      event.stopPropagation();
                      onFreshnessChange('live');
                    }}
                    className={cn(
                      'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold leading-none transition-[background-color,color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] active:scale-[0.98] lg:min-h-8',
                      freshnessDemo === 'live'
                        ? 'border-transparent bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                        : 'border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-primary)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]',
                    )}
                  >
                    En vivo
                  </button>
                  <button
                    type="button"
                    aria-pressed={freshnessDemo === 'stale'}
                    onClick={(event) => {
                      event.stopPropagation();
                      onFreshnessChange('stale');
                    }}
                    className={cn(
                      'inline-flex min-h-11 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] border px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold leading-none transition-[background-color,color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] active:scale-[0.98] lg:min-h-8',
                      freshnessDemo === 'stale'
                        ? 'border-transparent bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                        : 'border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-primary)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]',
                    )}
                  >
                    Aviso
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Content body */}
        <div className="flex flex-1 flex-col px-4 pb-4 pt-3 sm:px-5 sm:pb-5 sm:pt-4">
          {/* Header: highlight chip drops below title under 640px so title never truncates */}
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {project.icon ? (
                  <Image
                    src={project.icon}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 shrink-0 rounded-[var(--radius-xs)] border border-[var(--border-subtle)] object-cover"
                  />
                ) : null}
                <h3
                  ref={headingRef}
                  tabIndex={headingRef ? -1 : undefined}
                  className="text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]"
                >
                  <Link
                    href={caseHref}
                    className="transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)]"
                  >
                    {project.name}
                  </Link>
                </h3>
              </div>
              <span className="tabular-nums mt-1 block font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                {project.category} · {project.year}
              </span>
            </div>

            <Chip variant={usesWarmBadge ? 'warm' : 'accent'} shape="pill" className="shrink-0 font-semibold">
              {project.highlight}
            </Chip>
          </div>

          {/* Concise summary */}
          <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {project.description}
          </p>

          {/* Compact telemetry strip */}
          {showStats && project.stats && project.stats.length > 0 ? (
            <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              {project.stats.map((stat) => (
                <StatItem key={stat.label} value={stat.value} label={stat.label} variant="compact" />
              ))}
            </dl>
          ) : null}

          {/* Stack tags + action links */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-3">
            <ul className="flex flex-wrap gap-2" aria-label={`Tecnologías de ${project.name}`}>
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
                  size="md"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir web de ${project.name}`}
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
                  size="md"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver código de ${project.name} en GitHub`}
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
                  size="md"
                  aria-label={`Leer caso de estudio de ${project.name}`}
                >
                  <span>Ver caso</span>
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
