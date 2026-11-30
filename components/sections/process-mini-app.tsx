'use client';

import { Bus, Check } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';

/**
 * BondiMDP built in miniature, in step with the Proceso playhead, following the app's
 * real flow (bondimdp.com.ar, cuando-llega-mi-bondi): pick the line, the street and corner,
 * then the arrivals sheet. The same six blocks gain fidelity phase by phase: pencil
 * sketch → wireframe → neutral UI → real components → live. `step` (1–4) reveals each
 * phase's progress; styles and transitions live in `.mini-app` (globals.css).
 */

export type MiniFidelity = 'off' | 'sketch' | 'wire' | 'ui' | 'real';

/** Block order: header, line step, street step, arrivals header, arrival 1, arrival 2. */
const BLOCKS = 6;

/** Which blocks are drawn (sketch, wireframe) or built (real) at each step. */
const SKETCH_REVEAL = [1, 3, 5, 6];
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

/** Data shown in the depiction: the real flow (line 541, Av. Juan H. Jara y Beruti, to Camet). */
const STOP = { line: '541', street: 'Av. Juan H. Jara', corner: 'Beruti', destination: 'A CAMET' };

const COPY = {
  es: {
    label: [
      'BondiMDP en la fase Problema: boceto a mano de la consulta de arribos',
      'BondiMDP en la fase Diseño: el wireframe pasa a interfaz en Figma',
      'BondiMDP en la fase Build + IA: los componentes reales se arman uno por uno',
      'BondiMDP en producción: la app viva consultando los arribos de la línea 541',
    ],
    tool: ['boceto', 'figma', 'localhost:3000', 'bondimdp.com.ar'],
    status: (phase: number, step: number) =>
      ['papel', step < 3 ? 'wireframe' : 'ui', step < 4 ? `agentes · ${step}/4` : 'build', 'producción'][phase],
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
    times: ['4 min', '19 min'],
  },
  en: {
    label: [
      'BondiMDP in the Problem phase: a hand sketch of the arrivals lookup',
      'BondiMDP in the Design phase: the wireframe becomes a Figma UI',
      'BondiMDP in the Build + AI phase: real components come together one by one',
      'BondiMDP in production: the live app checking arrivals for line 541',
    ],
    tool: ['sketch', 'figma', 'localhost:3000', 'bondimdp.com.ar'],
    status: (phase: number, step: number) =>
      ['paper', step < 3 ? 'wireframe' : 'ui', step < 4 ? `agents · ${step}/4` : 'build', 'production'][phase],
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
    times: ['4 min', '19 min'],
  },
} satisfies Record<Locale, unknown>;

/** Pencil outline: two slightly off passes, wiped in left to right. */
function Rough() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="ma-rough">
      <path d="M2 4 L97 2 L98 96 L3 98 Z" />
      <path d="M1 3 L99 4.5 M97.5 1 L96 98" />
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
      {done ? <Check size={14} strokeWidth={2.5} aria-hidden="true" /> : n}
    </span>
  );
}

export interface ProcessMiniAppProps {
  phase: number;
  step: number;
  locale: Locale;
  reduced: boolean;
}

