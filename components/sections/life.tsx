'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import lifeData from '@/data/life.json';
import { GitHubActivity } from '@/components/sections/github-activity';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { SectionHeader } from '@/components/ui/section-header';
import { GSAP_ENTER } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type LifeKind = 'hackathon' | 'map' | 'music' | 'github' | 'community' | 'art' | 'teaching';

interface LifeItem {
  id: string;
  kind: LifeKind;
  size: 'large' | 'small';
  title: string;
  kicker: string;
  description: string;
  date: string;
  href?: string;
  confirmed: boolean;
  visible: boolean;
  todo?: string;
}

const VISIBLE_ITEMS = (lifeData.items as LifeItem[]).filter((item) => item.visible);

const WAVEFORM_BARS = [
  18, 30, 46, 28, 62, 74, 42, 36, 68, 86, 54, 40, 78, 92, 60, 48, 84, 70, 44, 58, 34, 50, 26, 20,
];

const SENSOR_PADS = [
  { row: 0, col: 0, active: false },
  { row: 0, col: 1, active: true },
  { row: 0, col: 2, active: false },
  { row: 1, col: 0, active: true },
  { row: 1, col: 1, active: false },
  { row: 1, col: 2, active: false },
  { row: 2, col: 0, active: false },
  { row: 2, col: 1, active: false },
  { row: 2, col: 2, active: true },
];

/** Minimal inline SVG coastline map of Mar del Plata (0 KB network, OKLCH tokens). */
function MarDelPlataCoastMap() {
  return (
    <div className="surface-grid-subtle relative overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-4">
      <svg
        viewBox="0 0 320 168"
        role="img"
        aria-label="Mapa minimalista de la costa de Mar del Plata con referencias de Cursor MdP, BondiMDP y UTN"
        className="mx-auto block h-auto max-h-[124px] w-full sm:max-h-none"
      >
        <path
          d="M214 0 L320 0 L320 168 L194 168 C206 146, 214 128, 224 108 C234 90, 244 78, 236 58 C228 42, 218 22, 214 0 Z"
          fill="var(--surface-subtle)"
        />

        <path
          d="M238 0 C244 24, 256 46, 260 66 C264 88, 246 112, 232 140 L218 168"
          fill="none"
          stroke="var(--hairline)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <path
          d="M266 0 C272 26, 282 50, 284 72 C286 94, 268 122, 254 150 L244 168"
          fill="none"
          stroke="var(--hairline)"
          strokeWidth="1"
          strokeDasharray="2 5"
        />

        <line x1="20" y1="40" x2="218" y2="40" stroke="var(--hairline)" strokeWidth="1" />
        <line x1="20" y1="84" x2="232" y2="84" stroke="var(--hairline)" strokeWidth="1" />
        <line x1="20" y1="128" x2="210" y2="128" stroke="var(--hairline)" strokeWidth="1" />
        <line x1="88" y1="12" x2="88" y2="156" stroke="var(--hairline)" strokeWidth="1" />
        <line x1="152" y1="12" x2="152" y2="156" stroke="var(--hairline)" strokeWidth="1" />

        <path
          d="M214 0 C218 22, 228 42, 236 58 C244 78, 234 90, 224 108 C214 128, 206 146, 194 168"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <path
          d="M174 34 L206 80 L182 130"
          fill="none"
          stroke="var(--accent-border)"
          strokeWidth="1.25"
          strokeDasharray="3 3"
        />

        <g transform="translate(174, 34)">
          <circle r="8" fill="var(--accent-soft)" />
          <circle r="3.5" fill="var(--accent-fill)" />
          <rect
            x="-96"
            y="-12"
            width="84"
            height="24"
            rx="6"
            fill="var(--surface-raised)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text
            x="-54"
            y="4"
            textAnchor="middle"
            fontSize="12"
            fontFamily="var(--font-sans), system-ui, sans-serif"
            fontWeight="600"
            fill="var(--ink-primary)"
          >
            Cursor MdP
          </text>
        </g>

        <g transform="translate(206, 80)">
          <circle r="9" fill="var(--accent-soft)" />
          <circle r="4" fill="var(--accent-fill)" />
          <rect
            x="-92"
            y="-12"
            width="78"
            height="24"
            rx="6"
            fill="var(--surface-raised)"
            stroke="var(--accent-border)"
            strokeWidth="1"
          />
          <text
            x="-53"
            y="4"
            textAnchor="middle"
            fontSize="12"
            fontFamily="var(--font-sans), system-ui, sans-serif"
            fontWeight="600"
            fill="var(--ink-primary)"
          >
            BondiMDP
          </text>
        </g>

        <g transform="translate(182, 130)">
          <circle r="8" fill="var(--accent-soft)" />
          <circle r="3.5" fill="var(--accent-fill)" />
          <rect
            x="-54"
            y="-12"
            width="42"
            height="24"
            rx="6"
            fill="var(--surface-raised)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text
            x="-33"
            y="4"
            textAnchor="middle"
            fontSize="12"
            fontFamily="var(--font-sans), system-ui, sans-serif"
            fontWeight="600"
            fill="var(--ink-primary)"
          >
            UTN
          </text>
        </g>

        <text
          x="286"
          y="154"
          textAnchor="middle"
          fontSize="12"
          fontFamily="var(--font-sans), system-ui, sans-serif"
          fontWeight="500"
          fill="var(--ink-muted)"
        >
          ATL
        </text>
      </svg>
    </div>
  );
}

