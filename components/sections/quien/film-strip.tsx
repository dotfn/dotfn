'use client';

import { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import type { Locale } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';

/**
 * 35mm film contact strip for "Quién hace el trabajo".
 * Dark physical celluloid strip (--film, --film-perf, --film-print) with
 * hand-drawn emerald marker notes (--marker).
 * - Desktop (>= 768px): compact tucked strip at rest; slides open smoothly on
 *   hover, focus-within, or toggle/pin (pure transform/opacity, 440ms editorial).
 * - Mobile (< 768px): horizontal scroll-snap strip with continuous sprocket holes.
 * - Reduced motion: renders open statically with no transitions.
 */

interface FrameNote {
  label: string;
  labelX: number;
  labelY: number;
  path?: string;
  circle?: { cx: number; cy: number; rx: number; ry: number };
}

export interface FilmFrame {
  id: string;
  frame: string;
  caption: string;
  story: string;
  src: string;
  alt: string;
  position: string;
  printPosition?: string;
  aspect?: 'landscape' | 'square';
  credit?: string;
  note: FrameNote;
}

/**
 * Order tells a story as the roll unwinds (Nicolás): where it all comes from (the coast),
 * building with others (hackathon), what came out of it (ATiCMA with Mardelplata.dev) and,
 * last out of the canister, who does the work, next to "Hola, soy Nico.".
 */
export const QUIEN_FRAMES: readonly FilmFrame[] = [
  {
    id: 'bici',
    frame: '1A',
    caption: 'Costa',
    story: 'Salir a pedalear por la costa de Mar del Plata para despejar la cabeza.',
    src: '/assets/bici-baranda-costa.webp',
    alt: 'Bicicleta apoyada en la baranda frente al mar en la costa',
    position: '55% 60%',
    printPosition: '50% 55%',
    aspect: 'landscape',
    credit: 'Foto: Unsplash',
    note: {
      label: 'la costa',
      labelX: 8,
      labelY: 8,
      path: 'M30 20 C38 26, 46 30, 56 34 M56 34 L49 34.5 M56 34 L52 28.5',
    },
  },
  {
    id: 'hackathon',
    frame: '2A',
    caption: 'Hackathon',
    story: 'Cursor Hackathon Mar del Plata: demo de agro en producción en menos de 6 horas.',
    src: '/assets/hackathon-cursor-mdp-trabajando.webp',
    alt: 'Equipo trabajando en notebooks en la Cursor Hackathon Mar del Plata; Nicolás, de barba, al centro',
    position: '50% 30%',
    printPosition: '50% 35%',
    aspect: 'landscape',
    note: {
      label: 'yo',
      labelX: 72,
      labelY: 12,
      path: 'M74 20 C70 24, 66 28, 60 34 M60 34 L61 27.5 M60 34 L66 32',
      circle: { cx: 48, cy: 47, rx: 14, ry: 12 },
    },
  },
  {
    id: 'comunidad',
    frame: '3A',
    caption: 'Mardelplata.dev',
    story: 'Recibiendo el premio ATiCMA Awards 2026 con BondiMDP junto a la comunidad local.',
    src: '/assets/aticma-awards-2026-equipo.webp',
    alt: 'BondiMDP en la recepción del premio ATiCMA Awards 2026',
    position: '50% 38%',
    printPosition: '50% 35%',
    aspect: 'landscape',
    note: {
      label: 'ganamos',
      labelX: 8,
      labelY: 76,
      path: 'M8 90 C22 87, 40 91, 58 88',
    },
  },
  {
    id: 'nico',
    frame: '4A',
    caption: 'Nico',
    story: 'Nicolás Jiménez: diseño y desarrollo de productos digitales desde Mar del Plata.',
    src: '/contact-profile.jpg',
    alt: 'Retrato de Nicolás Jiménez, autor de dotfn.dev',
    position: '50% 24%',
    aspect: 'square',
    note: {
      label: 'nico',
      labelX: 8,
      labelY: 78,
      path: 'M8 92 C16 90, 24 93, 34 90',
    },
  },
];

const FRAME_TEXT_EN: Record<
  string,
  { caption: string; story: string; alt: string; credit?: string; note: string }
> = {
  nico: {
    caption: 'Nico',
    story: 'Nicolás Jiménez: designing and shipping digital products from Mar del Plata.',
    alt: 'Portrait of Nicolás Jiménez, who makes dotfn.dev',
    note: 'nico',
  },
  bici: {
    caption: 'Coast',
    story: 'Riding along the Mar del Plata coast to clear my head.',
    alt: 'A bicycle leaning on the railing facing the sea along the coast',
    credit: 'Photo: Unsplash',
    note: 'the coast',
  },
  comunidad: {
    caption: 'Mardelplata.dev',
    story: 'Receiving the ATiCMA Awards 2026 with BondiMDP alongside the local community.',
    alt: 'BondiMDP receiving the ATiCMA Awards 2026 award',
    note: 'we won',
  },
  hackathon: {
    caption: 'Hackathon',
    story: 'Cursor Hackathon Mar del Plata: a working agribusiness demo shipped in under 6 hours.',
    alt: 'Team working on laptops at the Cursor Hackathon Mar del Plata; Nicolás, bearded, in the center',
    note: 'me',
  },
};

export function localizeFrames(locale: Locale): readonly FilmFrame[] {
  if (locale === 'es') return QUIEN_FRAMES;
  return QUIEN_FRAMES.map((frame) => {
    const text = FRAME_TEXT_EN[frame.id];
    return {
      ...frame,
      caption: text.caption,
      story: text.story,
      alt: text.alt,
      credit: frame.credit ? text.credit : undefined,
      note: { ...frame.note, label: text.note },
    };
  });
}

const STRIP_COPY = {
  es: {
    strip: 'Tira de rollo de película: bici en la costa, hackathon, premio ATiCMA con Mardelplata.dev y Nico',
    open: 'Click en un cuadro para revelar',
    hint: 'Pasá el cursor o hacé click para revelar',
    fold: 'Plegar rollo',
    pin: 'Fijar abierto',
    swipe: 'Deslizá y tocá una foto para revelar',
  },
  en: {
    strip: 'Film strip: a bike on the coast, a hackathon, the ATiCMA award with Mardelplata.dev, and Nico',
    open: 'Click any frame to develop',
    hint: 'Hover or click a frame to develop',
    fold: 'Fold the roll',
    pin: 'Keep open',
    swipe: 'Swipe and tap a photo to develop',
  },
};

function subscribeReducedMotion(cb: () => void) {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

const getReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const getReducedMotionServer = () => false;

const MONO = 'font-[family-name:var(--font-mono)] text-xs font-medium';

const MARKER_STROKE = {
  fill: 'none',
  stroke: 'var(--marker)',
  strokeWidth: 2.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  vectorEffect: 'non-scaling-stroke' as const,
};

/** Grease-pencil note, the way a photographer marks a contact sheet: words, arrows and circles, no boxes. */
function MarkerOverlay({ note, visible }: { note: FrameNote; visible: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)]',
        visible ? 'opacity-100' : 'opacity-0',
      )}
    >
      {note.path || note.circle ? (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full drop-shadow-[0_1px_1px_var(--film)]"
        >
          {note.path ? <path d={note.path} {...MARKER_STROKE} /> : null}
          {note.circle ? (
            <path
              d={wobblyEllipse(note.circle)}
              {...MARKER_STROKE}
              transform={`rotate(-8 ${note.circle.cx} ${note.circle.cy})`}
            />
          ) : null}
        </svg>
      ) : null}
      <span
        className="marker-note absolute -rotate-[4deg] whitespace-nowrap font-[family-name:var(--font-hand)] text-[22px] font-semibold leading-none text-[var(--marker)]"
        style={{ left: `${note.labelX}%`, top: `${note.labelY}%` }}
      >
        {note.label}
      </span>
    </div>
  );
}

