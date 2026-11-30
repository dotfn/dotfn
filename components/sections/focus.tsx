'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { GitHubActivity } from '@/components/sections/github-activity';
import { PhaseLog, ProcessMiniApp } from '@/components/sections/process-mini-app';
import { cn } from '@/lib/cn';
import { GSAP_ENTER, MOTION_DUR, MOTION_EASE } from '@/lib/motion';
import { playTick } from '@/lib/sound';
import { localizePath, type Locale } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface Phase {
  num: string;
  startDay: number;
  endDay: number;
  days: string;
  title: string;
  takeaway: string;
  leftPct: number;
  widthPct: number;
  compactBar?: boolean;
  openEnded?: boolean;
}

interface DayTick {
  day: number;
  label: string;
  alignRight?: boolean;
}

const TOTAL_DAYS = 21;

const dayLeftPct = (day: number) => ((day - 1) / TOTAL_DAYS) * 100;
const spanWidthPct = (startDay: number, endDay: number) =>
  ((endDay - startDay + 1) / TOTAL_DAYS) * 100;

const DAY_TICKS: DayTick[] = [
  { day: 1, label: 'Día 1' },
  { day: 3, label: 'Día 3' },
  { day: 7, label: 'Día 7' },
  { day: 10, label: 'Día 10' },
  { day: 15, label: 'Día 15' },
  { day: 21, label: 'Día 21', alignRight: true },
];

const PHASES: Phase[] = [
  {
    num: '01',
    startDay: 1,
    endDay: 2,
    days: 'Día 1–2',
    title: 'Problema',
    takeaway: 'Valido el problema real antes de escribir código.',
    leftPct: dayLeftPct(1),
    widthPct: spanWidthPct(1, 2),
    compactBar: true,
  },
  {
    num: '02',
    startDay: 3,
    endDay: 6,
    days: 'Día 3–6',
    title: 'Diseño',
    takeaway: 'Prototipo interactivo en Figma listo para construir.',
    leftPct: dayLeftPct(3),
    widthPct: spanWidthPct(3, 6),
  },
  {
    num: '03',
    startDay: 7,
    endDay: 14,
    days: 'Día 7–14',
    title: 'Build + IA',
    takeaway: 'React, Next.js y agentes IA; reviso cada línea.',
    leftPct: dayLeftPct(7),
    widthPct: spanWidthPct(7, 14),
  },
  {
    num: '04',
    startDay: 15,
    endDay: 21,
    days: 'Día 15+',
    title: 'Producción',
    takeaway: 'Deploy, métricas reales e iteración continua.',
    leftPct: dayLeftPct(15),
    widthPct: spanWidthPct(15, 21),
    openEnded: true,
  },
];

// English copy per phase; day geometry stays in PHASES above.
const PHASE_TEXT_EN: Record<string, Pick<Phase, 'days' | 'title' | 'takeaway'>> = {
  '01': { days: 'Day 1–2', title: 'Problem', takeaway: 'I validate the real problem before writing code.' },
  '02': { days: 'Day 3–6', title: 'Design', takeaway: 'An interactive Figma prototype, ready to build.' },
  '03': { days: 'Day 7–14', title: 'Build + AI', takeaway: 'React, Next.js and AI agents; I review every line.' },
  '04': { days: 'Day 15+', title: 'Production', takeaway: 'Deploy, real metrics and continuous iteration.' },
};

function localizePhases(locale: Locale): Phase[] {
  if (locale === 'es') return PHASES;
  return PHASES.map((phase) => ({ ...phase, ...PHASE_TEXT_EN[phase.num] }));
}

const FOCUS_COPY = {
  es: {
    index: '04 / Proceso',
    title: 'De idea a producción en días',
    description: 'IA para velocidad; criterio humano en cada línea.',
    phases: 'Fases del proceso de trabajo',
    day: (n: number) => `Día ${n}`,
    bondi: 'Ver caso BondiMDP',
    cadence: 'Constancia en código',
    cadenceSub: 'Actividad pública en GitHub',
  },
  en: {
    index: '04 / Process',
    title: 'From idea to production in days',
    description: 'AI for speed; human judgment on every line.',
    phases: 'Phases of the work process',
    day: (n: number) => `Day ${n}`,
    bondi: 'See the BondiMDP case',
    cadence: 'Steady in code',
    cadenceSub: 'Public activity on GitHub',
  },
};