/** Architectural editorial vinyl + waveform catalog graphic (replaces duplicate Macroblank screenshot). */
function VinylWaveformGraphic() {
  return (
    <div className="surface-grid-subtle relative overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-4">
      <svg
        viewBox="0 0 360 144"
        role="img"
        aria-label="Diagrama editorial de vinilo y forma de onda para el archivo de 79 releases de Macroblank"
        className="mx-auto block h-auto max-h-[112px] w-full sm:max-h-none"
      >
        {/* Left drafting platter / vinyl geometry */}
        <g transform="translate(72, 72)">
          <circle
            r="56"
            fill="var(--surface-raised)"
            stroke="var(--border-strong)"
            strokeWidth="1.25"
          />
          <circle r="46" fill="none" stroke="var(--hairline)" strokeWidth="1" />
          <circle r="38" fill="none" stroke="var(--hairline)" strokeWidth="1" />
          <circle
            r="30"
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <circle
            r="20"
            fill="var(--accent-soft)"
            stroke="var(--accent-border)"
            strokeWidth="1.25"
          />
          <circle r="4.5" fill="var(--accent-fill)" />
          {/* Precision radial tick marks */}
          <line x1="-62" y1="0" x2="-56" y2="0" stroke="var(--border-strong)" strokeWidth="1" />
          <line x1="56" y1="0" x2="62" y2="0" stroke="var(--border-strong)" strokeWidth="1" />
          <line x1="0" y1="-62" x2="0" y2="-56" stroke="var(--border-strong)" strokeWidth="1" />
          <line x1="0" y1="56" x2="0" y2="62" stroke="var(--border-strong)" strokeWidth="1" />
        </g>

        {/* Stylized tonearm vector */}
        <g>
          <circle
            cx="132"
            cy="24"
            r="5"
            fill="var(--surface-raised)"
            stroke="var(--border-strong)"
            strokeWidth="1.25"
          />
          <path
            d="M132 24 L126 78 L112 96"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="112" cy="96" r="2.5" fill="var(--accent-fill)" />
        </g>

        {/* Divider hairline */}
        <line x1="152" y1="16" x2="152" y2="128" stroke="var(--hairline)" strokeWidth="1" />

        {/* Right stereo tape-catalog waveform */}
        <g transform="translate(166, 0)">
          <line x1="0" y1="76" x2="180" y2="76" stroke="var(--hairline)" strokeWidth="1" />
          {WAVEFORM_BARS.map((height, index) => {
            const x = index * 7.5;
            const barH = Math.round((height / 100) * 76);
            const y = Math.round(76 - barH / 2);
            const isActive = index >= 6 && index <= 14;
            return (
              <rect
                key={`bar-${index}`}
                x={x}
                y={y}
                width="4"
                height={barH}
                rx="2"
                fill={isActive ? 'var(--accent-fill)' : 'var(--border-strong)'}
                opacity={isActive ? 1 : 0.65}
              />
            );
          })}

          {/* Active playhead cursor */}
          <line
            x1="107"
            y1="22"
            x2="107"
            y2="126"
            stroke="var(--accent-ink)"
            strokeWidth="1.25"
            strokeDasharray="2 2"
          />
          <circle cx="107" cy="22" r="3" fill="var(--accent-fill)" />
        </g>
      </svg>
    </div>
  );
}

