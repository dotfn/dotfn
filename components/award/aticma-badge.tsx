'use client';

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { animate, m, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';
import { Rotate3D, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useLocale } from '@/components/i18n/locale-provider';
import { ISOTIPO } from '@/components/award/estatuilla-datos';
import { playAwardTease, playGumSnap } from '@/lib/sound';

const AWARD_CATEGORY = 'Proyecto Destacado Mar del Dev';
const DISCOVERY_STORAGE_KEY = 'dotfn:easter:aticma';

const SPARKLES: ReadonlyArray<{ sx: string; sy: string; delay: string; color: string }> = [
  { sx: '-78px', sy: '-62px', delay: '20ms', color: 'oklch(0.86 0.17 122)' },
  { sx: '82px', sy: '-54px', delay: '60ms', color: 'oklch(0.84 0.14 82)' },
  { sx: '-86px', sy: '12px', delay: '95ms', color: 'oklch(0.76 0.15 170)' },
  { sx: '88px', sy: '18px', delay: '45ms', color: 'oklch(0.76 0.13 215)' },
  { sx: '-56px', sy: '66px', delay: '120ms', color: 'oklch(0.84 0.14 82)' },
  { sx: '62px', sy: '62px', delay: '80ms', color: 'oklch(0.86 0.17 122)' },
  { sx: '0px', sy: '-84px', delay: '10ms', color: 'oklch(0.95 0.04 90)' },
];

/** A few quiet motes as the chest opens (ATiCMA palette); the light does the rest. */
const BURST: ReadonlyArray<{ sx: string; sy: string; delay: string; color: string }> = Array.from(
  { length: 8 },
  (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + (i % 2 ? 0.25 : -0.1);
    const radius = i % 2 ? 150 : 128;
    const palette = ['oklch(0.86 0.17 122)', 'oklch(0.76 0.15 170)', 'oklch(0.76 0.13 215)', 'oklch(0.84 0.14 82)'];
    return {
      sx: `${Math.round(Math.cos(angle) * radius)}px`,
      sy: `${Math.round(Math.sin(angle) * radius * 0.8)}px`,
      delay: `${520 + (i % 5) * 35}ms`,
      color: palette[i % palette.length],
    };
  },
);

const COPY = {
  es: {
    prefix: 'Ganador',
    org: 'ATiCMA',
    year: '2026',
    buttonLabel: 'Ganador ATiCMA Awards 2026. Abrí el premio para ver el trofeo en 3D.',
    popoverLabel: 'Easter egg: Trofeo 3D ATiCMA Awards 2026',
    close: 'Cerrar premio',
    easterTag: 'Easter egg · Desbloqueado',
    easterCode: '#01',
    title: 'ATiCMA Awards 2026',
    category: AWARD_CATEGORY,
    hint: 'Arrastrá para girar',
  },
  en: {
    prefix: 'Winner',
    org: 'ATiCMA',
    year: '2026',
    buttonLabel: 'Winner ATiCMA Awards 2026. Open the award to see the 3D trophy.',
    popoverLabel: 'Easter egg: ATiCMA Awards 2026 3D trophy',
    close: 'Close award',
    easterTag: 'Easter egg · Unlocked',
    easterCode: '#01',
    title: 'ATiCMA Awards 2026',
    category: AWARD_CATEGORY,
    hint: 'Drag to spin',
  },
};

/**
 * Real ATiCMA isotipo vector mark from the official 2026 award artwork.
 * Supports either `currentColor` or the official vertical lime→emerald→cyan→blue gradient.
 */
export function AticmaLogo({
  size = 15,
  branded = false,
  className,
}: {
  size?: number;
  branded?: boolean;
  className?: string;
}) {
  const gradId = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="-0.88 -0.82 1.76 1.64"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      {branded ? (
        <defs>
          <linearGradient id={gradId} x1="0" y1="-0.76" x2="0" y2="0.76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a8e600" />
            <stop offset="40%" stopColor="#22cf6b" />
            <stop offset="72%" stopColor="#00b4dc" />
            <stop offset="100%" stopColor="#0f6ff5" />
          </linearGradient>
        </defs>
      ) : null}
      <path
        d={ISOTIPO}
        fillRule="evenodd"
        clipRule="evenodd"
        fill={branded ? `url(#${gradId})` : 'currentColor'}
      />
    </svg>
  );
}