/** Ellipse drawn in one stroke that overshoots its start, like a hand-drawn circle. */
function wobblyEllipse({ cx, cy, rx, ry }: { cx: number; cy: number; rx: number; ry: number }) {
  return `M${cx - rx * 0.9} ${cy - ry * 0.55} C${cx - rx * 0.6} ${cy - ry * 1.15}, ${cx + rx * 0.9} ${cy - ry * 1.1}, ${cx + rx} ${cy - ry * 0.1} C${cx + rx * 1.05} ${cy + ry * 0.9}, ${cx - rx * 0.5} ${cy + ry * 1.2}, ${cx - rx} ${cy + ry * 0.2} C${cx - rx * 1.1} ${cy - ry * 0.4}, ${cx - rx * 0.4} ${cy - ry * 1.05}, ${cx + rx * 0.25} ${cy - ry * 1.1}`;
}

/** Hand-drawn frame around the chosen picture, drawn on with a stroke-dashoffset sweep. */
function SelectionMark({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full"
    >
      <path
        d="M4 3 C30 1.5, 70 2.5, 97 4 C98.5 30, 97 70, 97.5 96.5 C70 98.5, 30 97.5, 3 96 C1.5 70, 3 30, 2.5 6 L9 2"
        className="selection-mark"
        data-active={active ? 'true' : 'false'}
        {...MARKER_STROKE}
        strokeWidth={3}
      />
    </svg>
  );
}

interface FilmStripProps {
  pinnedOpen: boolean;
  highlightedId: string | null;
  onTogglePinned: () => void;
  onSelectFrame: (id: string) => void;
}