/** 3x3 tactile pressure sensor-mat architectural schematic referencing the UNLP physical game. */
function SensorMatDiagram() {
  return (
    <div className="surface-grid-subtle relative overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-4">
      <svg
        viewBox="0 0 320 132"
        role="img"
        aria-label="Esquema de matriz 3 por 3 de alfombra de sensores táctiles del proyecto multimedial en la UNLP"
        className="mx-auto block h-auto max-h-[108px] w-full sm:max-h-none"
      >
        {/* Outer mat housing */}
        <rect
          x="16"
          y="12"
          width="112"
          height="108"
          rx="10"
          fill="var(--surface-raised)"
          stroke="var(--border-strong)"
          strokeWidth="1.25"
        />

        {/* 3x3 tactile sensor pad grid */}
        {SENSOR_PADS.map((pad) => {
          const x = 26 + pad.col * 32;
          const y = 22 + pad.row * 30;
          return (
            <g key={`pad-${pad.row}-${pad.col}`}>
              <rect
                x={x}
                y={y}
                width="26"
                height="24"
                rx="4"
                fill={pad.active ? 'var(--accent-soft)' : 'var(--surface-subtle)'}
                stroke={pad.active ? 'var(--accent-border)' : 'var(--border-subtle)'}
                strokeWidth="1.25"
              />
              <circle
                cx={x + 13}
                cy={y + 12}
                r={pad.active ? 3.5 : 2}
                fill={pad.active ? 'var(--accent-fill)' : 'var(--border-strong)'}
              />
            </g>
          );
        })}

        {/* Signal routing traces from active pads to edge controller bus */}
        <path
          d="M128 34 L196 34 L212 48 L244 48"
          fill="none"
          stroke="var(--accent-border)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <path
          d="M128 66 L244 66"
          fill="none"
          stroke="var(--accent-border)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <path
          d="M128 96 L196 96 L212 84 L244 84"
          fill="none"
          stroke="var(--accent-border)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />

        {/* Edge signal node module */}
        <rect
          x="244"
          y="32"
          width="56"
          height="68"
          rx="8"
          fill="var(--surface-raised)"
          stroke="var(--border-strong)"
          strokeWidth="1.25"
        />
        <circle cx="256" cy="48" r="3" fill="var(--accent-fill)" />
        <circle cx="256" cy="66" r="3" fill="var(--accent-fill)" />
        <circle cx="256" cy="84" r="3" fill="var(--accent-fill)" />
        <line x1="266" y1="48" x2="288" y2="48" stroke="var(--border-subtle)" strokeWidth="2" />
        <line x1="266" y1="66" x2="284" y2="66" stroke="var(--accent-fill)" strokeWidth="2" />
        <line x1="266" y1="84" x2="288" y2="84" stroke="var(--border-subtle)" strokeWidth="2" />
      </svg>
    </div>
  );
}

