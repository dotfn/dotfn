'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Compass,
  Layers,
  Radio,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { GitHubActivity } from '@/components/sections/github-activity';
import { PhaseLog, ProcessMiniApp } from '@/components/sections/process-mini-app';
import { cn } from '@/lib/cn';
import { enterFrom, enterStart, MOTION_DUR, MOTION_EASE, stableViewportHeight } from '@/lib/motion';
import { playClick, playTick } from '@/lib/sound';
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
  alignRight?: boolean;
}

const TOTAL_DAYS = 21;

const dayLeftPct = (day: number) => ((day - 1) / TOTAL_DAYS) * 100;
const spanWidthPct = (startDay: number, endDay: number) =>
  ((endDay - startDay + 1) / TOTAL_DAYS) * 100;

const MAJOR_TICKS: DayTick[] = [
  { day: 1 },
  { day: 3 },
  { day: 7 },
  { day: 10 },
  { day: 15 },
  { day: 21, alignRight: true },
];

const ALL_DAYS = Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1);
const MAJOR_DAY_SET = new Set(MAJOR_TICKS.map((t) => t.day));

const PHASES: Phase[] = [
  {
    num: '01',
    startDay: 1,
    endDay: 2,
    days: 'Día 1–2',
    title: 'Problema',
    takeaway: 'Primero entiendo el problema en la calle; recién después abro el editor.',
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
    takeaway: 'Diseño en Figma pensando en cómo se va a construir, sin handoff.',
    leftPct: dayLeftPct(3),
    widthPct: spanWidthPct(3, 6),
  },
  {
    num: '03',
    startDay: 7,
    endDay: 14,
    days: 'Día 7–14',
    title: 'Build + IA',
    takeaway: 'Los agentes hacen la primera pasada; yo reviso, corrijo y decido cada diff.',
    leftPct: dayLeftPct(7),
    widthPct: spanWidthPct(7, 14),
  },
  {
    num: '04',
    startDay: 15,
    endDay: 21,
    days: 'Día 15+',
    title: 'Producción',
    takeaway: 'Publico rápido, mido con usuarios reales e itero sobre datos, no suposiciones.',
    leftPct: dayLeftPct(15),
    widthPct: spanWidthPct(15, 21),
    openEnded: true,
  },
];

const PHASE_TEXT_EN: Record<string, Pick<Phase, 'days' | 'title' | 'takeaway'>> = {
  '01': {
    days: 'Day 1–2',
    title: 'Problem',
    takeaway: 'I understand the problem on the street first; only then do I open the editor.',
  },
  '02': {
    days: 'Day 3–6',
    title: 'Design',
    takeaway: 'I design in Figma for how it will actually be built, with zero handoff.',
  },
  '03': {
    days: 'Day 7–14',
    title: 'Build + AI',
    takeaway: 'AI agents make the first pass; I review, refine and own every diff.',
  },
  '04': {
    days: 'Day 15+',
    title: 'Production',
    takeaway: 'I ship fast, measure with real users and iterate on data, not guesses.',
  },
};

function localizePhases(locale: Locale): Phase[] {
  if (locale === 'es') return PHASES;
  return PHASES.map((phase) => ({ ...phase, ...PHASE_TEXT_EN[phase.num] }));
}

const FOCUS_COPY = {
  es: {
    title: 'De idea a producción en días',
    description:
      'Un flujo sin handoff: agentes de IA para acelerar, criterio humano para decidir cada línea.',
    phases: 'Fases del proceso de trabajo',
    day: (n: number) => `Día ${n}`,
    dayPadded: (n: number) => `Día ${String(n).padStart(2, '0')}`,
    scrubberLabel: 'Línea de tiempo de 21 días',
    bondi: 'Ver caso BondiMDP',
    cadence: 'Constancia en código',
    cadenceSub: 'Actividad pública en GitHub',
  },
  en: {
    title: 'From idea to production in days',
    description:
      'A zero-handoff workflow: AI agents for speed, human judgment on every single line.',
    phases: 'Phases of the work process',
    day: (n: number) => `Day ${n}`,
    dayPadded: (n: number) => `Day ${String(n).padStart(2, '0')}`,
    scrubberLabel: '21-day timeline scrubber',
    bondi: 'See the BondiMDP case',
    cadence: 'Steady in code',
    cadenceSub: 'Public activity on GitHub',
  },
};

