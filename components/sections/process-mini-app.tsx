'use client';

import { useState } from 'react';
import {
  Bus,
  Check,
  Globe,
  Layers,
  MousePointer2,
  NotebookPen,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';

/**
 * BondiMDP built in miniature, in step with the Proceso playhead, following the app's
 * real flow (bondimdp.com.ar, cuando-llega-mi-bondi): pick the line, the street and corner,
 * then the arrivals sheet. The same six blocks gain fidelity phase by phase: pencil
 * sketch → wireframe → Figma UI → AI-assisted code → live interactive app.
 */

export type MiniFidelity = 'off' | 'sketch' | 'wire' | 'ui' | 'real';

/** Block order: header, line step, street step, arrivals header, arrival 1, arrival 2. */
const BLOCKS = 6;

/** Which blocks are drawn (sketch, wireframe) or built (real) at each step (1..4). */
const SKETCH_REVEAL = [2, 3, 5, 6];
const WIRE_REVEAL = [3, 6, 6, 6];
const UI_REVEAL = [0, 0, 4, 6];
const BUILT: number[][] = [[0], [0, 1, 2], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5]];

export function blockFidelity(phase: number, step: number, block: number): MiniFidelity {
  const s = Math.min(4, Math.max(1, step)) - 1;
  if (phase === 0) return block < SKETCH_REVEAL[s] ? 'sketch' : 'off';
  if (phase === 1) {
    if (block < UI_REVEAL[s]) return 'ui';
    return block < WIRE_REVEAL[s] ? 'wire' : 'off';
  }
  if (phase === 2) return BUILT[s].includes(block) ? 'real' : 'ui';
  return 'real';
}

/** Newly compiled blocks in Phase 2 (Build + AI) receive a subtle emerald compile pulse. */
function isFreshlyCompiled(phase: number, step: number, block: number): boolean {
  if (phase !== 2) return false;
  const s = Math.min(4, Math.max(1, step)) - 1;
  const prev = s > 0 ? BUILT[s - 1] : [];
  return BUILT[s].includes(block) && !prev.includes(block);
}

interface StopPreset {
  line: string;
  street: string;
  corner: string;
  destination: string;
  times: [string, string];
}

/** Real Mar del Plata stops for live interactive toggling in Production phase. */
const STOPS: StopPreset[] = [
  {
    line: '541',
    street: 'Av. Juan H. Jara',
    corner: 'Beruti',
    destination: 'A CAMET',
    times: ['4 min', '19 min'],
  },
  {
    line: '511',
    street: 'Av. Independencia',
    corner: 'Luro',
    destination: 'A PLAYA SERENA',
    times: ['2 min', '14 min'],
  },
];

const COPY = {
  es: {
    label: [
      'BondiMDP en la fase Problema: boceto a mano de la consulta de arribos',
      'BondiMDP en la fase Diseño: el wireframe pasa a componentes en Figma',
      'BondiMDP en la fase Build + IA: los componentes reales se compilan uno por uno',
      'BondiMDP en producción: la app viva consultando arribos en Mar del Plata',
    ],
    tool: ['cuaderno · campo', 'Figma · BondiMDP.fig', 'cursor · localhost:3000', 'bondimdp.com.ar'],
    status: (phase: number, step: number) => {
      if (phase === 0) return step < 4 ? `boceto · ${step}/4` : 'flujo claro';
      if (phase === 1) return step < 3 ? 'wireframe' : 'componentes';
      if (phase === 2) {
        return ['Layout.tsx', 'StepField.tsx', 'ArriboCard.tsx', 'build OK'][Math.min(3, step - 1)];
      }
      return 'en vivo';
    },
    hand: {
      header: 'bondi mdp',
      line: '1 · línea',
      street: '2 · calle y esquina',
      sheet: '541 · parada',
      row1: '¿cuánto falta?',
      row2: '¿el dato es real?',
    },
    live: 'Vivo',
    lineLabel: 'Línea',
    streetLabel: 'Calle y esquina',
    and: 'y',
    switchLine: 'Cambiar línea de ejemplo en la vista previa',
    tryTap: 'Probá tocar la línea',
  },
  en: {
    label: [
      'BondiMDP in the Problem phase: a hand sketch of the arrivals lookup',
      'BondiMDP in the Design phase: the wireframe becomes Figma components',
      'BondiMDP in the Build + AI phase: real components compile one by one',
      'BondiMDP in production: the live app checking real arrivals in Mar del Plata',
    ],
    tool: ['notebook · field', 'Figma · BondiMDP.fig', 'cursor · localhost:3000', 'bondimdp.com.ar'],
    status: (phase: number, step: number) => {
      if (phase === 0) return step < 4 ? `sketch · ${step}/4` : 'clear flow';
      if (phase === 1) return step < 3 ? 'wireframe' : 'components';
      if (phase === 2) {
        return ['Layout.tsx', 'StepField.tsx', 'ArriboCard.tsx', 'build OK'][Math.min(3, step - 1)];
      }
      return 'live';
    },
    hand: {
      header: 'bondi mdp',
      line: '1 · line',
      street: '2 · street + corner',
      sheet: '541 · stop',
      row1: 'how long?',
      row2: 'is the data real?',
    },
    live: 'Live',
    lineLabel: 'Line',
    streetLabel: 'Street and corner',
    and: '&',
    switchLine: 'Switch sample bus line in the live preview',
    tryTap: 'Tap the line to switch',
  },
} satisfies Record<Locale, unknown>;

