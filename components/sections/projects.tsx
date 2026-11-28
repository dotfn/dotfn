'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AlertTriangle, ArrowUpRight, Radio } from 'lucide-react';
import projects from '@/data/projects.json';
import { cn } from '@/lib/cn';
import { SpotlightCard } from '@/components/motion/spotlight-card';
import { playClick } from '@/lib/sound';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const COVER_IMAGE: Record<string, string> = {
  bondimdp: '/assets/bondi-mdp-home.png',
  brewmenu: '/assets/brewmenu-home.png',
  'lumus-control': '/assets/lumus-control-home.png',
};

function parseMetric(raw: string): { prefix: string; num: number; suffix: string } | null {
  const match = raw.match(/^([+~<]?)(\d+)(.*)$/);
  if (!match) return null;
  return { prefix: match[1], num: Number(match[2]), suffix: match[3] };
}

export function Projects() {
  const scopeRef = useRef<HTMLElement>(null);
  const [freshnessDemo, setFreshnessDemo] = useState<'live' | 'stale'>('live');

  const star = projects.find((p) => p.id === 'bondimdp');
  const priority = projects.filter((p) =>
    ['hackathon-cursor-mdp', 'lumus-control', 'brewmenu'].includes(p.id),
  );
  const archive = projects.filter((p) => ['sensor-game', 'links-hub'].includes(p.id));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-projects-heading]', {
          y: 22,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-projects-heading]',
            start: 'top 86%',
            once: true,
          },
        });

        gsap.from('[data-star-card]', {
          y: 28,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-star-card]',
            start: 'top 84%',
            once: true,
          },
        });

        // Subtle scrub parallax on BondiMDP preview inside its concentric frame
        gsap.fromTo(
          '[data-star-media]',
          { yPercent: -4, scale: 1.06 },
          {
            yPercent: 4,
            scale: 1.06,
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-star-card]',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.4,
            },
          },
        );

        // Tabular metric count-up when BondiMDP enters viewport
        gsap.utils.toArray<HTMLElement>('[data-metric-value]').forEach((el) => {
          const finalText = el.dataset.metricValue ?? '';
          const parsed = parseMetric(finalText);
          if (!parsed) return;
          const counter = { val: 0 };
          gsap.to(counter, {
            val: parsed.num,
            duration: 1.05,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '[data-star-card]',
              start: 'top 80%',
              once: true,
            },
            onUpdate: () => {
              el.textContent = `${parsed.prefix}${Math.round(counter.val)}${parsed.suffix}`;
            },
            onComplete: () => {
              el.textContent = finalText;
            },
          });
        });

        gsap.from('[data-priority-card]', {
          y: 28,
          opacity: 0,
          duration: 0.68,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-priority-grid]',
            start: 'top 84%',
            once: true,
          },
        });

        gsap.from('[data-archive-row]', {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-archive-list]',
            start: 'top 88%',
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
      className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6 sm:py-24 lg:px-12"
    >
      <div data-projects-heading className="mb-8">
        <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
          01 / Casos de Impacto
        </span>
        <h2 className="mt-2 max-w-[26ch] text-[clamp(1.75rem,3.2vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
          Productos en producción, con métricas reales
        </h2>
      </div>

      {star ? (
        <div data-star-card>
          <SpotlightCard className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 sm:p-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center">
              <div className="flex flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Image
                      src="/assets/bondimdp-icono.jpg"
                      alt=""
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] object-cover"
                    />
                    <h3 className="text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
                      {star.name}
                    </h3>
                  </div>
                  <span className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--warm-border)] bg-[var(--warm-soft)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--warm-ink)]">
                    {star.badge}
                  </span>
                </div>

                <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                  {star.description}
                </p>

                {'stats' in star && star.stats ? (
                  <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-[var(--hairline)] py-4">
                    {star.stats.map((stat) => (
                      <div key={stat.label} className="flex flex-col gap-1">
                        <dt className="order-2 text-xs text-[var(--ink-muted)]">{stat.label}</dt>
                        <dd
                          data-metric-value={stat.value}
                          className="tabular-nums order-1 font-[family-name:var(--font-mono)] text-xl font-bold leading-none tracking-[-0.03em] text-[var(--accent-ink)] sm:text-2xl"
                        >
                          {stat.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <ul className="flex flex-wrap gap-2" aria-label="Tecnologías de BondiMDP">
                    {star.tech.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-secondary)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>

                  {'url' in star && star.url && 'urlLabel' in star ? (
                    <a
                      href={star.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playClick()}
                      className="group inline-flex min-h-11 items-center gap-1 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--accent-ink)] no-underline transition-colors duration-[var(--dur-fast)] hover:underline underline-offset-4 lg:min-h-9"
                    >
                      <span>{star.urlLabel}</span>
                      <ArrowUpRight
                        size={15}
                        aria-hidden="true"
                        className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </a>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-2">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--hairline)] bg-[var(--surface-canvas)]">
                  <Image
                    data-star-media
                    src={COVER_IMAGE.bondimdp}
                    alt="Captura real de BondiMDP mostrando arribos en tiempo real en Mar del Plata"
                    fill
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-cover will-change-transform"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1">
                  <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs">
                    {freshnessDemo === 'live' ? (
                      <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-medium text-[var(--accent-ink)]">
                        <Radio size={13} aria-hidden="true" />
                        <span>511 · 4 min · GPS en vivo</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--warm-border)] bg-[var(--warm-soft)] px-3 py-1 font-medium text-[var(--warm-ink)]">
                        <AlertTriangle size={13} aria-hidden="true" />
                        <span>511 · Dato sin actualizar hace 6 min</span>
                      </span>
                    )}
                  </div>

                  <div
                    className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] p-1"
                    role="group"
                    aria-label="Simular estado de frescura de datos"
                  >
                    <button
                      type="button"
                      aria-pressed={freshnessDemo === 'live'}
                      onClick={() => {
                        playClick();
                        setFreshnessDemo('live');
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
                        setFreshnessDemo('stale');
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
              </div>
            </div>
          </SpotlightCard>
        </div>
      ) : null}

      <div data-priority-grid className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {priority.map((project) => {
          const cover = COVER_IMAGE[project.id];
          const isHackathon = project.id === 'hackathon-cursor-mdp';
          return (
            <div key={project.id} data-priority-card className="flex">
              <SpotlightCard className="group/card flex w-full flex-col rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5">
                {cover ? (
                  <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--hairline)] bg-[var(--surface-subtle)]">
                    <Image
                      src={cover}
                      alt={`Captura de ${project.name}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 360px"
                      className="object-cover transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)] group-hover/card:scale-[1.03]"
                    />
                  </div>
                ) : (
                  <div className="mb-4 flex aspect-[16/10] w-full flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--warm-border)] bg-[var(--warm-soft)] p-4">
                    <span className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--warm-ink)]">
                      Agroindustria · Equipo de 4
                    </span>
                    <div>
                      <span className="tabular-nums block font-[family-name:var(--font-mono)] text-3xl font-bold tracking-[-0.03em] text-[var(--warm-ink)]">
                        &lt;6h
                      </span>
                      <span className="mt-1 block text-xs font-medium text-[var(--warm-ink)]">
                        De problema real a solución funcional
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold leading-snug tracking-[-0.015em] text-[var(--ink-primary)]">
                    {project.name}
                  </h3>
                  <span
                    className={cn(
                      'shrink-0 rounded-[var(--radius-pill)] border px-2 py-1 font-[family-name:var(--font-mono)] text-xs font-medium',
                      isHackathon
                        ? 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm-ink)]'
                        : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]',
                    )}
                  >
                    {project.badge}
                  </span>
                </div>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {project.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-4">
                  <ul className="flex flex-wrap gap-2" aria-label={`Stack de ${project.name}`}>
                    {project.tech.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-secondary)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>

                  {'url' in project && project.url && 'urlLabel' in project ? (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playClick()}
                      className="group inline-flex min-h-11 items-center gap-1 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--accent-ink)] no-underline hover:underline underline-offset-4 lg:min-h-8"
                    >
                      <span>Visitar</span>
                      <ArrowUpRight
                        size={14}
                        aria-hidden="true"
                        className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </a>
                  ) : null}
                </div>
              </SpotlightCard>
            </div>
          );
        })}
      </div>

      {archive.length > 0 ? (
        <div data-archive-list className="mt-6">
          <ul className="grouped-list" aria-label="Otros proyectos y experimentos">
            {archive.map((project) => (
              <li
                key={project.id}
                data-archive-row
                className="grouped-row flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-[var(--ink-primary)]">
                      {project.name}
                    </h3>
                    <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                      · {project.badge}
                    </span>
                  </div>
                  <p className="mt-1 max-w-[64ch] text-sm text-[var(--ink-secondary)]">
                    {project.description}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-secondary)]"
                    >
                      {tech}
                    </span>
                  ))}
                  {'url' in project && project.url && 'urlLabel' in project ? (
                    <Link
                      href={project.url}
                      onClick={() => playClick()}
                      className="group inline-flex min-h-11 items-center gap-1 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--accent-ink)] no-underline hover:underline underline-offset-4 lg:min-h-8"
                    >
                      <span>{project.urlLabel}</span>
                      <ArrowUpRight
                        size={14}
                        aria-hidden="true"
                        className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