function PhaseIcon({ index, completed }: { index: number; completed?: boolean }) {
  if (completed) return <Check size={14} strokeWidth={2} aria-hidden="true" />;
  if (index === 0) return <Compass size={14} strokeWidth={1.75} aria-hidden="true" />;
  if (index === 1) return <Layers size={14} strokeWidth={1.75} aria-hidden="true" />;
  if (index === 2) return <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />;
  return <Radio size={14} strokeWidth={1.75} aria-hidden="true" />;
}

/** Steps inside each phase for the BondiMDP mini app (sketch → … → live). */
const STEPS = 4;
/** Delay between steps when a phase is picked by click or keyboard. */
const STEP_MS = 280;
/** Pinned stage: scroll distance (in viewport heights) the stage stays locked. */
const PIN_SCROLL_VH = 1.6;
/** Share of that distance that plays the 21 days; the rest holds the final state. */
const PIN_PLAY_SHARE = 0.92;
/** Phones: scroll distance (in stable viewport heights, 100svh) the sticky stage plays. */
const MOBILE_SCROLL_VH = 2.2;
/** Blur reached as the released stage scrolls away. */
const EXIT_BLUR_PX = 12;
/** The heatmap arrives out of focus while the stage leaves (a rack focus between both). */
const CADENCE_ENTER_BLUR_PX = 10;

/**
 * Scroll progress (0..1) → playhead state. Each phase gets an equal share of scroll
 * so short phases (Problema = 2 days) still play all 4 steps smoothly.
 */
function stateFromScrollProgress(progress: number) {
  const clamped = Math.min(0.9999, Math.max(0, progress));
  const scaled = clamped * PHASES.length;
  const index = Math.floor(scaled);
  const local = scaled - index;
  const phase = PHASES[index];
  const pct = phase.leftPct + local * phase.widthPct;
  const day = Math.min(TOTAL_DAYS, Math.max(1, Math.floor((pct / 100) * TOTAL_DAYS) + 1));
  const step = Math.min(STEPS, Math.floor(local * STEPS) + 1);
  return { index, pct, day, step };
}

/**
 * Direct Gantt percentage (0..100, from pointer drag/click) → phase, day, and step.
 */
function stateFromPct(rawPct: number) {
  const pct = Math.min(99.6, Math.max(0.4, rawPct));
  let index = PHASES.findIndex((p) => pct >= p.leftPct && pct < p.leftPct + p.widthPct);
  if (index === -1) index = PHASES.length - 1;
  const phase = PHASES[index];
  const local = Math.min(0.9999, Math.max(0, (pct - phase.leftPct) / phase.widthPct));
  const day = Math.min(TOTAL_DAYS, Math.max(1, Math.floor((pct / 100) * TOTAL_DAYS) + 1));
  const step = Math.min(STEPS, Math.floor(local * STEPS) + 1);
  return { index, pct, day, step };
}

/** Exact 0..1 fill ratio where the vertical playhead intersects the active phase bar. */
function exactFillScale(pct: number, index: number): number {
  const phase = PHASES[index];
  if (!phase || phase.widthPct <= 0) return 1;
  return Math.min(1, Math.max(0, (pct - phase.leftPct) / phase.widthPct));
}

const INITIAL_PCT = PHASES[0].leftPct + PHASES[0].widthPct * 0.72;
const INITIAL_FILL = exactFillScale(INITIAL_PCT, 0);