function TrophyCanvas({ label, sparkles = true }: { label: string; sparkles?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let destroy: (() => void) | undefined;

    void (async () => {
      try {
        const { crearEstatuilla } = await import('@/components/award/estatuilla');
        if (cancelled) return;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const handle = await crearEstatuilla(host, {
          categoria: AWARD_CATEGORY,
          quieto: reduced,
          giroInicial: reduced ? -0.42 : -1.75,
          impulsoInicial: reduced ? 0 : 0.115,
        });
        if (cancelled) {
          handle.destroy();
          return;
        }
        destroy = handle.destroy;
        setStatus('ready');
      } catch {
        if (!cancelled) setStatus('fallback');
      }
    })();

    return () => {
      cancelled = true;
      destroy?.();
    };
  }, []);

  return (
    <div className="relative mx-auto aspect-[5/5.5] w-full">
      {/* Subtle acrylic prism backlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[6%_4%_12%] rounded-full blur-[18px]"
        style={{
          background:
            'radial-gradient(closest-side, oklch(0.66 0.13 185 / 0.40), oklch(0.84 0.15 90 / 0.16) 55%, transparent 74%)',
        }}
      />

      {/* Celebratory discovery sparkle motes radiating cleanly around the acrylic disc */}
      {status === 'ready' && sparkles
        ? SPARKLES.map((s, idx) => (
            <svg
              key={idx}
              viewBox="0 0 12 12"
              aria-hidden="true"
              className="aticma-sparkle"
              style={
                {
                  '--sx': s.sx,
                  '--sy': s.sy,
                  '--sd': s.delay,
                  color: s.color,
                } as CSSProperties
              }
            >
              <path
                d="M6 0.5 L7.2 4.8 L11.5 6 L7.2 7.2 L6 11.5 L4.8 7.2 L0.5 6 L4.8 4.8 Z"
                fill="currentColor"
              />
            </svg>
          ))
        : null}

      {status === 'fallback' ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <AticmaLogo size={88} branded />
        </div>
      ) : null}

      <div
        ref={hostRef}
        role="img"
        aria-label={label}
        className={cn(
          'absolute inset-0 cursor-grab touch-none select-none transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)] active:cursor-grabbing',
          status === 'ready' ? 'opacity-100' : 'opacity-0',
        )}
      />
    </div>
  );
}

/** Preloads the trophy engine (three.js) on hover intent, so the reveal does not wait. */
function preloadTrophy() {
  void import('@/components/award/estatuilla');
}

/** How far past its edges the chip keeps hold of the cursor before it lets go. */
const GUM_HOLD_PX = 56;
/** Ceiling for the pull, so it never leaves its card (cards clip their overflow). */
const GUM_MAX_PX = 14;

type Gum = { x: MotionValue<number>; y: MotionValue<number>; sx: MotionValue<number>; sy: MotionValue<number> };

/**
 * Bubble-gum hover: the chip sticks to the cursor for a moment, trails it a few pixels and
 * stretches toward it like tape; past GUM_HOLD_PX it lets go and wobbles back with a pluck.
 * Mouse only; inert under reduced motion.
 */
