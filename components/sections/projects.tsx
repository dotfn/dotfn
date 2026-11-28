'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AlertTriangle, ArrowUpRight, ChevronDown, ChevronUp, Radio } from 'lucide-react';
import projectsData from '@/data/projects.json';
import { cn } from '@/lib/cn';
import { Button } from '@/components/button';
import { GithubIcon } from '@/components/icons';
import { SpotlightCard } from '@/components/motion/spotlight-card';
import { playClick } from '@/lib/sound';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ProjectStat {
  value: string;
  label: string;
}

interface ProjectItem {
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

const PROJECTS = projectsData as ProjectItem[];

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface ProjectVideoPreviewProps {
  poster: string;
  videoSrc: string;
  alt: string;
}

/**
 * Renders the crisp next/image poster immediately (zero CLS, instant SSR) and layers
 * a muted looping <video> ONLY when intersecting the viewport and reduced motion is off.
 */
function ProjectVideoPreview({ poster, videoSrc, alt }: ProjectVideoPreviewProps) {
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
        if (visible) {
          setHasIntersected(true);
        }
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
      playPromise.catch(() => {
        // Autoplay blocked by browser policy — static poster stays cleanly visible.
      });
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

interface ProjectCardProps {
  project: ProjectItem;
  freshnessDemo?: 'live' | 'stale';
  onFreshnessChange?: (mode: 'live' | 'stale') => void;
  animateAttr?: boolean;
}

function ProjectCard({
  project,
  freshnessDemo,
  onFreshnessChange,
  animateAttr = false,
}: ProjectCardProps) {
  const isBondi = project.id === 'bondimdp';
  const isHackathon = project.id === 'hackathon-cursor-mdp';
  const usesWarmBadge = isBondi || isHackathon;

  return (
    <div {...(animateAttr ? { 'data-project-card': '' } : {})} className="flex">
      <SpotlightCard className="group/card flex w-full flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4 sm:p-5">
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
              <div className="font-[family-name:var(--font-mono)] text-xs">
                {freshnessDemo === 'live' ? (
                  <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-medium text-[var(--accent-ink)]">
                    <Radio size={13} aria-hidden="true" />
                    <span className="tabular-nums">511 · 4 min · GPS en vivo</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--warm-border)] bg-[var(--warm-soft)] px-3 py-1 font-medium text-[var(--warm-ink)]">
                    <AlertTriangle size={13} aria-hidden="true" />
                    <span className="tabular-nums">511 · Sin actualizar (6 min)</span>
                  </span>
                )}
              </div>

              <div
                className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] p-1"
                role="group"
                aria-label="Simular estado de frescura de BondiMDP"
              >
                <button
                  type="button"
                  aria-pressed={freshnessDemo === 'live'}
                  onClick={() => {
                    playClick();
                    onFreshnessChange('live');
                  }}
                  className={cn(
                    'min-h-11 rounded-[var(--radius-xs)] px-3 font-[family-name:var(--font-mono)] text-xs font-medium cursor-pointer transition-colors duration-[var(--dur-fast)] lg:min-h-8',
                    freshnessDemo === 'live'
                      ? 'bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                  )}
                >
                  En vivo
                </button>
                <button
                  type="button"
                  aria-pressed={freshnessDemo === 'stale'}
                  onClick={() => {
                    playClick();
                    onFreshnessChange('stale');
                  }}
                  className={cn(
                    'min-h-11 rounded-[var(--radius-xs)] px-3 font-[family-name:var(--font-mono)] text-xs font-medium cursor-pointer transition-colors duration-[var(--dur-fast)] lg:min-h-8',
                    freshnessDemo === 'stale'
                      ? 'bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                  )}
                >
                  Aviso
                </button>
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

          <span
            className={cn(
              'tabular-nums shrink-0 rounded-[var(--radius-pill)] border px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold',
              usesWarmBadge
                ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm-ink)]'
                : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]',
            )}
          >
            {project.highlight}
          </span>
        </div>

        {/* Single-line concise summary */}
        <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {project.description}
        </p>

        {/* Compact telemetry strip for BondiMDP stats */}
        {project.stats && project.stats.length > 0 ? (
          <dl className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
            {project.stats.map((stat) => (
              <div key={stat.label} className="inline-flex items-baseline gap-1">
                <dd className="tabular-nums font-bold text-[var(--accent-ink)]">{stat.value}</dd>
                <dt>{stat.label}</dt>
              </div>
            ))}
          </dl>
        ) : null}

        {/* Stack tags + action links */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-3">
          <ul className="flex flex-wrap gap-2" aria-label={`Tecnologías de ${project.name}`}>
            {project.tech.map((tech) => (
              <li
                key={tech}
                className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-secondary)]"
              >
                {tech}
              </li>
            ))}
          </ul>

