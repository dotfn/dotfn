'use client';

import { Check, Search } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';

/**
 * BondiMDP built in miniature, in step with the Proceso playhead. The same five blocks
 * (header, map, search, two arrivals) gain fidelity phase by phase: pencil sketch →
 * wireframe → neutral UI → real components → live. `step` (1–4) reveals each phase's
 * progress inside it; styles and transitions live in `.mini-app` (globals.css).
 */

export type MiniFidelity = 'off' | 'sketch' | 'wire' | 'ui' | 'real';

/** Block order: header, map, search, arrival 221, arrival 561. */
const BLOCKS = 5;

/** Which blocks are drawn (sketch, wireframe) or built (real) at each step. */
const SKETCH_REVEAL = [1, 2, 4, 5];
const WIRE_REVEAL = [2, 5, 5, 5];
const UI_REVEAL = [0, 0, 4, 5];
const BUILT: number[][] = [[0], [0, 2, 3], [0, 1, 2, 3], [0, 1, 2, 3, 4]];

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

const COPY = {
  es: {
    label: [
      'BondiMDP en la fase Problema: boceto a mano de la pantalla de arribos',
      'BondiMDP en la fase Diseño: el wireframe pasa a interfaz en Figma',
      'BondiMDP en la fase Build + IA: los componentes reales se arman uno por uno',
      'BondiMDP en producción: la app viva con un colectivo en el mapa',
    ],
    tool: ['boceto', 'figma', 'localhost:3000', 'bondimdp.com.ar'],
    status: (phase: number, step: number) =>
      [
        'papel',
        step < 3 ? 'wireframe' : 'ui',
        step < 4 ? `agentes · ${step}/4` : 'build',
        'producción',
      ][phase],
    hand: {
      header: 'bondi mdp',
      map: '¿el dato es real?',
      search: 'buscar línea',
      row1: '¿cuánto falta?',
    },
    search: 'Buscar línea…',
    live: 'Vivo',
    rows: [
      { line: '221', route: 'Centro · Terminal', eta: '3 min' },
      { line: '561', route: 'Güemes · Puerto', eta: '9 min' },
    ],
  },
  en: {
    label: [
      'BondiMDP in the Problem phase: a hand sketch of the arrivals screen',
      'BondiMDP in the Design phase: the wireframe becomes a Figma UI',
      'BondiMDP in the Build + AI phase: real components come together one by one',
      'BondiMDP in production: the live app with a bus on the map',
    ],
    tool: ['sketch', 'figma', 'localhost:3000', 'bondimdp.com.ar'],
    status: (phase: number, step: number) =>
      ['paper', step < 3 ? 'wireframe' : 'ui', step < 4 ? `agents · ${step}/4` : 'build', 'production'][phase],
    hand: {
      header: 'bondi mdp',
      map: 'is the data real?',
      search: 'search line',
      row1: 'how long?',
    },
    search: 'Search line…',
    live: 'Live',
    rows: [
      { line: '221', route: 'Centro · Terminal', eta: '3 min' },
      { line: '561', route: 'Güemes · Puerto', eta: '9 min' },
    ],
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

const ROUTE = 'M8 98 H58 V44 H128 V74 H192';

function MapArt({ live, reduced }: { live: boolean; reduced: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" className="ma-map">
      <g className="ma-streets">
        {[20, 52, 84, 116].map((y) => (
          <line key={`h${y}`} x1="0" x2="200" y1={y} y2={y} />
        ))}
        {[30, 76, 112, 156].map((x) => (
          <line key={`v${x}`} y1="0" y2="120" x1={x} x2={x} />
        ))}
      </g>
      <path d={ROUTE} className="ma-route" />
      <g className="ma-bus" transform={live && !reduced ? undefined : 'translate(128 58)'}>
        {live && !reduced ? (
          <animateMotion dur="7s" repeatCount="indefinite" path={ROUTE} rotate="0" />
        ) : null}
        <circle r="7" className="ma-bus-halo" />
        <circle r="3.5" className="ma-bus-dot" />
      </g>
    </svg>
  );
}

export interface ProcessMiniAppProps {
  phase: number;
  step: number;
  locale: Locale;
  reduced: boolean;
}

export function ProcessMiniApp({ phase, step, locale, reduced }: ProcessMiniAppProps) {
  const t = COPY[locale];
  const fi = Array.from({ length: BLOCKS }, (_, b) => blockFidelity(phase, step, b));
  const live = phase === 3;
  const selected = phase === 1 && step >= 3;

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
        {/* Header */}
        <div className="ma-block ma-header" data-fi={fi[0]}>
          <Rough />
          <span className="ma-layer ma-hand">{t.hand.header}</span>
          <span className="ma-layer ma-wire">
            <Bar w="40%" />
            <Bar w="16%" />
          </span>
          <span className="ma-layer ma-ui justify-between">
            <span className="ma-logo">
              BONDI<span>MDP</span>
            </span>
            <span className="ma-chip">
              <span className="ma-chip-dot" />
              {t.live}
            </span>
          </span>
        </div>

        <div className="ma-grid">
          {/* Map */}
          <div className="ma-block ma-map-block" data-fi={fi[1]}>
            <Rough />
            <span className="ma-layer ma-hand ma-map-hand">
              <svg aria-hidden="true" viewBox="0 0 200 120" preserveAspectRatio="none" className="ma-hand-route">
                <path d="M10 100 C26 98 44 101 59 99 C57 82 60 62 58 46 C82 44 108 48 128 45 C127 56 130 64 129 74 C150 72 170 75 190 73" />
                <circle cx="129" cy="60" r="5" />
              </svg>
              <span className="ma-hand-q">{t.hand.map}</span>
            </span>
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="ma-layer ma-wire ma-cross">
              <path d="M0 0 L100 100 M100 0 L0 100" />
            </svg>
            <span className="ma-layer ma-ui">
              <MapArt live={live} reduced={reduced} />
            </span>
          </div>

          <div className="ma-list">
            {/* Search */}
            <div className="ma-block ma-search" data-fi={fi[2]}>
              <Rough />
              <span className="ma-layer ma-hand">{t.hand.search}</span>
              <span className="ma-layer ma-wire">
                <Bar w="60%" />
              </span>
              <span className="ma-layer ma-ui gap-2">
                <Search size={14} strokeWidth={1.75} aria-hidden="true" />
                {t.search}
              </span>
            </div>

            {t.rows.map((row, i) => (
              <div key={row.line} className="ma-block ma-row" data-fi={fi[3 + i]} data-first={i === 0}>
                <Rough />
                <span className="ma-layer ma-hand">
                  {row.line} ·{' '}
                  {i === 0 ? <span className="ma-hand-q">{t.hand.row1}</span> : '…'}
                </span>
                <span className="ma-layer ma-wire justify-between">
                  <span className="flex flex-col gap-1">
                    <Bar w="28px" />
                    <Bar w="72px" />
                  </span>
                  <Bar w="32px" />
                </span>
                <span className="ma-layer ma-ui justify-between gap-2">
                  <span className="flex min-w-0 flex-col">
                    <span className="ma-line tabular-nums">{row.line}</span>
                    <span className="ma-route-name truncate">{row.route}</span>
                  </span>
                  <span className="ma-eta tabular-nums">{row.eta}</span>
                </span>
                {i === 0 ? (
                  <span aria-hidden="true" className="ma-select" data-on={selected}>
                    <span className="ma-select-label">ArrivalRow</span>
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
    ['Wireframe: mapa, buscador y arribos', 'UI en Figma armada con componentes', 'Prototipo navegable para validar el flujo'],
    ['agente escribe ArrivalRow.tsx', 'agente escribe useGpsFreshness.ts', 'Reviso el diff; typecheck, lint y build en verde'],
    ['22.893 usuarios activos en 90 días', '133.694 sesiones', 'LCP 1,94 s · 100% orgánico'],
  ],
  en: [
    [
      'I talk to people waiting at the stop',
      'Official app: too many steps, buses that already passed',
      'Two questions: how long, and can I trust it',
    ],
    ['Wireframe: map, search and arrivals', 'Figma UI built from components', 'Clickable prototype to validate the flow'],
    ['agent writes ArrivalRow.tsx', 'agent writes useGpsFreshness.ts', 'I review the diff; typecheck, lint and build green'],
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
