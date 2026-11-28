'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import {
  Brain,
  Code,
  Layers,
  Lightbulb,
  MapPin,
  PenTool,
  RefreshCw,
  Search,
  Smartphone,
  Sparkle,
  Terminal,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { playTick } from '@/lib/sound';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface Step {
  num: string;
  frontTitle: string;
  role: string;
  backTitle: string;
  backDesc: string;
  bullets: { icon: LucideIcon; text: string }[];
  stats: string[];
}

const STEPS: Step[] = [
  {
    num: '01',
    frontTitle: 'Voy al problema',
    role: 'Product Thinking',
    backTitle: 'Hablo con quien lo sufre antes de escribir código',
    backDesc:
      'BondiMDP nació de detectar exactamente dónde la app existente le fallaba a la gente.',
    bullets: [
      { icon: Search, text: 'Research y validación con usuarios reales de Mar del Plata' },
      { icon: MapPin, text: 'Arribos y recorridos en tiempo real vía geolocalización' },
      { icon: Smartphone, text: 'Adopción orgánica, cero gasto en marketing' },
    ],
    stats: ['21k+ usuarios únicos', '+87k sesiones'],
  },
  {
    num: '02',
    frontTitle: 'Construyo de punta a punta',
    role: 'Full Stack Engineer',
    backTitle: 'Research, Figma, React/Next.js y deploy, sin handoff',
    backDesc: 'Diseño y desarrollo salen de la misma cabeza: sin fricción entre equipos.',
    bullets: [
      { icon: PenTool, text: 'Diseño y prototipo en Figma antes de escribir código' },
      { icon: Code, text: 'Programo el producto completo: React, Next.js, Astro' },
      { icon: Layers, text: 'Cero handoff: la misma persona diseña y construye' },
    ],
    stats: ['PWA en producción', 'React · Next.js · Astro'],
  },
  {
    num: '03',
    frontTitle: 'IA donde suma, humano que decide',
    role: 'IA & Tooling',
    backTitle: 'Agentes para ir rápido; yo reviso y decido cada línea que sale',
    backDesc:
      'En la Hackathon Cursor MdP llevamos un problema real de la agroindustria a una solución funcional en menos de 6 horas.',
    bullets: [
      {
        icon: Sparkle,
        text: 'Uso Claude, Cursor y agentes para prototipar y programar más rápido',
      },
      { icon: RefreshCw, text: 'Automatizo tareas repetitivas con scripts y APIs propias' },
      { icon: Brain, text: 'Reviso y decido yo cada línea antes de shippear' },
    ],
    stats: ['Hackathon Cursor MdP', 'Menos de 6 h'],
  },
  {
    num: '04',
    frontTitle: 'Mido e itero',
    role: 'Producto vivo',
    backTitle: 'Usuarios reales, no supuestos',
    backDesc: 'Lo que sale a producción se mide con uso real y se ajusta en base a eso.',
    bullets: [
      {
        icon: Wrench,
        text: 'BondiMDP: feedback mientras cargan los datos y aviso si la información puede estar desactualizada',
      },
      {
        icon: Lightbulb,
        text: 'lumus-control: lámparas WiZ por red local, sin nube (Mac/Win/Linux)',
      },
      { icon: Terminal, text: 'brewmenu: monitorea Homebrew desde la barra de menú' },
    ],
    stats: ['lumus-control', 'brewmenu'],
  },
];