function useGumPull(onPull: () => void) {
  const reduced = useReducedMotion();
  const gum: Gum = {
    x: useMotionValue(0),
    y: useMotionValue(0),
    sx: useMotionValue(1),
    sy: useMotionValue(1),
  };
  const stateRef = useRef<{ cleanup: () => void; stretched: boolean } | null>(null);
  const gumRef = useRef(gum);

  const release = useCallback((pluck: boolean) => {
    const state = stateRef.current;
    if (!state) return;
    stateRef.current = null;
    state.cleanup();
    const g = gumRef.current;
    // Loose spring: it overshoots and wobbles back like gum snapping into place.
    const snap = { type: 'spring', stiffness: 520, damping: 10, mass: 0.55 } as const;
    animate(g.x, 0, snap);
    animate(g.y, 0, snap);
    animate(g.sx, 1, snap);
    animate(g.sy, 1, snap);
    if (pluck && state.stretched) playGumSnap();
  }, []);

  const start = useCallback(
    (el: HTMLElement) => {
      if (reduced || stateRef.current) return;
      const g = gumRef.current;
      const rect = el.getBoundingClientRect();
      // Natural place of the chip, without the pull it may still carry.
      const cx = rect.left + rect.width / 2 - g.x.get();
      const cy = rect.top + rect.height / 2 - g.y.get();
      const hw = rect.width / 2;
      const hh = rect.height / 2;
      const follow = { type: 'spring', stiffness: 600, damping: 36, mass: 0.5 } as const;
      const clamp = (v: number) => Math.max(-GUM_MAX_PX, Math.min(GUM_MAX_PX, v));

      const onMove = (event: PointerEvent) => {
        const dx = event.clientX - cx;
        const dy = event.clientY - cy;
        const ex = Math.max(0, Math.abs(dx) - hw);
        const ey = Math.max(0, Math.abs(dy) - hh);
        const beyond = Math.hypot(ex, ey);
        if (beyond > GUM_HOLD_PX) {
          release(true);
          return;
        }
        // Inside: a light lean. Outside: it trails the cursor and stretches toward it.
        const tx = clamp(Math.sign(dx) * (Math.min(Math.abs(dx), hw) * 0.06 + ex * 0.3));
        const ty = clamp(Math.sign(dy) * (Math.min(Math.abs(dy), hh) * 0.12 + ey * 0.3));
        const stretch = Math.min(0.16, beyond / 320);
        const horizontal = ex >= ey;
        if (stretch > 0.02 && stateRef.current) stateRef.current.stretched = true;
        animate(g.x, tx, follow);
        animate(g.y, ty, follow);
        animate(g.sx, horizontal ? 1 + stretch : 1 - stretch * 0.4, follow);
        animate(g.sy, horizontal ? 1 - stretch * 0.4 : 1 + stretch, follow);
      };
      const onLeaveWindow = () => release(false);
      window.addEventListener('pointermove', onMove);
      document.addEventListener('pointerleave', onLeaveWindow);
      window.addEventListener('blur', onLeaveWindow);
      stateRef.current = {
        stretched: false,
        cleanup: () => {
          window.removeEventListener('pointermove', onMove);
          document.removeEventListener('pointerleave', onLeaveWindow);
          window.removeEventListener('blur', onLeaveWindow);
        },
      };
      onPull();
    },
    [onPull, reduced, release],
  );

  useEffect(() => () => stateRef.current?.cleanup(), []);

  return { gum, start, release };
}

/**
 * ATiCMA winner chip. Hover is a call to action without changing its words: a glint, a light
 * sweep and a bubble-gum pull (useGumPull). A click opens the award full screen like a chest:
 * a seam of light splits into two lids, a soft glow and a few motes, and the 3D trophy rises
 * from the light. Esc, ✕ or a click outside closes.
 */