/** Clean hand-drawn graphite rectangle outline (single crisp organic pass, zero broken corners). */
function Rough() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="ma-rough">
      <path d="M1.5 3.5 C34 1.5, 68 2, 98.5 3 C99.2 35, 98 67, 98.5 96.5 C66 98.5, 32 97.5, 1.8 97 C1 66, 2 34, 1.5 3.5 Z" />
    </svg>
  );
}

/** Wireframe placeholder bar. */
function Bar({ w }: { w: string }) {
  return <span className="ma-wire-bar" style={{ width: w }} />;
}

/** Numbered step that becomes a check once the block is built (the app's StepField). */
function StepMark({ n, done }: { n: number; done: boolean }) {
  return (
    <span className="ma-step-mark" data-done={done}>
      {done ? <Check size={14} strokeWidth={2.25} aria-hidden="true" /> : n}
    </span>
  );
}

function PhaseToolIcon({ phase }: { phase: number }) {
  if (phase === 0) return <NotebookPen size={14} strokeWidth={1.75} aria-hidden="true" />;
  if (phase === 1) return <Layers size={14} strokeWidth={1.75} aria-hidden="true" />;
  if (phase === 2) return <Terminal size={14} strokeWidth={1.75} aria-hidden="true" />;
  return <Globe size={14} strokeWidth={1.75} aria-hidden="true" />;
}

export interface ProcessMiniAppProps {
  phase: number;
  step: number;
  locale: Locale;
  reduced: boolean;
  /** DOM id (the phone layout renders a second copy below the sticky stage). */
  id?: string;
}