export function ProcessMiniApp({ phase, step, locale }: ProcessMiniAppProps) {
  const t = COPY[locale];
  const fi = Array.from({ length: BLOCKS }, (_, b) => blockFidelity(phase, step, b));
  const live = phase === 3;
  const selected = phase === 1 && step >= 3;
  const done = (b: number) => fi[b] === 'real';

  return (
    <figure
      id="process-mini-app"
      role="img"
      aria-label={t.label[phase]}
      data-phase={phase}
      data-step={step}
      data-live={live}
      className="mini-app"
    >
      <div className="ma-bar">
        <span>{t.tool[phase]}</span>
        <span className="ma-status">
          {phase === 2 && step === 4 ? <Check size={14} strokeWidth={1.75} aria-hidden="true" /> : null}
          {t.status(phase, step)}
        </span>
      </div>

      <div className="ma-body">
        {/* Header: bus mark, wordmark, live pill */}
        <div className="ma-block ma-header" data-fi={fi[0]}>
          <Rough />
          <span className="ma-layer ma-hand">{t.hand.header}</span>
          <span className="ma-layer ma-wire justify-between">
            <Bar w="40%" />
            <Bar w="16%" />
          </span>
          <span className="ma-layer ma-ui justify-between">
            <span className="flex items-center gap-2">
              <span className="ma-busmark">
                <Bus size={12} strokeWidth={2} aria-hidden="true" />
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
            <div className="ma-block ma-step" data-fi={fi[1]}>
              <Rough />
              <span className="ma-layer ma-hand">{t.hand.line}</span>
              <span className="ma-layer ma-wire">
                <span className="ma-wire-dot" />
                <span className="flex flex-col gap-1">
                  <Bar w="28px" />
                  <Bar w="40px" />
                </span>
              </span>
              <span className="ma-layer ma-ui gap-2">
                <StepMark n={1} done={done(1)} />
                <span className="flex min-w-0 flex-col">
                  <span className="ma-step-label">{t.lineLabel}</span>
                  <span className="ma-step-value tabular-nums">{STOP.line}</span>
                </span>
              </span>
            </div>
            <div className="ma-block ma-step" data-fi={fi[2]}>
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
                    {STOP.street} {t.and} {STOP.corner}
                  </span>
                </span>
              </span>
            </div>
          </div>

          {/* Right: the arrivals sheet */}
          <div className="ma-list">
            <div className="ma-block ma-sheet" data-fi={fi[3]}>
              <Rough />
              <span className="ma-layer ma-hand">{t.hand.sheet}</span>
              <span className="ma-layer ma-wire">
                <span className="ma-wire-dot" />
                <Bar w="60%" />
              </span>
              <span className="ma-layer ma-ui gap-2">
                <span className="ma-line-badge tabular-nums">{STOP.line}</span>
                <span className="flex min-w-0 flex-col">
                  <span className="ma-step-value truncate">{STOP.street}</span>
                  <span className="ma-step-label normal-case">
                    {t.and} {STOP.corner}
                  </span>
                </span>
              </span>
            </div>
            {[0, 1].map((i) => (
              <div key={i} className="ma-block ma-row" data-fi={fi[4 + i]} data-first={i === 0}>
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
                <span className="ma-layer ma-ui">
                  <span className="flex min-w-0 flex-col">
                    <span className="ma-step-label">{STOP.destination}</span>
                    <span className="ma-eta tabular-nums">{t.times[i]}</span>
                  </span>
                </span>
                {i === 0 ? (
                  <span aria-hidden="true" className="ma-select" data-on={selected}>
                    <span className="ma-select-label">ArriboCard</span>
                    <i />
                    <i />
                    <i />
                    <i />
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

/** What each phase produces, revealed line by line with the step. */
export const PHASE_LOG: Record<Locale, string[][]> = {
  es: [
    [
      'Escucho a quienes esperan en la parada',
      'App oficial: muchos pasos y arribos que ya pasaron',
      'Dos preguntas: cuánto falta y si el dato es confiable',
    ],
    ['Wireframe: línea, calle y esquina, arribos', 'UI en Figma armada con componentes', 'Prototipo navegable para validar el flujo'],
    ['agente escribe StepField.tsx', 'agente escribe ArriboCard.tsx', 'Reviso el diff; typecheck, lint y build en verde'],
    ['22.893 usuarios activos en 90 días', '133.694 sesiones', 'LCP 1,94 s · 100% orgánico'],
  ],
  en: [
    [
      'I talk to people waiting at the stop',
      'Official app: too many steps, buses that already passed',
      'Two questions: how long, and can I trust it',
    ],
    ['Wireframe: line, street and corner, arrivals', 'Figma UI built from components', 'Clickable prototype to validate the flow'],
    ['agent writes StepField.tsx', 'agent writes ArriboCard.tsx', 'I review the diff; typecheck, lint and build green'],
    ['22,893 active users in 90 days', '133,694 sessions', 'LCP 1.94 s · 100% organic'],
  ],
};

/** Splits a log line into an emphasized lead (number or file) and the rest. */
function splitLead(line: string, phase: number): [string, string] {
  if (phase === 3) {
    const m = line.match(/^([\d.,]+|LCP [\d.,]+ s)(.*)$/);
    if (m) return [m[1], m[2]];
  }
  if (phase === 2) {
    const m = line.match(/^(.*?)(\S+\.tsx?)$/);
    if (m) return [m[1], m[2]];
  }
  return ['', line];
}

export function PhaseLog({ phase, step, locale }: { phase: number; step: number; locale: Locale }) {
  const lines = PHASE_LOG[locale][phase];
  return (
    <ol className="phase-log">
      {lines.map((line, i) => {
        const shown = step >= i + 2;
        const [lead, rest] = splitLead(line, phase);
        return (
          <li key={line} data-on={shown} aria-hidden={!shown}>
            <Check size={14} strokeWidth={1.75} aria-hidden="true" className="phase-log-check" />
            {phase === 2 && lead !== '' ? (
              <span>
                {lead}
                <code className="phase-log-code">{rest}</code>
              </span>
            ) : phase === 3 && lead ? (
              <span>
                <strong className="phase-log-num tabular-nums">{lead}</strong>
                {rest}
              </span>
            ) : (
              <span>{rest}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
