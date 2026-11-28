'use client';

import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { TOOL_LOGOS } from '@/data/tool-logos';
import { cn } from '@/lib/cn';
import { GSAP_ENTER, MOTION_DUR, MOTION_EASE } from '@/lib/motion';
import { playTick } from '@/lib/sound';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface Phase {
  num: string;
  days: string;
  title: string;
  takeaway: string;
  leftPct: number;
  widthPct: number;
}

const DAY_MARKERS = ['Día 1', 'Día 3', 'Día 7', 'Día 10', 'Día 14', 'Día 21'];

const PHASES: Phase[] = [
  {
    num: '01',
    days: 'Día 1–2',
    title: 'Problema',
    takeaway: 'Valido el problema real antes de escribir código.',
    leftPct: 0,
    widthPct: 24,
  },
  {
    num: '02',
    days: 'Día 3–6',
    title: 'Diseño',
    takeaway: 'Prototipo interactivo en Figma listo para construir.',
    leftPct: 20,
    widthPct: 28,
  },
  {
    num: '03',
    days: 'Día 7–14',
    title: 'Build + IA',
    takeaway: 'React, Next.js y agentes IA; reviso cada línea.',
    leftPct: 44,
    widthPct: 36,
  },
  {
    num: '04',
    days: 'Día 15+',
    title: 'Producción',
    takeaway: 'Deploy, métricas reales e iteración continua.',
    leftPct: 76,
    widthPct: 24,
  },
];

const TOOL_LOGO_MAP = new Map(TOOL_LOGOS.map((logo) => [logo.name, logo]));

function InlineTool({ name }: { name: string }) {
  const logo = TOOL_LOGO_MAP.get(name);
  return (
    <span className="inline-flex items-baseline gap-1 whitespace-nowrap font-medium text-[var(--ink-primary)]">
      {logo ? (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-[0.95em] w-[0.95em] shrink-0 translate-y-[0.12em] fill-current text-[var(--ink-secondary)]"
        >
          <path d={logo.path} />
        </svg>
      ) : null}
      <span>{name}</span>
    </span>
  );
}