const INITIAL_PLAYHEAD_PCT = PHASES[0].leftPct + PHASES[0].widthPct / 2;

/** Steps inside each phase for the BondiMDP mini app (sketch → … → live). */
const STEPS = 4;
/** Delay between steps when a phase is picked by click or keyboard. */
const STEP_MS = 320;

/**
 * Scroll progress → playhead. Each phase gets an equal share of the scroll so the short
 * ones (Problema is 2 days) still have room for their four mini-app steps; inside a share
 * the playhead moves linearly across that phase's days, so it always sits on the right day.
 */
function playheadAt(progress: number) {
  const scaled = Math.min(0.9999, Math.max(0, progress)) * PHASES.length;
  const index = Math.floor(scaled);
  const local = scaled - index;
  const phase = PHASES[index];
  const pct = Math.min(99.5, Math.max(0.5, phase.leftPct + local * phase.widthPct));
  return { index, pct, step: Math.min(STEPS, Math.floor(local * STEPS) + 1) };
}

export function Focus() {
  const locale = useLocale();
  const t = FOCUS_COPY[locale];
  const phases = localizePhases(locale);
  const scopeRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLSpanElement>(null);
  const activeRef = useRef(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [step, setStep] = useState(STEPS);
  const stepRef = useRef(STEPS);
  const stepTimers = useRef<number[]>([]);
  const reducedMotion = useReducedMotion() ?? false;

  const clearStepTimers = () => {
    stepTimers.current.forEach((id) => window.clearTimeout(id));
    stepTimers.current = [];
  };

  useEffect(() => () => clearStepTimers(), []);

  const showStep = (next: number) => {
    stepRef.current = next;
    setStep(next);
  };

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

      // Desktop scrubbed playhead across the linear 21-day timeline (no pin)
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        if (!stageRef.current) return;

        const apply = (progress: number) => {
          const { index, pct, step: nextStep } = playheadAt(progress);
          if (playheadRef.current) {
            playheadRef.current.style.left = `${pct}%`;
          }
          if (index !== activeRef.current) {
            activeRef.current = index;
            setActiveIndex(index);
          }
          if (nextStep !== stepRef.current) {
            clearStepTimers();
            showStep(nextStep);
          }
        };

        // Starts when the whole mini app below the Gantt is on screen and ends while the
        // last Gantt row (Producción) is still visible under the header, so the playhead
        // and the mini app are always read together, at any viewport height.
        const st = ScrollTrigger.create({
          trigger: '#process-mini-app',
          start: 'bottom bottom-=24',
          endTrigger: '#process-tracks',
          end: 'bottom top+=140',
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => apply(self.progress),
        });
        // Before the scrub starts the mini app waits on its first step (not the finished
        // sketch), and a page opened further down starts where the scroll already is.
        apply(st.progress);

        return () => {
          st.kill();
          showStep(STEPS);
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
    if (playheadRef.current && phase) {
      playheadRef.current.style.left = `${phase.leftPct + phase.widthPct / 2}%`;
    }

    // Play the phase's mini-app steps from the start (all at once under reduced motion).
    clearStepTimers();
    if (reducedMotion) {
      showStep(STEPS);
      return;
    }
    showStep(1);
    for (let next = 2; next <= STEPS; next++) {
      stepTimers.current.push(window.setTimeout(() => showStep(next), (next - 1) * STEP_MS));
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

  const activePhase = phases[activeIndex] ?? phases[0];

  return (
    <section
      ref={scopeRef}
      id="proceso"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 pt-[var(--section-y)] pb-0 sm:px-6 lg:px-12"
    >
      <SectionHeader
        index={t.index}
        title={t.title}
        description={t.description}
        titleClassName="max-w-[24ch]"
        dataAttr={{ 'data-focus-heading': '' }}
      />

      {/* Open-canvas 21-day Gantt bounded by hairlines (zero nested card around phase bars) */}
      <div
        ref={stageRef}
        className="relative border-y border-[var(--hairline)] py-6 sm:py-8"
      >
        <div>
          {/* Desktop linear 21-day ruler + Gantt tracks */}
          <div className="relative">
            {/* Day ruler (desktop): ticks positioned with ((day - 1) / 21) * 100% */}
            <div
              aria-hidden="true"
              className="relative mb-4 hidden h-6 border-b border-[var(--hairline)] font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)] tabular-nums lg:block"
            >
              {DAY_TICKS.map((tick) => (
                <span
                  key={tick.day}
                  style={tick.alignRight ? { right: 0 } : { left: `${dayLeftPct(tick.day)}%` }}
                  className="absolute top-0 whitespace-nowrap leading-none"
                >
                  {t.day(tick.day)}
                </span>
              ))}
            </div>

            {/* Vertical hairlines + scrubbed playhead (desktop) */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden lg:block"
              >
                {DAY_TICKS.filter((tick) => tick.day > 1 && !tick.alignRight).map((tick) => (
                  <span
                    key={tick.day}
                    style={{ left: `${dayLeftPct(tick.day)}%` }}
                    className="absolute inset-y-0 w-px bg-[var(--hairline)]"
                  />
                ))}
              </div>

              {/* Scrubbed Signal Emerald playhead (desktop) */}
              <span
                ref={playheadRef}
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 bottom-0 z-10 hidden w-[2px] -translate-x-1/2 bg-[var(--accent-fill)] lg:block"
                style={{ left: `${INITIAL_PLAYHEAD_PCT}%` }}
              >
                <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[var(--accent-fill)]" />
              </span>

              {/* Responsive interactive phase tracks */}
              <div
                id="process-tracks"
                role="tablist"
                aria-label={t.phases}
                className="relative flex flex-col gap-3"
              >
                {phases.map((phase, index) => {
                  const isActive = index === activeIndex;
                  const barStyle = {
                    '--bar-left': `${phase.leftPct}%`,
                    '--bar-width': `${phase.widthPct}%`,
                  } as CSSProperties;

                  return (
                    <div
                      key={phase.num}
                      className="relative flex items-center lg:h-12"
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
                          'relative z-20 flex min-h-14 w-full flex-col justify-center gap-2 rounded-[var(--radius-sm)] border px-3 py-3 text-left cursor-pointer transition-[background-color,border-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:absolute lg:left-[var(--bar-left)] lg:h-12 lg:min-h-12 lg:w-[var(--bar-width)] lg:flex-row lg:items-center lg:py-0',
                          phase.compactBar ? 'lg:justify-center' : 'lg:justify-between',
                          phase.openEnded && 'lg:rounded-r-none lg:border-r-0 lg:pr-12',
                          isActive
                            ? 'border-[var(--accent-fill)] bg-[var(--accent-soft)] text-[var(--ink-primary)]'
                            : 'border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-secondary)] hover:border-[var(--accent-border)] hover:bg-[color-mix(in_oklch,var(--accent-soft)_50%,var(--surface-raised))] hover:text-[var(--ink-primary)] focus-visible:border-[var(--accent-border)] focus-visible:bg-[color-mix(in_oklch,var(--accent-soft)_50%,var(--surface-raised))]',
                        )}
                      >
                        <span
                          className={cn(
                            'flex w-full items-center justify-between gap-2',
                            phase.compactBar && 'lg:w-auto lg:justify-center',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className={cn(
                                'tabular-nums shrink-0 font-[family-name:var(--font-mono)] text-xs font-medium',
                                isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                              )}
                            >
                              {phase.num}
                            </span>
                            <span
                              className={cn(
                                'truncate font-[family-name:var(--font-sans)] text-sm font-semibold tracking-[-0.01em]',
                                phase.compactBar && 'lg:sr-only',
                                isActive ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]',
                              )}
                            >
                              {phase.title}
                            </span>
                          </span>
                          <span
                            className={cn(
                              'tabular-nums shrink-0 text-right font-[family-name:var(--font-sans)] text-xs font-medium',
                              phase.compactBar && 'lg:sr-only',
                              isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                            )}
                          >
                            {phase.days}
                          </span>
                        </span>

                        {/* Open-ended right fade for ongoing "Día 15+" phase (desktop) */}
                        {phase.openEnded ? (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-y-px right-0 hidden w-12 bg-gradient-to-l from-[var(--surface-canvas)] to-transparent lg:block"
                          />
                        ) : null}

                        {/* Mobile proportional linear 21-day timeline bar */}
                        <span
                          aria-hidden="true"
                          className="relative block h-1 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)] lg:hidden"
                        >
                          <span
                            className={cn(
                              'absolute inset-y-0',
                              phase.openEnded ? 'rounded-l-full rounded-r-none' : 'rounded-full',
                              isActive ? 'bg-[var(--accent-fill)]' : 'bg-[var(--border-strong)]',
                            )}
                            style={{ left: `${phase.leftPct}%`, width: `${phase.widthPct}%` }}
                          />
                        </span>
                      </button>

                      {/* External precision Gantt label for compact Phase 01 bar on desktop */}
                      {phase.compactBar ? (
                        <span
                          aria-hidden="true"
                          onClick={() => selectPhase(index)}
                          style={{ left: `calc(${phase.leftPct + phase.widthPct}% + 12px)` }}
                          className={cn(
                            'absolute top-1/2 z-20 hidden -translate-y-1/2 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[var(--radius-xs)] bg-[var(--surface-canvas)] px-2 py-1 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:inline-flex',
                            isActive
                              ? 'text-[var(--ink-primary)]'
                              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                          )}
                        >
                          <span className="font-[family-name:var(--font-sans)] text-sm font-semibold tracking-[-0.01em]">
                            {phase.title}
                          </span>
                          <span
                            className={cn(
                              'tabular-nums font-[family-name:var(--font-sans)] text-xs font-medium',
                              isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                            )}
                          >
                            {phase.days}
                          </span>
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active phase: takeaway, what the phase produces, and BondiMDP built in miniature */}
          <div
            id={`process-panel-${activePhase.num}`}
            role="tabpanel"
            aria-labelledby={`process-tab-${activePhase.num}`}
            className="mt-6 grid gap-6 border-t border-[var(--hairline)] pt-5 lg:grid-cols-[minmax(0,1fr)_520px] lg:gap-x-12"
          >
            <div className="flex min-w-0 flex-col gap-5">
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
                  className="flex flex-col gap-5"
                >
                  <div>
                    <p className="flex flex-wrap items-center gap-2 text-xs font-medium leading-none">
                      <span className="tabular-nums font-[family-name:var(--font-mono)] font-medium text-[var(--accent-ink)]">
                        {activePhase.num}
                      </span>
                      <span className="font-[family-name:var(--font-sans)] font-semibold text-[var(--ink-primary)]">
                        {activePhase.title}
                      </span>
                      <span aria-hidden="true" className="text-[var(--ink-muted)]">
                        ·
                      </span>
                      <span className="tabular-nums font-[family-name:var(--font-sans)] font-medium text-[var(--ink-muted)]">
                        {activePhase.days}
                      </span>
                    </p>
                    <p className="mt-2 font-[family-name:var(--font-sans)] text-[15px] font-medium leading-snug text-[var(--ink-primary)]">
                      {activePhase.takeaway}
                    </p>
                  </div>
                  <PhaseLog phase={activeIndex} step={step} locale={locale} />
                </m.div>
              </AnimatePresence>

              <div className="mt-auto hidden lg:block">
                <BondiLink locale={locale} label={t.bondi} />
              </div>
            </div>

            <ProcessMiniApp phase={activeIndex} step={step} locale={locale} reduced={reducedMotion} />

            <div className="lg:hidden">
              <BondiLink locale={locale} label={t.bondi} />
            </div>
          </div>
        </div>
      </div>

      {/* Honest GitHub contribution cadence inside Proceso (open canvas, zero nested box) */}
      <div className="mt-8 border-b border-[var(--hairline)] pb-6 sm:mt-10 sm:pb-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            {t.cadence}
          </h3>
          <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
            {t.cadenceSub}
          </span>
        </div>
        <GitHubActivity variant="embedded" />
      </div>
    </section>
  );
}

function BondiLink({ locale, label }: { locale: Locale; label: string }) {
  return (
    <Button href={localizePath('/proyectos/bondimdp', locale)} variant="link" size="md">
      <span>{label}</span>
      <ArrowRight
        size={16}
        strokeWidth={1.75}
        aria-hidden="true"
        className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
      />
    </Button>
  );
}
