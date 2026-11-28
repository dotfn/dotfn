'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { AlertTriangle, ArrowUpRight, Radio } from 'lucide-react';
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

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  year: string;
  highlight: string;
  description: string;
  tech: string[];
  featured: boolean;
  archive?: boolean;
  url?: string;
  urlLabel?: string;
  repoUrl?: string;
  image?: string;
  icon?: string;
  video?: string;
  stats?: ProjectStat[];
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
    <div
      ref={containerRef}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--hairline)] bg-[var(--surface-canvas)]"
    >
      <Image
        src={poster}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, 540px"
        className="object-cover transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)] group-hover/card:scale-[1.02]"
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
}

export function ProjectCard({
  project,
  freshnessDemo,
  onFreshnessChange,
  animateAttr = false,
}: ProjectCardProps) {
  const isBondi = project.id === 'bondimdp';
  const isHackathon = project.id === 'hackathon-cursor-mdp';
  const usesWarmBadge = isBondi || isHackathon;

  return (
    <div
      id={`project-${project.id}`}
      {...(animateAttr ? { 'data-project-card': '' } : {})}
      className="flex h-full scroll-mt-24"
    >
      <SpotlightCard className="group/card flex h-full w-full flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4 transition-[border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--border-strong)] sm:p-5">
        {/* Visual Stage — concentric bezel framing */}
        <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-2">
          {project.video && project.image ? (
            <ProjectVideoPreview
              poster={project.image}
              videoSrc={project.video}
              alt={`Vista previa de ${project.name}`}
            />
          ) : project.image ? (
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--hairline)] bg-[var(--surface-canvas)]">
              <Image
                src={project.image}
                alt={`Captura de ${project.name}`}
                fill
                sizes="(max-width: 768px) 100vw, 540px"
                className="object-cover transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)] group-hover/card:scale-[1.02]"
              />
            </div>
          ) : (
            <div className="flex aspect-[16/10] w-full flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--warm-border)] bg-[var(--warm-soft)] p-5">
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

          {isBondi && freshnessDemo && onFreshnessChange ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1">
              {freshnessDemo === 'live' ? (
                <Chip variant="accent" shape="pill">
                  <Radio size={13} aria-hidden="true" />
                  <span>511 · 4 min · GPS en vivo</span>
                </Chip>
              ) : (
                <Chip variant="warm" shape="pill">
                  <AlertTriangle size={13} aria-hidden="true" />
                  <span>511 · Sin actualizar (6 min)</span>
                </Chip>
              )}

              <div
                className="inline-flex items-center gap-1"
                role="group"
                aria-label="Simular estado de frescura de BondiMDP"
              >
                <Button
                  size="sm"
                  variant={freshnessDemo === 'live' ? 'primary' : 'secondary'}
                  aria-pressed={freshnessDemo === 'live'}
                  onClick={() => onFreshnessChange('live')}
                  className="font-[family-name:var(--font-mono)]"
                >
                  En vivo
                </Button>
                <Button
                  size="sm"
                  variant={freshnessDemo === 'stale' ? 'primary' : 'secondary'}
                  aria-pressed={freshnessDemo === 'stale'}
                  onClick={() => onFreshnessChange('stale')}
                  className="font-[family-name:var(--font-mono)]"
                >
                  Aviso
                </Button>
              </div>
            </div>
          ) : null}
        </div>

        {/* Crisp 1-row header */}
        <div className="mt-4 flex items-start justify-between gap-3">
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
              <h3 className="truncate text-lg font-bold leading-snug tracking-[-0.015em] text-[var(--ink-primary)]">
                {project.name}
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
        {project.stats && project.stats.length > 0 ? (
          <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            {project.stats.map((stat) => (
              <StatItem key={stat.label} value={stat.value} label={stat.label} variant="compact" />
            ))}
          </dl>
        ) : null}

        {/* Stack tags + unified action links */}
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

          {project.url || project.repoUrl ? (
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
                    size={13}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </SpotlightCard>
    </div>
  );
}