export function Focus() {
  const scopeRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-focus-heading]', {
          ...GSAP_ENTER,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-focus-heading]',
            start: 'top 86%',
            once: true,
          },
        });
      });

      // Desktop gentle scrub across the 4 timeline phases (never pins on < 1024px)
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        if (!pinRef.current) return;

        const st = ScrollTrigger.create({
          trigger: pinRef.current,
          start: 'top 96px',
          end: '+=120%',
          pin: true,
          scrub: 0.4,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (playheadRef.current) {
              playheadRef.current.style.left = `${2 + p * 96}%`;
            }
            const nextIndex = Math.min(PHASES.length - 1, Math.floor(p * PHASES.length));
            if (nextIndex !== activeRef.current) {
              activeRef.current = nextIndex;
              setActiveIndex(nextIndex);
            }
          },
        });

        triggerRef.current = st;

        return () => {
          triggerRef.current = null;
          st.kill();
        };
      });
    },
    { scope: scopeRef },
  );

  const selectPhase = (index: number) => {
    playTick();
    activeRef.current = index;
    setActiveIndex(index);

    const phase = PHASES[index];
    const st = triggerRef.current;

    if (st && window.innerWidth >= 1024) {
      const targetProgress = (index + 0.18) / PHASES.length;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
      return;
    }

    if (playheadRef.current && phase) {
      playheadRef.current.style.left = `${phase.leftPct + phase.widthPct / 2}%`;
    }
  };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = (index + 1) % PHASES.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = (index - 1 + PHASES.length) % PHASES.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = PHASES.length - 1;
    }

    if (next !== null) {
      event.preventDefault();
      selectPhase(next);
      tabRefs.current[next]?.focus();
    }
  };

  const activePhase = PHASES[activeIndex] ?? PHASES[0];

  return (
    <section
      ref={scopeRef}
      id="proceso"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 py-[var(--section-y)] sm:px-6 lg:px-12"
    >
      <div ref={pinRef}>
        <SectionHeader
          index="04 / Proceso"
          title="De la idea a producción en días, no meses"
          description="Agentes IA para velocidad; revisión y criterio humano en cada línea que sale a producción."
          titleClassName="max-w-[24ch]"
          dataAttr={{ 'data-focus-heading': '' }}
        />

        <div className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material surface-grid-subtle registration-marks p-6 sm:p-8">
          {/* Desktop Day Ruler + Gantt Tracks */}
          <div className="relative">
            {/* Day ruler (desktop) */}
            <div
              aria-hidden="true"
              className="mb-4 hidden grid-cols-6 border-b border-[var(--hairline)] pb-3 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)] tabular-nums lg:grid"
            >
              {DAY_MARKERS.map((day, idx) => (
                <span
                  key={day}
                  className={cn(
                    idx === DAY_MARKERS.length - 1 ? 'text-right' : 'text-left',
                  )}
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Vertical hairlines + scrubbed playhead (desktop) */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden grid-cols-6 lg:grid"
              >
                {DAY_MARKERS.map((day, idx) => (
                  <span
                    key={day}
                    className={cn(
                      'h-full border-l border-[var(--hairline)]',
                      idx === 0 && 'border-l-0',
                    )}
                  />
                ))}
              </div>

              {/* Scrubbed Signal Emerald playhead (desktop) */}
              <span
                ref={playheadRef}
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 bottom-0 z-10 hidden w-[2px] -translate-x-1/2 bg-[var(--accent-fill)] lg:block"
                style={{ left: '12%' }}
              >
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[var(--accent-fill)]" />
              </span>

              {/* Responsive interactive phase tracks */}
              <div
                role="tablist"
                aria-label="Fases del proceso de trabajo"
                className="relative flex flex-col gap-3"
              >
                {PHASES.map((phase, index) => {
                  const isActive = index === activeIndex;
                  const barStyle = {
                    '--bar-left': `${phase.leftPct}%`,
                    '--bar-width': `${phase.widthPct}%`,
                  } as CSSProperties;

                  return (
                    <div
                      key={phase.num}
                      className="relative flex items-center lg:h-14"
                    >
                      {/* Faint horizontal track guide on desktop */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-px -translate-y-1/2 bg-[var(--hairline)] lg:block"
                      />

                      <button
                        ref={(el) => {
                          tabRefs.current[index] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`process-tab-${phase.num}`}
                        aria-selected={isActive}
                        aria-controls={`process-panel-${phase.num}`}
                        tabIndex={isActive ? 0 : -1}
                        onClick={() => selectPhase(index)}
                        onKeyDown={(e) => handleTabKeyDown(e, index)}
                        style={barStyle}
                        className={cn(
                          'relative z-20 flex min-h-14 w-full flex-col justify-center gap-2 rounded-[var(--radius-md)] border px-4 py-3 text-left cursor-pointer transition-[background-color,border-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:absolute lg:left-[var(--bar-left)] lg:h-12 lg:min-h-12 lg:w-[var(--bar-width)] lg:flex-row lg:items-center lg:justify-between lg:py-0',
                          isActive
                            ? 'border-[var(--accent-fill)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                            : 'border-[var(--border-control)] bg-[var(--surface-canvas)] text-[var(--ink-secondary)] hover:border-[var(--accent-border)] hover:text-[var(--ink-primary)]',
                        )}
                      >
                        <span className="flex w-full items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className={cn(
                                'tabular-nums font-[family-name:var(--font-mono)] text-xs font-semibold',
                                isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                              )}
                            >
                              {phase.num}
                            </span>
                            <span
                              className={cn(
                                'truncate font-[family-name:var(--font-sans)] text-[15px] font-semibold tracking-[-0.01em]',
                                isActive ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]',
                              )}
                            >
                              {phase.title}
                            </span>
                          </span>
                          <span
                            className={cn(
                              'tabular-nums shrink-0 text-right font-[family-name:var(--font-mono)] text-xs font-medium',
                              isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                            )}
                          >
                            {phase.days}
                          </span>
                        </span>

                        {/* Mobile proportional timeline bar */}
                        <span
                          aria-hidden="true"
                          className="relative block h-1 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)] lg:hidden"
                        >
                          <span
                            className={cn(
                              'absolute inset-y-0 rounded-full',
                              isActive ? 'bg-[var(--accent-fill)]' : 'bg-[var(--border-strong)]',
                            )}
                            style={{ left: `${phase.leftPct}%`, width: `${phase.widthPct}%` }}
                          />
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Editorial inline tool stack line */}
          <p className="mt-6 border-t border-[var(--hairline)] pt-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
            Diseño en <InlineTool name="Figma" />, construyo con <InlineTool name="Next.js" /> y{' '}
            <InlineTool name="Swift" />, y despliego en <InlineTool name="Vercel" /> con{' '}
            <InlineTool name="Claude" /> como copiloto.
          </p>

          {/* Compact active-phase takeaway bar */}
          <div
            id={`process-panel-${activePhase.num}`}
            role="tabpanel"
            aria-labelledby={`process-tab-${activePhase.num}`}
            className="mt-5 flex flex-col gap-4 border-t border-[var(--hairline)] pt-5 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="min-w-0 flex-1">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={activePhase.num}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: MOTION_DUR.base, ease: MOTION_EASE.editorial },
                  }}
                  exit={{
                    opacity: 0,
                    y: -6,
                    transition: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
                  }}
                >
                  <span className="tabular-nums block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                    {activePhase.num} · {activePhase.days} · {activePhase.title}
                  </span>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold leading-snug tracking-[-0.015em] text-[var(--ink-primary)]">
                    {activePhase.takeaway}
                  </p>
                </m.div>
              </AnimatePresence>
            </div>

            <div className="shrink-0">
              <Button href="/proyectos/bondimdp" variant="link" size="md">
                <span>Ver un caso en 21 días</span>
                <ArrowRight
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
                />
                <span className="font-bold">BondiMDP</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
