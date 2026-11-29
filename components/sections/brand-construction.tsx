'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { WORDMARK } from '@/lib/brand-geometry';
import { cn } from '@/lib/cn';
import { useLocale } from '@/components/i18n/locale-provider';

/**
 * Footer "Construcción" band: the ● fn wordmark drawn as a technical drawing on
 * a drafting grid (80px major / 16px minor), plus a specimen and a spec sheet.
 * Panels sit on the grid (top + left hairline, opaque fill), never boxed inside
 * another box. Strokes draw in when the band enters the viewport; with
 * prefers-reduced-motion everything renders static and complete.
 */

type DrawState = 'static' | 'armed' | 'drawn';

const { dot, textX, ink, xHeight, ascender, fnPath, vertices } = WORDMARK;

// Drawing viewBox: room on the left for the height dimension and below for the width one.
const VB = { x: -280, y: -860, w: 2020, h: 1080 };
const pctX = (x: number) => `${((x - VB.x) / VB.w) * 100}%`;
const pctY = (y: number) => `${((y - VB.y) / VB.h) * 100}%`;

const HEIGHT_DIM_X = -150;
const WIDTH_DIM_Y = 130;
const MARKER = 34;

const BRAND_COPY = {
  es: {
    rows: [
      ['Tipografía', 'Urbanist'],
      ['Peso', 'SemiBold 600'],
      ['Tracking', '0'],
      ['Caja', 'Minúsculas'],
      ['Punto', '⌀ 0,533 em'],
      ['Separación', '0,267 em'],
      ['Eje del punto', '0,350 em'],
      ['Unidad', '1/1000 em'],
    ],
    drawing:
      'Construcción del logotipo dotfn: punto de 533 unidades de diámetro, separación de 267 y fn de 762 de alto por 1672 de ancho total',
    eyebrow: 'Construcción · ● fn',
    title: 'Un punto, dos letras.',
    rationale: 'El radio del punto mide lo mismo que el aire hasta la f.',
    specimen: 'Espécimen',
    sheet: 'Ficha',
  },
  en: {
    rows: [
      ['Typeface', 'Urbanist'],
      ['Weight', 'SemiBold 600'],
      ['Tracking', '0'],
      ['Case', 'Lowercase'],
      ['Dot', '⌀ 0.533 em'],
      ['Gap', '0.267 em'],
      ['Dot axis', '0.350 em'],
      ['Unit', '1/1000 em'],
    ],
    drawing:
      'Construction of the dotfn logotype: a dot 533 units across, a 267 gap and an fn 762 tall, 1672 wide in total',
    eyebrow: 'Construction · ● fn',
    title: 'One dot, two letters.',
    rationale: 'The dot’s radius is exactly the air before the f.',
    specimen: 'Specimen',
    sheet: 'Spec sheet',
  },
} satisfies Record<string, { rows: ReadonlyArray<readonly [string, string]> } & Record<string, unknown>>;


function useDrawOnEnter<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<DrawState>('static');

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Only arm when the band starts below the fold, so nothing visible ever disappears.
    if (node.getBoundingClientRect().top < window.innerHeight) return;

    const armId = window.requestAnimationFrame(() => setState('armed'));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState('drawn');
        observer.disconnect();
      },
      { threshold: 0.3 },
    );
    observer.observe(node);
    return () => {
      window.cancelAnimationFrame(armId);
      observer.disconnect();
    };
  }, []);

  return { ref, state };
}

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.08em] text-[var(--accent-ink)]">
      {children}
    </p>
  );
}

/** Panel resting on the drafting grid: opaque fill, top + left grid rule, no radius, no nesting. */
function GridPanel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        'max-w-full border-l border-t border-[var(--grid-major)] bg-[var(--surface-canvas)] px-6 py-5',
        className,
      )}
    >
      {children}
    </div>
  );
}

function DimLabel({
  x,
  y,
  children,
  vertical = false,
  d = 0,
  align = 'center',
}: {
  x: number;
  y: number;
  children: ReactNode;
  vertical?: boolean;
  d?: number;
  align?: 'center' | 'start';
}) {
  return (
    <span
      data-fade
      style={{ left: pctX(x), top: pctY(y), ...delay(d) }}
      className={cn(
        'absolute whitespace-nowrap bg-[var(--surface-canvas)] px-1 font-[family-name:var(--font-mono)] text-xs leading-none tabular-nums text-[var(--accent-ink)]',
        align === 'center' ? '-translate-x-1/2 -translate-y-1/2' : '-translate-y-1/2',
        vertical && '-rotate-90',
      )}
    >
      {children}
    </span>
  );
}