          {project.url || project.repoUrl ? (
            <div className="flex items-center gap-4">
              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir web de ${project.name}`}
                  onClick={() => playClick()}
                  className="group inline-flex min-h-11 items-center gap-1 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--accent-ink)] no-underline hover:underline underline-offset-4 lg:min-h-9"
                >
                  <span>Web</span>
                  <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              ) : null}

              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ver código de ${project.name} en GitHub`}
                  onClick={() => playClick()}
                  className="group inline-flex min-h-11 items-center gap-1 font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--ink-secondary)] no-underline transition-colors duration-[var(--dur-fast)] hover:text-[var(--ink-primary)] hover:underline underline-offset-4 lg:min-h-9"
                >
                  <GithubIcon size={14} aria-hidden="true" />
                  <span>GitHub</span>
                  <ArrowUpRight
                    size={13}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </SpotlightCard>
    </div>
  );
}

export function Projects() {
  const scopeRef = useRef<HTMLElement>(null);
  const hasToggledRef = useRef(false);
  const [freshnessDemo, setFreshnessDemo] = useState<'live' | 'stale'>('live');
  const [showAll, setShowAll] = useState(false);

  const featured = PROJECTS.filter((p) => p.featured);
  const secondary = PROJECTS.filter((p) => !p.featured && !p.archive);
  const archive = PROJECTS.filter((p) => p.archive);
  const mainCount = featured.length + secondary.length;

  useEffect(() => {
    if (!hasToggledRef.current) return;
    ScrollTrigger.refresh();
  }, [showAll]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-projects-heading]', {
          y: 20,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-projects-heading]',
            start: 'top 86%',
            once: true,
          },
        });

        gsap.from('[data-project-card]', {
          y: 26,
          opacity: 0,
          duration: 0.68,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-projects-grid]',
            start: 'top 84%',
            once: true,
          },
        });

        gsap.from('[data-projects-cta]', {
          y: 18,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-projects-cta]',
            start: 'top 90%',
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
      id="proyectos"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-12"
    >
      {/* Section Header */}
      <div
        data-projects-heading
        className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
            01 / Proyectos
          </span>
          <h2 className="mt-2 text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
            Trabajo seleccionado
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
            {showAll ? `0${mainCount}` : `0${featured.length}`} / 0{mainCount} productos
          </span>
          <a
            href="https://github.com/dotfn"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playClick()}
            className="group inline-flex min-h-11 items-center gap-1 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)] no-underline hover:underline underline-offset-4 lg:min-h-9"
          >
            <GithubIcon size={14} aria-hidden="true" />
            <span>github.com/dotfn</span>
            <ArrowUpRight
              size={13}
              aria-hidden="true"
              className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </a>
        </div>
      </div>

      {/* Primary 2×2 Featured Showcase Grid */}
      <div data-projects-grid className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {featured.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            animateAttr
            freshnessDemo={project.id === 'bondimdp' ? freshnessDemo : undefined}
            onFreshnessChange={project.id === 'bondimdp' ? setFreshnessDemo : undefined}
          />
        ))}
      </div>

      {/* Expandable Secondary Projects + Archive */}
      {showAll ? (
        <div id="more-projects" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {secondary.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          {archive.length > 0 ? (
            <ul className="grouped-list" aria-label="Archivo de experimentos">
              {archive.map((project) => (
                <li
                  key={project.id}
                  className="grouped-row flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-[var(--ink-primary)]">
                        {project.name}
                      </h3>
                      <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                        · {project.category} · {project.year}
                      </span>
                    </div>
                    <p className="mt-1 max-w-[62ch] text-sm text-[var(--ink-secondary)]">
                      {project.description}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {project.tech.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-secondary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {/* Expand / Collapse Toggle */}
      <div className="mt-6 flex justify-center">
        <Button
          variant="secondary"
          aria-expanded={showAll}
          aria-controls={showAll ? 'more-projects' : undefined}
          onClick={() => {
            hasToggledRef.current = true;
            setShowAll((prev) => !prev);
          }}
        >
          <span>
            {showAll ? 'Mostrar destacados' : `Ver todos los proyectos (${mainCount})`}
          </span>
          {showAll ? (
            <ChevronUp size={15} aria-hidden="true" />
          ) : (
            <ChevronDown size={15} aria-hidden="true" />
          )}
        </Button>
      </div>

      {/* Inline Conversion Strip */}
      <div data-projects-cta className="mt-8">
        <SpotlightCard
          as="div"
          className="flex flex-col items-start justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-6 py-5 sm:flex-row sm:items-center"
        >
          <p className="font-[family-name:var(--font-display)] text-base font-bold leading-snug tracking-[-0.015em] text-[var(--ink-primary)] sm:text-lg">
            ¿Tenés un producto para diseñar o llevar a producción?
          </p>
          <Button href="#contacto" variant="primary" magnetic className="shrink-0">
            <span>Agendar llamada</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Button>
        </SpotlightCard>
      </div>
    </section>
  );
}