function HackathonTile({ item }: { item: LifeItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-2 lg:col-span-7">
      {/* TODO(nicolas): sumar foto real del equipo en la Hackathon Cursor MdP */}
      <div className="surface-grid-subtle flex flex-col justify-between gap-3 overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-4 sm:gap-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <Chip variant="warm" shape="pill">
            Hackathon
          </Chip>
          <span className="tabular-nums font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
            {item.date}
          </span>
        </div>

        <div className="flex flex-wrap items-end gap-4">
          <span className="font-[family-name:var(--font-display)] text-2xl font-extrabold leading-none tracking-[-0.03em] text-[var(--warm-ink)]">
            Equipo de 4
          </span>
          <div className="border-l border-[var(--hairline)] pl-4">
            <p className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--ink-primary)]">
              Cursor MdP · Agroindustria
            </p>
            <p className="mt-1 font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
              Problema real → Prototipo → Demo funcional
            </p>
          </div>
        </div>

        <div className="space-y-2" aria-hidden="true">
          <div className="grid grid-cols-4 gap-2 font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
            <span>Problema</span>
            <span>Prototipo</span>
            <span>Build</span>
            <span className="text-right font-medium text-[var(--warm-ink)]">Demo</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            <span className="h-2 rounded-full bg-[var(--warm-border)]" />
            <span className="h-2 rounded-full bg-[var(--warm-border)]" />
            <span className="h-2 rounded-full bg-[var(--warm-ink)]" />
            <span className="h-2 rounded-full bg-[var(--warm-ink)]" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 px-3 pb-3 pt-3 sm:gap-4 sm:px-4 sm:pb-4 sm:pt-5">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]">
            {item.title}
          </h3>
          <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[var(--hairline)] pt-3 sm:pt-4">
          <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
            {item.kicker}
          </span>
          {item.href ? (
            <Button
              href={item.href}
              variant="link"
              size="sm"
              className="font-[family-name:var(--font-sans)]"
            >
              <span>Ver caso</span>
              <ArrowRight
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function CoastMapTile({ item }: { item: LifeItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-2 lg:col-span-5">
      {/* TODO(nicolas): confirmar ciudad pública */}
      <MarDelPlataCoastMap />

      <div className="flex flex-1 flex-col justify-between gap-3 px-3 pb-3 pt-3 sm:gap-4 sm:px-4 sm:pb-4 sm:pt-5">
        <div>
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)] tabular-nums">
            <MapPin
              size={14}
              strokeWidth={1.75}
              aria-hidden="true"
              className="text-[var(--accent-ink)]"
            />
            <span>{item.date}</span>
          </div>
          <h3 className="mt-2 font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]">
            {item.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {item.description}
          </p>
        </div>
      </div>
    </article>
  );
}

function MusicArchiveTile({ item }: { item: LifeItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-2 lg:col-span-5">
      {/* TODO(nicolas): confirmar hobbies o música más allá de Macroblank */}
      <VinylWaveformGraphic />

      <div className="flex flex-1 flex-col justify-between gap-3 px-3 pb-3 pt-3 sm:gap-4 sm:px-4 sm:pb-4 sm:pt-5">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]">
            {item.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[var(--hairline)] pt-3 sm:pt-4">
          <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
            {item.kicker}
          </span>
          {item.href ? (
            <Button
              href={item.href}
              variant="link"
              size="sm"
              className="font-[family-name:var(--font-sans)]"
            >
              <span>Ver archivo</span>
              <ArrowRight
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function MultimedialTile({ item }: { item: LifeItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-2 lg:col-span-7">
      {/* TODO(nicolas): sumar foto o frame del videojuego con alfombra de sensores (UNLP) */}
      <SensorMatDiagram />

      <div className="flex flex-1 flex-col justify-between gap-3 px-3 pb-3 pt-3 sm:gap-4 sm:px-4 sm:pb-4 sm:pt-5">
        <div>
          <span className="font-[family-name:var(--font-sans)] text-[13px] font-medium text-[var(--ink-muted)]">
            {item.kicker} · {item.date}
          </span>
          <h3 className="mt-2 font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]">
            {item.title}
          </h3>
          <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            {item.description}
          </p>
        </div>
      </div>
    </article>
  );
}

function CommunityTile({ item }: { item: LifeItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-2 lg:col-span-5">
      <div className="surface-grid-subtle flex flex-col justify-between gap-3 overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-4">
        <div className="flex items-center justify-between gap-3">
          <Chip variant="accent" shape="pill">
            {item.kicker}
          </Chip>
          <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
            {item.date}
          </span>
        </div>

        <ul className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
          <li className="flex items-baseline justify-between gap-3 py-2">
            <span className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--ink-primary)]">
              Cursor Hackathon MdP
            </span>
            <span className="shrink-0 font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
              1.ª ed. · MardelDev
            </span>
          </li>
          <li className="flex items-baseline justify-between gap-3 py-2">
            <span className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--ink-primary)]">
              Premios ATiCMA
            </span>
            <span className="shrink-0 font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
              BondiMDP en escenario
            </span>
          </li>
        </ul>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 px-3 pb-3 pt-3 sm:gap-4 sm:px-4 sm:pb-4 sm:pt-5">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]">
            {item.title} · participante
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[var(--hairline)] pt-3 sm:pt-4">
          <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
            Comunidad local
          </span>
          {item.href ? (
            <Button
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              variant="link"
              size="sm"
              className="font-[family-name:var(--font-sans)]"
            >
              <span>mardelplata.dev.ar</span>
              <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function Life() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-life-heading]', {
          ...GSAP_ENTER,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-life-heading]',
            start: 'top 86%',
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
      id="vida"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 pt-[var(--section-y)] pb-0 sm:px-6 lg:px-12"
    >
      <SectionHeader
        index={lifeData.section.index}
        title={lifeData.section.title}
        description={lifeData.section.description}
        dataAttr={{ 'data-life-heading': '' }}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {VISIBLE_ITEMS.map((item) => {
          switch (item.kind) {
            case 'hackathon':
              return <HackathonTile key={item.id} item={item} />;
            case 'map':
              return <CoastMapTile key={item.id} item={item} />;
            case 'music':
              return <MusicArchiveTile key={item.id} item={item} />;
            case 'github':
              return (
                <div key={item.id} className="h-full lg:col-span-7">
                  <GitHubActivity variant="tile" />
                </div>
              );
            case 'community':
              return <CommunityTile key={item.id} item={item} />;
            case 'art':
            default:
              return <MultimedialTile key={item.id} item={item} />;
          }
        })}
      </div>
    </section>
  );
}