export function Focus() {
  const locale = useLocale();
  const t = FOCUS_COPY[locale];
  const phases = localizePhases(locale);
  const scopeRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const cadenceBoxRef = useRef<HTMLDivElement>(null);
  const cadenceRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const dayLabelRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [step, setStep] = useState(STEPS);
  const [isDragging, setIsDragging] = useState(false);

  const activeRef = useRef(0);
  const stepRef = useRef(STEPS);
  const pctRef = useRef(INITIAL_PCT);
  const dayRef = useRef(2);
  const stepTimers = useRef<number[]>([]);
  const playheadTweenRef = useRef<gsap.core.Tween | null>(null);
  const manualLockScrollY = useRef<number | null>(null);
  const draggingRef = useRef(false);
  const reducedMotion = useReducedMotion() ?? false;

  const clearStepTimers = useCallback(() => {
    stepTimers.current.forEach((id) => window.clearTimeout(id));
    stepTimers.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearStepTimers();
      playheadTweenRef.current?.kill();
    };
  }, [clearStepTimers]);

  const showStep = useCallback((next: number) => {
    stepRef.current = next;
    setStep(next);
  }, []);

  /**
   * Synchronously paints the playhead beam, live day pill, and active bar fill from ONE
   * exact percentage in the same frame — zero React re-renders and zero subpixel drift.
   */
  const paintPlayhead = useCallback(
    (pct: number, index: number, day: number) => {
      pctRef.current = pct;
      dayRef.current = day;
      const node = timelineRef.current;
      if (node) {
        const fill = exactFillScale(pct, index);
        node.style.setProperty('--playhead-pct', `${pct.toFixed(4)}%`);
        node.style.setProperty('--phase-fill', fill.toFixed(4));
      }
      if (dayLabelRef.current) {
        const nextLabel = t.dayPadded(day);
        if (dayLabelRef.current.textContent !== nextLabel) {
          dayLabelRef.current.textContent = nextLabel;
        }
      }
    },
    [t],
  );

  useEffect(() => {
    paintPlayhead(pctRef.current, activeRef.current, dayRef.current);
  }, [paintPlayhead]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-focus-heading]', {
          ...enterFrom(),
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-focus-heading]',
            start: enterStart(),
            once: true,
          },
        });
      });

      const applyScroll = (progress: number) => {
        if (draggingRef.current) return;
        if (manualLockScrollY.current !== null) {
          if (Math.abs(window.scrollY - manualLockScrollY.current) < 48) return;
          manualLockScrollY.current = null;
        }

        playheadTweenRef.current?.kill();
        const next = stateFromScrollProgress(progress);
        paintPlayhead(next.pct, next.index, next.day);

        if (next.index !== activeRef.current) {
          activeRef.current = next.index;
          setActiveIndex(next.index);
        }
        if (next.step !== stepRef.current) {
          clearStepTimers();
          showStep(next.step);
        }
      };

      // Desktop, tall enough for the whole stage: pin the Gantt + panel while the scroll plays
      // the 21 days, then release it and blur it out as it leaves (the next block scrolls in).
      mm.add('(min-width: 1024px) and (min-height: 800px) and (prefers-reduced-motion: no-preference)', () => {
        const pin = pinRef.current;
        const stage = stageRef.current;
        if (!pin || !stage) return;

        const headerHeight = () => document.querySelector('header')?.getBoundingClientRect().height ?? 64;
        // Centered in the space under the fixed header (flush under it when it barely fits).
        const centeredTop = (el: HTMLElement) => {
          const header = headerHeight();
          return Math.round(header + Math.max(16, (window.innerHeight - header - el.offsetHeight) / 2));
        };
        const pinTop = () => centeredTop(pin);
        const pinDistance = () => Math.round(window.innerHeight * PIN_SCROLL_VH);

        const pinST = ScrollTrigger.create({
          trigger: pin,
          pin,
          start: () => `top ${pinTop()}px`,
          end: () => `+=${pinDistance()}`,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // The last stretch holds on "Producción · live" before the stage lets go.
          onUpdate: (self) => applyScroll(Math.min(1, self.progress / PIN_PLAY_SHARE)),
        });
        applyScroll(Math.min(1, pinST.progress / PIN_PLAY_SHARE));

        const exit = gsap.fromTo(
          stage,
          { filter: 'blur(0px)', opacity: 1, scale: 1, y: 0 },
          {
            filter: `blur(${EXIT_BLUR_PX}px)`,
            opacity: 0,
            scale: 0.96,
            y: -24,
            ease: 'power1.in',
            immediateRender: false,
            scrollTrigger: {
              trigger: pin,
              start: () => pinST.end,
              // Fully gone exactly as its last pixel passes under the header: it never turns
              // invisible while it still takes up space on screen (that read as an empty gap).
              end: () => pinST.end + Math.round(pinTop() + stage.offsetHeight - headerHeight()),
              scrub: true,
              invalidateOnRefresh: true,
              onEnter: () => gsap.set(stage, { willChange: 'filter, opacity, transform' }),
              onLeaveBack: () => gsap.set(stage, { clearProps: 'filter,opacity,transform,willChange' }),
            },
          },
        );

        // ── Rack focus: the commit record arrives out of focus while the stage leaves ──
        const cadenceBox = cadenceBoxRef.current;
        const cadence = cadenceRef.current;
        let focusIn: gsap.core.Tween | null = null;
        if (cadenceBox && cadence) {
          focusIn = gsap.fromTo(
            cadence,
            { filter: `blur(${CADENCE_ENTER_BLUR_PX}px)`, opacity: 0.3, y: 40 },
            {
              filter: 'blur(0px)',
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              immediateRender: false,
              scrollTrigger: {
                trigger: cadenceBox,
                start: 'top bottom',
                // Sharp by the time it is fully on screen, so the commit scan plays in focus.
                end: 'top 60%',
                scrub: true,
                invalidateOnRefresh: true,
                onEnter: () => gsap.set(cadence, { willChange: 'filter, opacity, transform' }),
                // Drop the inline blur(0) once sharp so the block stops being a filter layer.
                onLeave: () => gsap.set(cadence, { clearProps: 'filter,opacity,transform,willChange' }),
                onLeaveBack: () => gsap.set(cadence, { clearProps: 'filter,opacity,transform,willChange' }),
              },
            },
          );
        }

        return () => {
          exit.scrollTrigger?.kill();
          exit.kill();
          pinST.kill();
          focusIn?.scrollTrigger?.kill();
          focusIn?.kill();
          gsap.set(stage, { clearProps: 'filter,opacity,transform,willChange' });
          if (cadence) gsap.set(cadence, { clearProps: 'filter,opacity,transform,willChange' });
          showStep(STEPS);
        };
      });

      // Phones and tablets: the same story driven by scroll, without scroll-jacking. When the
      // tracks and the step detail fit on screen, the stage sticks natively (CSS sticky, no
      // JS pin) for MOBILE_SCROLL_VH of scroll while the steps play 01 to 04; on screens too
      // short for that it simply advances as the stage passes the middle of the viewport.
      // Lengths come from 100svh so the address bar showing or hiding never moves them.
      mm.add('(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)', () => {
        const pin = pinRef.current;
        const stage = stageRef.current;
        if (!pin || !stage) return;

        let st: ScrollTrigger | null = null;
        let mode: 'sticky' | 'flow' | null = null;
        let builtHeight = 0;

        const clear = () => {
          st?.kill();
          st = null;
          stage.style.removeProperty('position');
          stage.style.removeProperty('top');
          pin.style.removeProperty('min-height');
        };

        // Decides sticky or flow from the stage's real height. Re-run when that height
        // settles (fonts, images), so an early measurement never locks the wrong mode.
        const build = () => {
          const height = stage.offsetHeight;
          const header = document.querySelector('header')?.getBoundingClientRect().height ?? 64;
          const vh = stableViewportHeight();
          const free = vh - header - 8;
          const next = height <= free ? 'sticky' : 'flow';
          if (next === mode && Math.abs(height - builtHeight) < 4) return;
          clear();
          mode = next;
          builtHeight = height;

          if (next === 'sticky') {
            const stickTop = Math.round(header + 4 + Math.max(0, (free - height) / 2));
            const room = Math.round(vh * MOBILE_SCROLL_VH);
            Object.assign(stage.style, { position: 'sticky', top: `${stickTop}px` });
            // The room goes in the content box (min-height): a sticky child only travels
            // inside its parent's content box, so padding would leave it nowhere to stick.
            pin.style.minHeight = `${height + room}px`;
            st = ScrollTrigger.create({
              trigger: pin,
              start: `top ${stickTop}px`,
              end: `+=${room}`,
              onUpdate: (self) => applyScroll(Math.min(1, self.progress / PIN_PLAY_SHARE)),
            });
            applyScroll(Math.min(1, st.progress / PIN_PLAY_SHARE));
          } else {
            st = ScrollTrigger.create({
              trigger: stage,
              start: 'top 75%',
              end: 'bottom 25%',
              onUpdate: (self) => applyScroll(self.progress),
            });
            applyScroll(st.progress);
          }
          // The page height changed: re-measure the triggers below this one.
          requestAnimationFrame(() => ScrollTrigger.refresh());
        };

        build();
        const ro = new ResizeObserver(() => build());
        ro.observe(stage);
        let alive = true;
        void document.fonts?.ready.then(() => {
          if (alive) build();
        });

        return () => {
          alive = false;
          ro.disconnect();
          clear();
          showStep(STEPS);
        };
      });

      // Desktop on short screens (the stage would not fit pinned): 1:1 scrubbed playhead
      // while the stage scrolls by (scrub: true avoids double-lerp lag with Lenis).
      mm.add('(min-width: 1024px) and (max-height: 799.98px) and (prefers-reduced-motion: no-preference)', () => {
        if (!stageRef.current) return;

        const st = ScrollTrigger.create({
          trigger: '#process-mini-app',
          start: 'bottom bottom-=24',
          endTrigger: '#process-tracks',
          end: 'bottom top+=140',
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyScroll(self.progress),
        });
        applyScroll(st.progress);

        return () => {
          st.kill();
          showStep(STEPS);
        };
      });
    },
    { scope: scopeRef, dependencies: [paintPlayhead] },
  );

  const selectPhase = useCallback(
    (index: number) => {
      playTick();
      manualLockScrollY.current = typeof window !== 'undefined' ? window.scrollY : null;
      activeRef.current = index;
      setActiveIndex(index);

      const phase = PHASES[index];
      if (phase) {
        const targetPct = phase.leftPct + phase.widthPct * 0.85;
        playheadTweenRef.current?.kill();

        if (reducedMotion) {
          paintPlayhead(targetPct, index, phase.endDay);
        } else {
          const proxy = { pct: pctRef.current };
          playheadTweenRef.current = gsap.to(proxy, {
            pct: targetPct,
            duration: 0.36,
            ease: 'power3.out',
            onUpdate: () => {
              const d = Math.min(
                TOTAL_DAYS,
                Math.max(1, Math.floor((proxy.pct / 100) * TOTAL_DAYS) + 1),
              );
              paintPlayhead(proxy.pct, index, d);
            },
          });
        }
      }

      clearStepTimers();
      if (reducedMotion) {
        showStep(STEPS);
        return;
      }
      showStep(1);
      for (let next = 2; next <= STEPS; next++) {
        stepTimers.current.push(window.setTimeout(() => showStep(next), (next - 1) * STEP_MS));
      }
    },
    [clearStepTimers, paintPlayhead, reducedMotion, showStep],
  );

  const scrubToClientX = useCallback(
    (clientX: number) => {
      const box = timelineRef.current?.getBoundingClientRect();
      if (!box || box.width <= 0) return;
      const pct = ((clientX - box.left) / box.width) * 100;
      const next = stateFromPct(pct);

      playheadTweenRef.current?.kill();
      clearStepTimers();
      paintPlayhead(next.pct, next.index, next.day);

      if (next.index !== activeRef.current) {
        playTick();
        activeRef.current = next.index;
        setActiveIndex(next.index);
      }
      if (next.step !== stepRef.current) {
        showStep(next.step);
      }
    },
    [clearStepTimers, paintPlayhead, showStep],
  );

  const handleScrubPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    draggingRef.current = true;
    setIsDragging(true);
    manualLockScrollY.current = window.scrollY;
    playClick();
    scrubToClientX(event.clientX);
  };

  const handleScrubPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    scrubToClientX(event.clientX);
  };

  const handleScrubPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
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
      className="mx-auto mt-[var(--section-y)] max-w-[1160px] scroll-mt-24 px-4 pb-0 sm:px-6 lg:px-12"
    >
      <SectionHeader
        title={t.title}
        description={t.description}
        titleClassName="max-w-[24ch]"
        dataAttr={{ 'data-focus-heading': '' }}
      />

      {/* Pin target (desktop): unstyled so it never changes layout; the stage inside blurs out. */}
      <div ref={pinRef}>
        {/* Open-canvas 21-day interactive Gantt bounded by hairlines (zero nested outer card) */}
        <div
          ref={stageRef}
          className="relative border-y border-[var(--hairline)] py-3 sm:py-8"
        >
          <div
            ref={timelineRef}
            style={
              {
                '--playhead-pct': `${INITIAL_PCT}%`,
                '--phase-fill': `${INITIAL_FILL}`,
              } as CSSProperties
            }
            className="relative"
          >
            {/* Interactive 21-day precision ruler (desktop: click or drag anywhere to scrub) */}
            <div
              role="presentation"
              aria-label={t.scrubberLabel}
              onPointerDown={handleScrubPointerDown}
              onPointerMove={handleScrubPointerMove}
              onPointerUp={handleScrubPointerUp}
              onPointerCancel={handleScrubPointerUp}
              className={cn(
                'relative mb-5 hidden h-10 select-none border-b border-[var(--hairline)] lg:block',
                isDragging ? 'cursor-grabbing' : 'cursor-ew-resize',
              )}
            >
              {/* 21 fine daily tick marks */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-3">
                {ALL_DAYS.map((day) => {
                  const isMajor = MAJOR_DAY_SET.has(day);
                  const isLast = day === TOTAL_DAYS;
                  return (
                    <span
                      key={day}
                      style={isLast ? { right: 0 } : { left: `${dayLeftPct(day)}%` }}
                      className={cn(
                        'absolute bottom-0 w-px',
                        isMajor ? 'h-2.5 bg-[var(--border-strong)]' : 'h-1.5 bg-[var(--hairline)]',
                      )}
                    />
                  );
                })}
              </div>

              {/* Major day labels */}
              <div
                aria-hidden="true"
                className="pointer-events-none relative h-5 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)] tabular-nums"
              >
                {MAJOR_TICKS.map((tick) => (
                  <span
                    key={tick.day}
                    style={tick.alignRight ? { right: 0 } : { left: `${dayLeftPct(tick.day)}%` }}
                    className="absolute top-0 whitespace-nowrap leading-none"
                  >
                    {t.day(tick.day)}
                  </span>
                ))}
              </div>

              {/* Draggable Live Day Pill attached to the playhead (driven by --playhead-pct) */}
              <div
                style={{ left: 'var(--playhead-pct)' }}
                className={cn(
                  'gantt-playhead-pill pointer-events-none absolute -bottom-2.5 z-30 -translate-x-1/2',
                  isDragging && 'scale-105',
                )}
              >
                <span ref={dayLabelRef} className="tabular-nums">
                  {t.dayPadded(2)}
                </span>
              </div>
            </div>

            {/* Vertical hairlines + live Signal Emerald playhead beam (desktop) */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden lg:block"
              >
                {MAJOR_TICKS.filter((tick) => tick.day > 1 && !tick.alignRight).map((tick) => (
                  <span
                    key={tick.day}
                    style={{ left: `${dayLeftPct(tick.day)}%` }}
                    className="absolute inset-y-0 w-px bg-[var(--hairline)]"
                  />
                ))}
              </div>

              {/* Interactive Playhead beam with subtle emerald glow (passes behind z-20 bar labels) */}
              <div
                aria-hidden="true"
                onPointerDown={handleScrubPointerDown}
                onPointerMove={handleScrubPointerMove}
                onPointerUp={handleScrubPointerUp}
                onPointerCancel={handleScrubPointerUp}
                style={{ left: 'var(--playhead-pct)' }}
                className={cn(
                  'gantt-playhead-beam absolute -top-2 bottom-0 z-10 hidden w-4 -translate-x-1/2 lg:flex lg:justify-center',
                  isDragging ? 'cursor-grabbing' : 'cursor-ew-resize',
                )}
              >
                <span className="gantt-playhead-line" />
              </div>

              {/* Responsive interactive phase tracks */}
              <div
                id="process-tracks"
                role="tablist"
                aria-label={t.phases}
                className="relative flex flex-col gap-2 sm:gap-3"
              >
                {phases.map((phase, index) => {
                  const isActive = index === activeIndex;
                  const isCompleted = index < activeIndex;
                  const barStyle = {
                    '--bar-left': `${phase.leftPct}%`,
                    '--bar-width': `${phase.widthPct}%`,
                  } as CSSProperties;

                  return (
                    <div key={phase.num} className="relative flex items-center lg:h-12">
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
                          'group relative z-20 flex min-h-12 w-full flex-col justify-center gap-1.5 overflow-hidden rounded-[var(--radius-sm)] border px-3 py-2.5 text-left sm:min-h-14 sm:gap-2 sm:py-3 cursor-pointer transition-[background-color,border-color,color,box-shadow] duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:absolute lg:left-[var(--bar-left)] lg:h-12 lg:min-h-12 lg:w-[var(--bar-width)] lg:flex-row lg:items-center lg:py-0',
                          phase.compactBar ? 'lg:justify-center' : 'lg:justify-between',
                          phase.openEnded && 'lg:rounded-r-none lg:border-r-0 lg:pr-12',
                          isActive
                            ? 'border-[var(--accent-fill)] bg-[var(--surface-raised)] text-[var(--ink-primary)] shadow-[var(--shadow-hover)]'
                            : isCompleted
                              ? 'border-[var(--accent-border)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] hover:border-[var(--accent-fill)]'
                              : 'border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-secondary)] hover:border-[var(--accent-border)] hover:bg-[color-mix(in_oklch,var(--accent-soft)_42%,var(--surface-raised))] hover:text-[var(--ink-primary)]',
                        )}
                      >
                        {/* GPU-composited inner progress fill locked subpixel-exact to --playhead-pct */}
                        {isActive ? (
                          <span
                            aria-hidden="true"
                            style={{ transform: 'scaleX(var(--phase-fill, 1))' }}
                            className="pointer-events-none absolute inset-0 hidden origin-left bg-[var(--accent-soft)] will-change-transform lg:block"
                          />
                        ) : null}

                        <span
                          className={cn(
                            'relative z-10 flex w-full items-center justify-between gap-2',
                            phase.compactBar && 'lg:w-auto lg:justify-center',
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className={cn(
                                'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-[var(--dur-micro)]',
                                isActive
                                  ? 'bg-[var(--accent-fill)] text-[var(--accent-on-fill)]'
                                  : isCompleted
                                    ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                                    : 'bg-[var(--surface-subtle)] text-[var(--ink-muted)] group-hover:text-[var(--accent-ink)]',
                              )}
                            >
                              <PhaseIcon index={index} completed={isCompleted} />
                            </span>

                            <span
                              className={cn(
                                'tabular-nums shrink-0 font-[family-name:var(--font-mono)] text-xs font-medium',
                                phase.compactBar && 'lg:sr-only',
                                isActive || isCompleted
                                  ? 'text-[var(--accent-ink)]'
                                  : 'text-[var(--ink-muted)]',
                              )}
                            >
                              {phase.num}
                            </span>
                            <span
                              className={cn(
                                'truncate font-[family-name:var(--font-sans)] text-sm font-semibold tracking-[-0.01em]',
                                phase.compactBar && 'lg:sr-only',
                                isActive || isCompleted
                                  ? 'text-[var(--ink-primary)]'
                                  : 'text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)]',
                              )}
                            >
                              {phase.title}
                            </span>
                          </span>
                          <span
                            className={cn(
                              'tabular-nums shrink-0 text-right font-[family-name:var(--font-mono)] text-xs font-medium',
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
                            className="pointer-events-none absolute -inset-y-px right-0 z-10 hidden w-12 bg-gradient-to-l from-[var(--surface-canvas)] to-transparent lg:block"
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
                              isActive || isCompleted
                                ? 'bg-[var(--accent-fill)]'
                                : 'bg-[var(--border-strong)]',
                            )}
                            style={{ left: `${phase.leftPct}%`, width: `${phase.widthPct}%` }}
                          />
                        </span>
                      </button>

                      {/* External precision Gantt label for compact Phase 01 bar on desktop */}
                      {phase.compactBar ? (
                        <button
                          type="button"
                          tabIndex={-1}
                          aria-hidden="true"
                          onClick={() => selectPhase(index)}
                          style={{ left: `calc(${phase.leftPct + phase.widthPct}% + 12px)` }}
                          className={cn(
                            'absolute top-1/2 z-20 hidden -translate-y-1/2 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[var(--surface-canvas)] px-3 py-1 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:inline-flex',
                            isActive
                              ? 'text-[var(--ink-primary)]'
                              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                          )}
                        >
                          <span className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]">
                            {phase.num}
                          </span>
                          <span className="font-[family-name:var(--font-sans)] text-sm font-semibold tracking-[-0.01em]">
                            {phase.title}
                          </span>
                          <span
                            className={cn(
                              'tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium',
                              isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                            )}
                          >
                            {phase.days}
                          </span>
                        </button>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active phase: rich editorial story + step controls + live BondiMDP studio preview */}
          <div
            id={`process-panel-${activePhase.num}`}
            role="tabpanel"
            aria-labelledby={`process-tab-${activePhase.num}`}
            className="mt-3 grid gap-6 border-t border-[var(--hairline)] pt-3 sm:mt-6 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_520px] lg:items-stretch lg:gap-x-12"
          >
            <div className="flex min-w-0 flex-col justify-between gap-6">
              {/* Phones: the tallest step's height, so swapping steps never moves the link. */}
              <div className="max-lg:min-h-[273px]" data-story-box>
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={activePhase.num}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    transition: { duration: MOTION_DUR.base, ease: MOTION_EASE.editorial },
                  }}
                  exit={
                    reducedMotion
                      ? undefined
                      : {
                          opacity: 0,
                          y: -6,
                          transition: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
                        }
                  }
                  className="flex flex-col gap-4 sm:gap-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)] tabular-nums">
                        <PhaseIcon index={activeIndex} />
                        <span>{activePhase.num} / 04</span>
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                        {activePhase.days}
                      </span>
                    </div>

                    <h3 className="mt-2 font-[family-name:var(--font-sans)] text-[22px] font-bold sm:mt-3 leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
                      {activePhase.title}
                    </h3>

                    <p className="mt-2 max-w-[52ch] font-[family-name:var(--font-sans)] text-base font-medium leading-[1.45] text-[var(--ink-secondary)]">
                      {activePhase.takeaway}
                    </p>
                  </div>

                  <PhaseLog phase={activeIndex} step={step} locale={locale} />
                </m.div>
              </AnimatePresence>
              </div>

              {/* Bottom case study link (phones: under the mini app, outside the sticky stage) */}
              <div className="hidden border-t border-[var(--hairline)] pt-4 lg:block">
                <BondiLink locale={locale} label={t.bondi} />
              </div>
            </div>

            {/* Desktop column; phones get their own copy below the sticky stage. */}
            <div className="hidden lg:contents">
              <ProcessMiniApp
                phase={activeIndex}
                step={step}
                locale={locale}
                reduced={reducedMotion}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Phones and tablets: the BondiMDP mini app follows the stage instead of living inside
          it, so the tracks and the step detail fit on screen together while they play. */}
      <div className="mt-6 lg:hidden">
        <ProcessMiniApp
          id="process-mini-app-mobile"
          phase={activeIndex}
          step={step}
          locale={locale}
          reduced={reducedMotion}
        />
        <div className="mt-4 border-t border-[var(--hairline)] pt-4">
          <BondiLink locale={locale} label={t.bondi} />
        </div>
      </div>

      {/* Honest GitHub contribution cadence inside Proceso (open canvas, zero nested box) */}
      {/* Outer box keeps the margin; the inner block takes the rack-focus transforms. */}
      <div ref={cadenceBoxRef} className="mt-[var(--section-y-tight)]">
        <div ref={cadenceRef} className="border-b border-[var(--hairline)] pb-6 sm:pb-8">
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