export function Focus() {
  const scopeRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Header entrance on all viewports when motion is allowed
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-focus-heading]', {
          y: 22,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-focus-heading]',
            start: 'top 86%',
            once: true,
          },
        });
      });

      // Desktop pinned + scrubbed Step-Rail (brewmenu step-rail pattern driven by ScrollTrigger)
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        if (!pinRef.current) return;

        const st = ScrollTrigger.create({
          trigger: pinRef.current,
          start: 'top 96px',
          end: '+=1080',
          pin: true,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.04, self.progress)})`;
            }
            const nextIndex = Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length));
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

  const selectStep = (index: number) => {
    playTick();
    activeRef.current = index;
    setActiveIndex(index);

    // If desktop pin is active, smoothly align scroll position with the selected step
    const st = triggerRef.current;
    if (st && window.innerWidth >= 1024) {
      const targetProgress = (index + 0.15) / STEPS.length;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const activeStep = STEPS[activeIndex];

  return (
    <section
      ref={scopeRef}
      id="como-trabajo"
      className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6 sm:py-24 lg:px-12"
    >
      <div ref={pinRef}>
        <div data-focus-heading className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
              02 / Cómo Trabajo
            </span>
            <h2 className="mt-2 max-w-[26ch] text-[clamp(1.75rem,3.2vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
              Lo que sumo a tu producto
            </h2>
          </div>

          <span className="hidden font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] lg:inline">
            Scroll o clic para recorrer los pasos
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
          <div
            className="border-t border-[var(--hairline)]"
            role="tablist"
            aria-label="Etapas del método de trabajo"
          >
            {STEPS.map((step, index) => {
              const isActive = index === activeIndex;
              return (
                <div key={step.num} className="relative border-b border-[var(--hairline)]">
                  {isActive ? (
                    <m.span
                      layoutId="method-active-bar"
                      transition={{ type: 'spring', stiffness: 420, damping: 36, mass: 0.9 }}
                      className="absolute inset-y-0 left-0 w-[3px] rounded-full bg-[var(--accent-fill)]"
                      aria-hidden="true"
                    />
                  ) : null}

                  <button
                    type="button"
                    role="tab"
                    id={`method-tab-${step.num}`}
                    aria-selected={isActive}
                    aria-controls={`method-panel-${step.num}`}
                    onClick={() => selectStep(index)}
                    className="flex min-h-14 w-full items-baseline justify-between gap-4 py-5 pl-4 pr-2 text-left cursor-pointer transition-colors duration-[var(--dur-fast)]"
                  >
                    <span className="flex items-baseline gap-4">
                      <span
                        className={cn(
                          'tabular-nums font-[family-name:var(--font-mono)] text-xs font-semibold',
                          isActive ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                        )}
                      >
                        {step.num}
                      </span>
                      <span
                        className={cn(
                          'font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.015em] transition-colors duration-[var(--dur-fast)] sm:text-xl',
                          isActive
                            ? 'text-[var(--ink-primary)]'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-secondary)]',
                        )}
                      >
                        {step.frontTitle}
                      </span>
                    </span>
                    <span className="shrink-0 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                      {step.role}
                    </span>
                  </button>

                  {/* Mobile inline disclosure (hidden on desktop where right stage shows active step) */}
                  <div
                    className="disclosure-body lg:hidden"
                    data-open={isActive ? 'true' : 'false'}
                  >
                    <div className="disclosure-inner">
                      <div className="pb-5 pl-12 pr-2">
                        <p className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink-primary)]">
                          {step.backTitle}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {step.backDesc}
                        </p>
                        <ul className="mt-4 flex flex-col gap-3">
                          {step.bullets.map((bullet) => {
                            const Icon = bullet.icon;
                            return (
                              <li
                                key={bullet.text}
                                className="flex items-start gap-3 text-sm leading-relaxed text-[var(--ink-secondary)]"
                              >
                                <Icon
                                  size={15}
                                  className="mt-1 shrink-0 text-[var(--accent-ink)]"
                                  aria-hidden="true"
                                />
                                <span>{bullet.text}</span>
                              </li>
                            );
                          })}
                        </ul>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {step.stats.map((stat) => (
                            <span
                              key={stat}
                              className="rounded-[var(--radius-xs)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]"
                            >
                              {stat}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop evidence stage with scrubbed progress bar + crisp step transitions */}
          <div
            id={`method-panel-${activeStep.num}`}
            role="tabpanel"
            aria-labelledby={`method-tab-${activeStep.num}`}
            className="relative hidden overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-8 lg:block"
          >
            {/* Scrubbed top hairline progress bar (brewmenu step-rail signature) */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] bg-[var(--hairline)]"
            >
              <span
                ref={progressBarRef}
                className="block h-full w-full origin-left bg-[var(--accent-fill)] will-change-transform"
                style={{ transform: `scaleX(${(activeIndex + 1) / STEPS.length})` }}
              />
            </div>

            <div className="flex items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
              <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                Paso {activeStep.num} · {activeStep.role}
              </span>
              <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                {activeIndex + 1} / {STEPS.length}
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={activeStep.num}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.2, 0.9, 0.3, 1] }}
              >
                <h3 className="mt-6 text-2xl font-bold leading-snug tracking-[-0.02em] text-[var(--ink-primary)]">
                  {activeStep.backTitle}
                </h3>

                <p className="mt-3 max-w-[54ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                  {activeStep.backDesc}
                </p>

                <ul className="mt-6 flex flex-col gap-3">
                  {activeStep.bullets.map((bullet) => {
                    const Icon = bullet.icon;
                    return (
                      <li
                        key={bullet.text}
                        className="flex items-start gap-3 text-sm leading-relaxed text-[var(--ink-secondary)]"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--accent-soft)] text-[var(--accent-ink)]">
                          <Icon size={14} aria-hidden="true" />
                        </span>
                        <span>{bullet.text}</span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-8 flex flex-wrap gap-2 border-t border-[var(--hairline)] pt-5">
                  {activeStep.stats.map((stat) => (
                    <span
                      key={stat}
                      className="tabular-nums rounded-[var(--radius-pill)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]"
                    >
                      {stat}
                    </span>
                  ))}
                </div>
              </m.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