function ConstructionDrawing() {
  const t = BRAND_COPY[useLocale()];
  const tick = 36;
  return (
    <div className="relative w-full" style={{ aspectRatio: `${VB.w} / ${VB.h}` }}>
      <svg
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        fill="none"
        role="img"
        aria-label={t.drawing}
      >
        {/* Guides: baseline, x-height, dot axis, glyph origin */}
        <g stroke="var(--grid-guide)" strokeWidth={1} strokeDasharray="6 6" vectorEffect="non-scaling-stroke">
          <line data-draw style={delay(0)} x1={-60} x2={1740} y1={0} y2={0} vectorEffect="non-scaling-stroke" />
          <line data-draw style={delay(80)} x1={-60} x2={1740} y1={-xHeight} y2={-xHeight} vectorEffect="non-scaling-stroke" />
          <line data-draw style={delay(160)} x1={-60} x2={1740} y1={dot.cy} y2={dot.cy} vectorEffect="non-scaling-stroke" />
          <line data-draw style={delay(240)} x1={textX} x2={textX} y1={-ascender - 40} y2={40} vectorEffect="non-scaling-stroke" />
        </g>

        {/* The mark itself: outlines only */}
        <g stroke="var(--ink-primary)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round">
          <circle
            data-draw
            pathLength={1}
            style={delay(200)}
            cx={dot.cx}
            cy={dot.cy}
            r={dot.r}
            vectorEffect="non-scaling-stroke"
          />
          <path data-draw pathLength={1} style={delay(360)} d={fnPath} vectorEffect="non-scaling-stroke" />
        </g>

        {/* Radius of the dot equals the gap to the glyph origin */}
        <g stroke="var(--accent-ink)" strokeWidth={1.5} vectorEffect="non-scaling-stroke">
          <line data-draw pathLength={1} style={delay(900)} x1={dot.cx} x2={dot.cx * 2} y1={dot.cy} y2={dot.cy} vectorEffect="non-scaling-stroke" />
          <line data-draw pathLength={1} style={delay(1000)} x1={dot.cx * 2} x2={textX} y1={dot.cy} y2={dot.cy} vectorEffect="non-scaling-stroke" />
          {[dot.cx * 2, textX].map((x) => (
            <line key={x} data-pop style={delay(1100)} x1={x} x2={x} y1={dot.cy - tick / 2} y2={dot.cy + tick / 2} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <circle data-pop style={delay(900)} cx={dot.cx} cy={dot.cy} r={10} fill="var(--accent-ink)" />

        {/* Height dimension */}
        <g stroke="var(--accent-ink)" strokeWidth={1.5} vectorEffect="non-scaling-stroke">
          <line data-draw pathLength={1} style={delay(1000)} x1={HEIGHT_DIM_X} x2={HEIGHT_DIM_X} y1={-ascender} y2={0} vectorEffect="non-scaling-stroke" />
          <line data-pop style={delay(1100)} x1={HEIGHT_DIM_X - tick / 2} x2={HEIGHT_DIM_X + tick / 2} y1={-ascender} y2={-ascender} vectorEffect="non-scaling-stroke" />
          <line data-pop style={delay(1100)} x1={HEIGHT_DIM_X - tick / 2} x2={HEIGHT_DIM_X + tick / 2} y1={0} y2={0} vectorEffect="non-scaling-stroke" />
        </g>

        {/* Width dimension */}
        <g stroke="var(--accent-ink)" strokeWidth={1.5} vectorEffect="non-scaling-stroke">
          <line data-draw pathLength={1} style={delay(1100)} x1={0} x2={ink.x2} y1={WIDTH_DIM_Y} y2={WIDTH_DIM_Y} vectorEffect="non-scaling-stroke" />
          <line data-pop style={delay(1200)} x1={0} x2={0} y1={WIDTH_DIM_Y - tick / 2} y2={WIDTH_DIM_Y + tick / 2} vectorEffect="non-scaling-stroke" />
          <line data-pop style={delay(1200)} x1={ink.x2} x2={ink.x2} y1={WIDTH_DIM_Y - tick / 2} y2={WIDTH_DIM_Y + tick / 2} vectorEffect="non-scaling-stroke" />
        </g>

        {/* Vertices of the fn outline */}
        <g fill="var(--surface-canvas)" stroke="var(--ink-primary)" strokeWidth={1.5}>
          {vertices.map(([x, y], i) => (
            <rect
              key={`${x}-${y}`}
              data-pop
              style={delay(800 + i * 24)}
              x={x - MARKER / 2}
              y={y - MARKER / 2}
              width={MARKER}
              height={MARKER}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>
      </svg>

      <div aria-hidden="true">
        <DimLabel x={HEIGHT_DIM_X} y={-ascender / 2} vertical d={1200}>
          {ascender}
        </DimLabel>
        <DimLabel x={ink.x2 / 2} y={WIDTH_DIM_Y} d={1300}>
          {Math.round(ink.x2)}
        </DimLabel>
        <DimLabel x={dot.cx * 1.5} y={dot.cy - 70} d={1200}>
          r 267
        </DimLabel>
        <DimLabel x={(dot.cx * 2 + textX) / 2} y={dot.cy - 70} d={1250}>
          267
        </DimLabel>
      </div>
    </div>
  );
}

/** Filled specimen with ascender / x-height / baseline guides. */
function Specimen() {
  const lineEnd = 2700;
  const labelX = 2740;
  const guides: ReadonlyArray<readonly [number, string]> = [
    [-ascender, 'ASC'],
    [-xHeight, 'X'],
    [0, 'BASE'],
  ];
  return (
    <div className="relative mt-3 w-full" style={{ aspectRatio: '3300 / 860' }}>
      <svg viewBox="-20 -810 3300 860" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <g stroke="var(--grid-guide)" strokeWidth={1} strokeDasharray="4 5">
          {guides.map(([y]) => (
            <line key={y} data-draw style={delay(200)} x1={0} x2={lineEnd} y1={y} y2={y} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
        <g fill="var(--ink-primary)">
          <circle cx={dot.cx} cy={dot.cy} r={dot.r} />
          <path d={fnPath} />
        </g>
      </svg>
      <div aria-hidden="true">
        {guides.map(([y, label], i) => (
          <span
            key={label}
            data-fade
            style={{ left: `${((labelX + 20) / 3300) * 100}%`, top: `${((y + 810) / 860) * 100}%`, ...delay(500 + i * 80) }}
            className="absolute -translate-y-1/2 font-[family-name:var(--font-mono)] text-xs leading-none text-[var(--accent-ink)]"
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BrandConstruction() {
  const t = BRAND_COPY[useLocale()];
  const { ref, state } = useDrawOnEnter<HTMLElement>();

  return (
    <section
      ref={ref}
      aria-labelledby="construccion-title"
      data-state={state}
      className="brand-construction relative isolate overflow-hidden border-b border-[var(--hairline)]"
    >
      <div className="mx-auto max-w-[1160px] px-4 py-20 sm:px-6 lg:px-12">
        {/* Width snaps to the 80px grid so panel edges land on major rules. */}
        <div className="relative mx-auto [width:round(down,100%,80px)]">
          <div
            aria-hidden="true"
            className="drafting-grid pointer-events-none absolute -z-10"
            style={{ left: -4000, right: -4000, top: -2000, bottom: -2000 }}
          />

          <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-8">
            <GridPanel className="flex min-h-40 w-[480px] flex-col justify-center">
              <Eyebrow>{t.eyebrow}</Eyebrow>
              <h2
                id="construccion-title"
                className="mt-3 text-balance font-[family-name:var(--font-sans)] text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[36px]"
              >
                {t.title}
              </h2>
              <p className="mt-2 text-[15px] text-[var(--accent-ink)]">
                {t.rationale}
              </p>
            </GridPanel>

            <GridPanel className="h-40 w-[400px]">
              <Eyebrow>{t.specimen}</Eyebrow>
              <Specimen />
            </GridPanel>
          </div>

          <div className="mt-20 grid items-start gap-16 lg:grid-cols-[minmax(0,1fr)_400px]">
            <ConstructionDrawing />

            <GridPanel className="min-h-[400px] w-full">
              <Eyebrow>{t.sheet}</Eyebrow>
              <dl className="mt-4">
                {t.rows.map(([term, value]) => (
                  <div key={term} className="flex items-baseline gap-3 py-2">
                    <dt className="shrink-0 font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                      {term}
                    </dt>
                    <span aria-hidden="true" className="min-w-4 flex-1 border-b border-dotted border-[var(--grid-guide)]" />
                    <dd className="shrink-0 text-sm font-medium tabular-nums text-[var(--ink-primary)]">{value}</dd>
                  </div>
                ))}
              </dl>
            </GridPanel>
          </div>
        </div>
      </div>
    </section>
  );
}