export function FilmStrip({
  pinnedOpen,
  highlightedId,
  onTogglePinned,
  onSelectFrame,
}: FilmStripProps) {
  const locale = useLocale();
  const t = STRIP_COPY[locale];
  const frames = localizeFrames(locale);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    getReducedMotionServer,
  );

  const isOpen = reducedMotion || pinnedOpen || hovered || focused;

  return (
    <div>
      {/* Desktop (>= 768px): sliding 35mm contact strip */}
      <div
        className="hidden md:block"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocused(false);
          }
        }}
      >
        <div
          role="group"
          aria-label={t.strip}
          className="relative"
        >
          <div className="grid grid-cols-4 gap-0">
            {frames.map((item, idx) => {
              const isHighlighted = highlightedId === item.id;
              // At rest, frames 1..3 tuck smoothly behind frame 1A; on open, all 4 glide to 0.
              const restShiftPct = idx * -62;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-quien-frame={item.id}
                  onClick={() => {
                    onSelectFrame(item.id);
                    if (!pinnedOpen) onTogglePinned();
                  }}
                  aria-pressed={isHighlighted}
                  style={{
                    zIndex: isHighlighted ? 45 : 40 - idx * 5,
                    transform: isOpen
                      ? 'translateX(0)'
                      : `translateX(${restShiftPct}%) rotate(${idx === 0 ? 0 : idx * 0.6}deg)`,
                    transition: reducedMotion
                      ? 'none'
                      : 'transform 440ms var(--ease-editorial), opacity 260ms var(--ease-out)',
                  }}
                  className={cn(
                    'group/frame relative block cursor-pointer bg-[var(--film)] px-2 text-left focus-visible:z-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                    idx === 0 && 'rounded-l-[var(--radius-xs)] pl-3',
                    idx === frames.length - 1 && 'rounded-r-[var(--radius-xs)] pr-3',
                    idx > 0 && 'border-l border-[var(--film-perf)]/40',
                  )}
                >
                  <div className="film-perfs h-5" aria-hidden="true" />
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[var(--surface-canvas)]">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="180px"
                      draggable={false}
                      className="select-none object-cover"
                      style={{ objectPosition: item.position }}
                    />
                    <MarkerOverlay note={item.note} visible={isOpen || idx === 0} />
                    <SelectionMark active={isHighlighted && isOpen} />
                    {item.credit ? (
                      <span
                        className={cn(
                          'absolute bottom-1 right-1 rounded-[var(--radius-xs)] bg-[var(--film)]/90 px-2 py-1 text-xs font-medium leading-none text-[var(--film-print)] transition-opacity duration-[var(--dur-base)]',
                          isOpen ? 'opacity-100' : 'opacity-0',
                        )}
                      >
                        {item.credit}
                      </span>
                    ) : null}
                  </div>
                  <div
                    className={cn(
                      MONO,
                      'flex h-7 items-center justify-between gap-2 tabular-nums text-[var(--film-print)]',
                    )}
                  >
                    <span>{item.frame}</span>
                    <span
                      className={cn(
                        'truncate transition-opacity duration-[var(--dur-base)]',
                        isOpen || idx === 0 ? 'opacity-100' : 'opacity-0',
                      )}
                    >
                      {item.caption}
                    </span>
                  </div>
                  <div className="film-perfs h-5" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-3">
          <span className={cn(MONO, 'tabular-nums text-[var(--ink-muted)]')}>
            1A – 4A · 35 mm · {isOpen ? t.open : t.hint}
          </span>
          <button
            type="button"
            onClick={onTogglePinned}
            aria-expanded={isOpen}
            className={cn(
              MONO,
              'min-h-7 cursor-pointer rounded-[var(--radius-xs)] px-2 text-[var(--accent-ink)] link-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
            )}
          >
            {pinnedOpen ? t.fold : t.pin}
          </button>
        </div>
      </div>

      {/* Mobile (< 768px): horizontal scroll-snap film strip */}
      <div className="md:hidden">
        <div
          role="region"
          aria-label={t.strip}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-[var(--radius-xs)] bg-[var(--film)]"
        >
          {frames.map((item, idx) => (
            <figure
              key={item.id}
              id={`quien-frame-${item.id}`}
              className={cn(
                'w-[74%] shrink-0 snap-start px-2',
                idx === 0 && 'pl-3',
                idx === frames.length - 1 && 'pr-3',
                idx > 0 && 'border-l border-[var(--film-perf)]/40',
              )}
            >
              <div className="film-perfs h-5" aria-hidden="true" />
              <button
                type="button"
                data-quien-frame={item.id}
                onClick={() => onSelectFrame(item.id)}
                aria-label={`${item.frame} · ${item.caption}`}
                className="relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[2px] bg-[var(--surface-canvas)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes="74vw"
                  draggable={false}
                  className="select-none object-cover"
                  style={{ objectPosition: item.position }}
                />
                <MarkerOverlay note={item.note} visible />
                <SelectionMark active={highlightedId === item.id} />
                {item.credit ? (
                  <span className="absolute bottom-2 right-2 rounded-[var(--radius-xs)] bg-[var(--film)]/90 px-2 py-1 text-xs font-medium leading-none text-[var(--film-print)]">
                    {item.credit}
                  </span>
                ) : null}
              </button>
              <figcaption
                className={cn(
                  MONO,
                  'flex h-7 items-center justify-between gap-2 tabular-nums text-[var(--film-print)]',
                )}
              >
                <span>{item.frame}</span>
                <span className="truncate">{item.caption}</span>
              </figcaption>
              <div className="film-perfs h-5" aria-hidden="true" />
            </figure>
          ))}
        </div>
        <p className={cn(MONO, 'mt-2 tabular-nums text-[var(--ink-muted)]')}>
          1A – 4A · {t.swipe}
        </p>
      </div>
    </div>
  );
}