export function ProcessMiniApp({ phase, step, locale, id = 'process-mini-app' }: ProcessMiniAppProps) {
  const t = COPY[locale];
  const [stopIdx, setStopIdx] = useState(0);
  const stop = phase === 3 ? STOPS[stopIdx] : STOPS[0];

  const fi = Array.from({ length: BLOCKS }, (_, b) => blockFidelity(phase, step, b));
  const live = phase === 3;
  const selected = phase === 1 && step >= 3;
  const done = (b: number) => fi[b] === 'real';

  return (
    <figure
      id={id}
      role="region"
      aria-label={t.label[phase]}
      data-phase={phase}
      data-step={step}
      data-live={live}
      className="mini-app"
    >
      {/* Contextual Studio Chrome Header */}
      <div className="ma-bar">
        <span className="ma-tool">
          {live ? (
            <span aria-hidden="true" className="ma-window-dots">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <span className="ma-tool-icon">
              <PhaseToolIcon phase={phase} />
            </span>
          )}
          <span className={live ? 'ma-url-pill' : undefined}>{t.tool[phase]}</span>
        </span>

        <span className="ma-status" data-accent={phase === 2 || phase === 3}>
          {phase === 2 && step < 4 ? (
            <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
          ) : null}
          {phase === 2 && step === 4 ? (
            <Check size={14} strokeWidth={2} aria-hidden="true" />
          ) : null}
          {live ? <span aria-hidden="true" className="ma-status-dot" /> : null}
          <span>{t.status(phase, step)}</span>
        </span>
      </div>

      {/* Stage Canvas (mutates from dot paper → Figma grid → live BondiMDP light theme) */}
      <div className="ma-body">
        {/* Header: bus mark, wordmark, live pill */}
        <div
          className="ma-block ma-header"
          data-fi={fi[0]}
          data-compiled={isFreshlyCompiled(phase, step, 0)}
        >
          <Rough />
          <span className="ma-layer ma-hand">{t.hand.header}</span>
          <span className="ma-layer ma-wire justify-between">
            <Bar w="38%" />
            <Bar w="16%" />
          </span>
          <span className="ma-layer ma-ui justify-between">
            <span className="flex items-center gap-2">
              <span className="ma-busmark">
                <Bus size={14} strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="ma-logo">
                BONDI<span>MDP</span>
              </span>
            </span>
            <span className="ma-chip">
              <span className="ma-chip-dot" />
              {t.live}
            </span>
          </span>
        </div>

        <div className="ma-grid">
          {/* Left: the search steps */}
          <div className="ma-list">
            <div
              className="ma-block ma-step"
              data-fi={fi[1]}
              data-compiled={isFreshlyCompiled(phase, step, 1)}
              data-interactive={live}
            >
              <Rough />
              <span className="ma-layer ma-hand">{t.hand.line}</span>
              <span className="ma-layer ma-wire">
                <span className="ma-wire-dot" />
                <span className="flex flex-col gap-1">
                  <Bar w="28px" />
                  <Bar w="40px" />
                </span>
              </span>
              {live ? (
                <button
                  type="button"
                  onClick={() => setStopIdx((prev) => (prev + 1) % STOPS.length)}
                  aria-label={t.switchLine}
                  className="ma-layer ma-ui ma-step-btn gap-2"
                >
                  <StepMark n={1} done={done(1)} />
                  <span className="flex min-w-0 flex-1 flex-col text-left">
                    <span className="ma-step-label">{t.lineLabel}</span>
                    <span className="ma-step-value tabular-nums">{stop.line}</span>
                  </span>
                  <span className="ma-switch-pill tabular-nums">
                    {STOPS[(stopIdx + 1) % STOPS.length].line} ↻
                  </span>
                </button>
              ) : (
                <span className="ma-layer ma-ui gap-2">
                  <StepMark n={1} done={done(1)} />
                  <span className="flex min-w-0 flex-col">
                    <span className="ma-step-label">{t.lineLabel}</span>
                    <span className="ma-step-value tabular-nums">{stop.line}</span>
                  </span>
                </span>
              )}
            </div>

            <div
              className="ma-block ma-step"
              data-fi={fi[2]}
              data-compiled={isFreshlyCompiled(phase, step, 2)}
            >
              <Rough />
              <span className="ma-layer ma-hand">{t.hand.street}</span>
              <span className="ma-layer ma-wire">
                <span className="ma-wire-dot" />
                <span className="flex flex-col gap-1">
                  <Bar w="40px" />
                  <Bar w="72px" />
                </span>
              </span>
              <span className="ma-layer ma-ui gap-2">
                <StepMark n={2} done={done(2)} />
                <span className="flex min-w-0 flex-col">
                  <span className="ma-step-label">{t.streetLabel}</span>
                  <span className="ma-step-value truncate">
                    {stop.street} {t.and} {stop.corner}
                  </span>
                </span>
              </span>
            </div>
          </div>

          {/* Right: the arrivals sheet */}
          <div className="ma-list">
            <div
              className="ma-block ma-sheet"
              data-fi={fi[3]}
              data-compiled={isFreshlyCompiled(phase, step, 3)}
            >
              <Rough />
              <span className="ma-layer ma-hand">{t.hand.sheet}</span>
              <span className="ma-layer ma-wire">
                <span className="ma-wire-dot" />
                <Bar w="60%" />
              </span>
              <span className="ma-layer ma-ui gap-2">
                <span className="ma-line-badge tabular-nums">{stop.line}</span>
                <span className="flex min-w-0 flex-col">
                  <span className="ma-step-value truncate">{stop.street}</span>
                  <span className="ma-step-label normal-case">
                    {t.and} {stop.corner}
                  </span>
                </span>
              </span>
            </div>

            {[0, 1].map((i) => (
              <div
                key={i}
                className="ma-block ma-row"
                data-fi={fi[4 + i]}
                data-first={i === 0}
                data-compiled={isFreshlyCompiled(phase, step, 4 + i)}
              >
                <Rough />
                <span className="ma-layer ma-hand">
                  <span className="ma-hand-q">{i === 0 ? t.hand.row1 : t.hand.row2}</span>
                </span>
                <span className="ma-layer ma-wire">
                  <span className="flex flex-col gap-1">
                    <Bar w="48px" />
                    <Bar w="32px" />
                  </span>
                </span>
                <span className="ma-layer ma-ui justify-between">
                  <span className="flex min-w-0 flex-col">
                    <span className="ma-step-label">{stop.destination}</span>
                    <span className="ma-eta tabular-nums">{stop.times[i]}</span>
                  </span>
                  {live && i === 0 ? (
                    <span className="ma-fresh-tag">GPS</span>
                  ) : null}
                </span>

                {i === 0 ? (
                  <span aria-hidden="true" className="ma-select" data-on={selected}>
                    <span className="ma-select-label">ArriboCard · 8px</span>
                    <i />
                    <i />
                    <i />
                    <i />
                    <span className="ma-figma-cursor">
                      <MousePointer2 size={14} strokeWidth={1.75} />
                    </span>
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}

/** What each phase produces, revealed step by step (persuasive, concrete, builder voice). */
export const PHASE_LOG: Record<Locale, string[][]> = {
  es: [
    [
      'Hablo con quienes esperan en la parada, no con un documento.',
      'Detecto dónde se rompe la app oficial: pasos de más y arribos vencidos.',
      'Defino las dos preguntas clave: cuánto falta y si el dato es real.',
    ],
    [
      'Arquitectura directa en dos pasos: línea, calle y arribos en pantalla.',
      'Sistema de componentes y tokens en Figma listo para pasar a código.',
      'Prototipo navegable validado antes de comprometer la arquitectura.',
    ],
    [
      'Agente genera StepField.tsx y ArriboCard.tsx a partir del diseño.',
      'Reviso cada diff: accesibilidad, estados límite y cero código de más.',
      'Typecheck, lint, Core Web Vitals y build en verde antes de publicar.',
    ],
    [
      '22.893 usuarios activos en 90 días y 133.694 sesiones sin pauta paga.',
      'LCP 1,94 s y CLS 0,001 medidos en uso real en la calle.',
      'Iteración semanal guiada por uso real, no por suposiciones.',
    ],
  ],
  en: [
    [
      'I talk to people waiting at the stop, not a requirements doc.',
      'I spot where the official app breaks: too many steps and stale arrivals.',
      'I lock in the two questions that matter: how long, and is the data real.',
    ],
    [
      'Direct two-step flow: line, street and corner, then live arrivals.',
      'Figma component system and tokens built to translate cleanly into code.',
      'Clickable prototype validated before locking in architecture.',
    ],
    [
      'Agent drafts StepField.tsx and ArriboCard.tsx straight from the design.',
      'I review every diff: accessibility, edge states and zero bloated code.',
      'Typecheck, lint, Core Web Vitals and production build all green.',
    ],
    [
      '22,893 active users in 90 days and 133,694 sessions with zero paid ads.',
      'LCP 1.94 s and CLS 0.001 measured on real phones in the street.',
      'Weekly iteration driven by live usage, not guesswork.',
    ],
  ],
};

/** Highlights real filenames (Phase 2) or real metrics (Phase 3) inline. */
function renderLogLine(line: string, phase: number) {
  if (phase === 2) {
    const parts = line.split(/(\b\w+\.tsx?\b)/g);
    return (
      <span>
        {parts.map((part, idx) =>
          /^\w+\.tsx?$/.test(part) ? (
            <code key={idx} className="phase-log-code">
              {part}
            </code>
          ) : (
            <span key={idx}>{part}</span>
          ),
        )}
      </span>
    );
  }
  if (phase === 3) {
    const parts = line.split(/(22[.,]893|133[.,]694|LCP 1[.,]94 s|CLS 0[.,]001)/g);
    return (
      <span>
        {parts.map((part, idx) =>
          /^(22[.,]893|133[.,]694|LCP 1[.,]94 s|CLS 0[.,]001)$/.test(part) ? (
            <strong key={idx} className="phase-log-num tabular-nums">
              {part}
            </strong>
          ) : (
            <span key={idx}>{part}</span>
          ),
        )}
      </span>
    );
  }
  return <span>{line}</span>;
}

export function PhaseLog({ phase, step, locale }: { phase: number; step: number; locale: Locale }) {
  const lines = PHASE_LOG[locale][phase];
  return (
    <ol className="phase-log">
      {lines.map((line, i) => {
        const done = step >= i + 2;
        return (
          <li key={line} data-state={done ? 'done' : 'pending'}>
            <span aria-hidden="true" className="phase-log-marker">
              {done ? <Check size={14} strokeWidth={2} /> : <span className="phase-log-dot" />}
            </span>
            {renderLogLine(line, phase)}
          </li>
        );
      })}
    </ol>
  );
}