export function AticmaBadge({ className }: { className?: string }) {
  const locale = useLocale();
  const t = COPY[locale];
  const [open, setOpen] = useState(false);
  const [discovered, setDiscovered] = useState(false);
  const lastTeaseRef = useRef(0);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(DISCOVERY_STORAGE_KEY) === '1') {
        const id = window.setTimeout(() => setDiscovered(true), 0);
        return () => window.clearTimeout(id);
      }
    } catch {
      // Ignore private mode storage errors
    }
  }, []);

  const tease = useCallback(() => {
    preloadTrophy();
    const now = performance.now();
    if (now - lastTeaseRef.current < 1200) return;
    lastTeaseRef.current = now;
    playAwardTease();
  }, []);

  const { gum, start: startGum, release: releaseGum } = useGumPull(tease);

  const onOpenChange = useCallback((next: boolean) => {
    setOpen(next);
    if (!next) return;
    releaseGum(false);
    // The chest opens in silence: sound lives on the chip (glint on hover, pluck on release).
    setDiscovered(true);
    try {
      window.sessionStorage.setItem(DISCOVERY_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }, [releaseGum]);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <m.button
          type="button"
          aria-label={t.buttonLabel}
          style={{ x: gum.x, y: gum.y, scaleX: gum.sx, scaleY: gum.sy }}
          onPointerEnter={(event) => {
            if (event.pointerType !== 'mouse') return;
            startGum(event.currentTarget);
          }}
          onFocus={preloadTrophy}
          onClick={(event) => event.stopPropagation()}
          className={cn(
            'aticma-chip group/aticma relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 pointer-coarse:min-h-11 overflow-hidden rounded-full border border-[var(--warm-border)] bg-[var(--warm-soft)] px-3 py-1 font-[family-name:var(--font-sans)] text-xs font-medium leading-[1.35] text-[var(--warm-ink)] transition-[border-color,box-shadow] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--warm-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
            discovered && 'shadow-[0_0_0_1px_color-mix(in_oklch,var(--warm-ink)_25%,transparent)]',
            className,
          )}
        >
          <span>{t.prefix}</span>
          <span aria-hidden="true" className="opacity-65">
            ·
          </span>
          <AticmaLogo size={14} className="text-[var(--warm-ink)]" />
          <span className="font-semibold tracking-[-0.01em]">
            {t.org} <span className="tabular-nums">{t.year}</span>
          </span>
        </m.button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay data-lenis-prevent className="award-overlay fixed inset-0 z-[95]" />
        <Dialog.Content
          data-lenis-prevent
          aria-describedby={undefined}
          onClick={(event) => {
            // A click on the empty stage (not the trophy or the card) closes it.
            if (event.target === event.currentTarget) setOpen(false);
          }}
          className="award-stage fixed inset-0 z-[96] flex items-center justify-center overflow-hidden p-4 text-[var(--darkroom-ink)] outline-none"
        >
          <Dialog.Title className="sr-only">{t.popoverLabel}</Dialog.Title>

          {/* The chest: a seam of light that splits into two lids */}
          <div aria-hidden="true" className="award-chest pointer-events-none absolute inset-0">
            <span className="award-glow" />
            <span className="award-lid award-lid-top" />
            <span className="award-lid award-lid-bottom" />
            <span className="award-seam" />
            {BURST.map((s, idx) => (
              <svg
                key={idx}
                viewBox="0 0 12 12"
                className="award-mote"
                style={{ '--sx': s.sx, '--sy': s.sy, '--sd': s.delay, color: s.color } as CSSProperties}
              >
                <path d="M6 0.5 L7.2 4.8 L11.5 6 L7.2 7.2 L6 11.5 L4.8 7.2 L0.5 6 L4.8 4.8 Z" fill="currentColor" />
              </svg>
            ))}
          </div>

          <div className="award-card relative flex w-[min(400px,100%)] flex-col items-center text-center">
            <p className="award-reveal award-reveal-1 inline-flex items-center gap-2 rounded-full border border-[oklch(0.84_0.14_145_/_0.3)] bg-[oklch(0.20_0.045_155_/_0.5)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[oklch(0.86_0.13_142)]">
              <Sparkles size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>{t.easterTag}</span>
              <span className="tabular-nums text-[var(--darkroom-muted)]">{t.easterCode}</span>
            </p>

            <div className="award-trophy mt-2 w-[min(340px,80vw)]">
              <TrophyCanvas label={t.popoverLabel} sparkles={false} />
            </div>

            <div className="award-reveal award-reveal-2 flex items-center justify-center gap-2">
              <AticmaLogo size={18} branded />
              <p className="font-[family-name:var(--font-sans)] text-xl font-bold tracking-[-0.02em]">{t.title}</p>
            </div>
            <p className="award-reveal award-reveal-3 mt-1 font-[family-name:var(--font-mono)] text-sm text-[var(--darkroom-muted)]">
              {t.category}
            </p>
            <p className="award-reveal award-reveal-4 mt-3 inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--darkroom-muted)]">
              <Rotate3D size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>{t.hint}</span>
            </p>
          </div>

          <Dialog.Close asChild>
            <button
              type="button"
              aria-label={t.close}
              className="award-reveal award-reveal-4 absolute top-4 right-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[var(--darkroom-border)] bg-[oklch(0.16_0.008_75_/_0.7)] text-[var(--darkroom-ink)] transition-colors duration-[var(--dur-micro)] hover:bg-[oklch(0.22_0.01_75_/_0.85)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:top-6 sm:right-6"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
