'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { useLocale } from '@/components/i18n/locale-provider';
import { FilmStrip, QUIEN_FRAMES, localizeFrames } from '@/components/sections/quien/film-strip';
import type { Reel, ReelLayout, ReelScreenRect } from '@/components/sections/quien/reel-engine';
import { isTouchViewport, stableViewportHeight } from '@/lib/motion';

/**
 * "Quién hace el trabajo": a real 35mm roll in three.js (reel-engine.ts) when the device
 * can afford it, the flat contact strip (FilmStrip) otherwise. three.js is imported only
 * when the band comes within 600px of the viewport; until then, and with reduced motion,
 * no WebGL2, a weak device (< 4 cores or < 4 GB) or Save-Data, the strip is what shows.
 * The canvas is decorative (aria-hidden): the frame buttons, the pin toggle and a list of
 * the photos with their alt text carry it for keyboard and screen readers.
 */

const REEL_COPY = {
  es: {
    roll: '35 mm',
    frames: 'Cuadros del rollo',
    photos: 'Fotos del rollo',
    hintWide: 'Arrastrá la película · Click en un cuadro para revelar',
    hintNarrow: 'Deslizá · Tocá un cuadro para revelar',
    fold: 'Rebobinar',
    pin: 'Desenrollar',
    next: 'Siguiente cuadro',
  },
  en: {
    roll: '35 mm',
    frames: 'Frames on the roll',
    photos: 'Photos on the roll',
    hintWide: 'Drag the film · Click any frame to develop',
    hintNarrow: 'Swipe · Tap any frame to develop',
    fold: 'Rewind',
    pin: 'Unroll',
    next: 'Next frame',
  },
};

const MONO = 'font-[family-name:var(--font-mono)] text-xs font-medium';

function canRun3D(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if ((nav.hardwareConcurrency ?? 8) < 4) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    return Boolean(gl);
  } catch {
    return false;
  }
}

const layoutFor = (width: number): ReelLayout => (width >= 480 ? 'wide' : 'narrow');
// Both layouts frame the whole strip now, so phones use the same proportion (no dead band).
const heightFor = (width: number, layout: ReelLayout) => Math.round(width * (layout === 'wide' ? 0.5 : 0.52));

interface FilmReelProps {
  pinnedOpen: boolean;
  highlightedId: string | null;
  onTogglePinned: () => void;
  onSelectFrame: (id: string) => void;
  onRegisterFrameRectGetter?: (getter: ((id: string) => ReelScreenRect | null) | null) => void;
}

export function FilmReel(props: FilmReelProps) {
  const { pinnedOpen, highlightedId, onTogglePinned, onSelectFrame, onRegisterFrameRectGetter } = props;
  const locale = useLocale();
  const t = REEL_COPY[locale];
  const frames = localizeFrames(locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<Reel | null>(null);
  const [mode, setMode] = useState<'strip' | 'loading' | 'reel'>('strip');
  const [layout, setLayout] = useState<ReelLayout>('wide');
  const [stageHeight, setStageHeight] = useState<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const callbacks = useRef({ onSelectFrame, onTogglePinned });
  useEffect(() => {
    callbacks.current = { onSelectFrame, onTogglePinned };
  }, [onSelectFrame, onTogglePinned]);

  // Decide and lazy-load: only near the viewport, only on capable devices.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !canRun3D()) return;
    let idle = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        // Phones: evaluating three.js is a long task, so wait for a quiet moment instead of
        // landing it in the middle of a momentum fling (it still starts within 1.2 s).
        if (isTouchViewport() && 'requestIdleCallback' in window) {
          idle = window.requestIdleCallback(() => setMode('loading'), { timeout: 1200 });
        } else {
          setMode('loading');
        }
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      if (idle) window.cancelIdleCallback(idle);
    };
  }, []);

  // Build the reel once the stage exists.
  useEffect(() => {
    if (mode !== 'loading') return;
    const stage = stageRef.current;
    if (!stage) return;
    let disposed = false;
    const width = stage.getBoundingClientRect().width;
    const nextLayout = layoutFor(width);
    setLayout(nextLayout);
    setStageHeight(heightFor(width, nextLayout));
    const css = getComputedStyle(document.documentElement);
    const read = (name: string) => css.getPropertyValue(name).trim();
    // A missing token draws silently in the wrong color (the canister once lost its green
    // label this way), so say which one is missing.
    const missing = ['--film', '--film-perf', '--film-print', '--marker', '--film-label', '--film-label-ink'].filter((n) => !read(n));
    if (missing.length) console.error(`[FilmReel] missing CSS tokens: ${missing.join(', ')}`);
    (async () => {
      try {
        const { createReel } = await import('@/components/sections/quien/reel-engine');
        // Evaluating three.js is its own long task; let a frame paint before the WebGL setup.
        await new Promise((resolve) => setTimeout(resolve, 0));
        if (disposed) return;
        const reel = await createReel(stage, {
          frames: frames.map((f) => ({ ...f })),
          theme: {
            film: read('--film'),
            perf: read('--film-perf'),
            print: read('--film-print'),
            marker: read('--marker'),
            label: read('--film-label'),
            labelInk: read('--film-label-ink'),
            hand: read('--font-hand') || 'cursive',
            mono: read('--font-mono') || 'monospace',
          },
          layout: nextLayout,
          onSelect: (index) => callbacks.current.onSelectFrame(QUIEN_FRAMES[index].id),
          onCanister: () => reelRef.current?.advance(),
        });
        if (disposed) {
          reel.dispose();
          return;
        }
        reelRef.current = reel;
        setMode('reel');
      } catch {
        // No WebGL after all, a lost context or a failed import: keep the strip.
        if (!disposed) setMode('strip');
      }
    })();
    return () => {
      disposed = true;
    };
    // frames are derived from locale; rebuilding on a language switch is not needed (texts reload with the page)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => () => reelRef.current?.dispose(), []);

  useEffect(() => {
    if (!onRegisterFrameRectGetter) return;
    onRegisterFrameRectGetter((id: string) => {
      const idx = QUIEN_FRAMES.findIndex((f) => f.id === id);
      if (idx < 0) return null;
      const from3d = reelRef.current?.getFrameScreenRect(idx);
      if (from3d) return from3d;
      const el = rootRef.current?.querySelector<HTMLElement>(`[data-quien-frame="${id}"]`);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, width: r.width, height: r.height };
    });
    return () => onRegisterFrameRectGetter(null);
  }, [onRegisterFrameRectGetter]);

  // Size, scroll progress and visibility while the reel runs.
  useEffect(() => {
    if (mode !== 'reel') return;
    const stage = stageRef.current;
    const root = rootRef.current;
    if (!stage || !root) return;
    const ro = new ResizeObserver(() => {
      const width = stage.getBoundingClientRect().width;
      const nextLayout = layoutFor(width);
      const h = heightFor(width, nextLayout);
      setLayout(nextLayout);
      setStageHeight(h);
      reelRef.current?.resize(width, h, nextLayout);
    });
    ro.observe(stage);
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = root.getBoundingClientRect();
        const vh = stableViewportHeight();
        reelRef.current?.setScroll((vh * 0.92 - rect.top) / (vh * 0.55));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    const io = new IntersectionObserver(([entry]) => reelRef.current?.setActive(entry.isIntersecting));
    io.observe(stage);
    return () => {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [mode]);

  const highlightIndex = highlightedId ? QUIEN_FRAMES.findIndex((f) => f.id === highlightedId) : -1;
  const open = pinnedOpen || hovered || focused;

  useEffect(() => {
    reelRef.current?.setOpen(open);
  }, [open, mode]);

  useEffect(() => {
    const reel = reelRef.current;
    if (!reel) return;
    reel.setHighlight(highlightIndex >= 0 ? highlightIndex : null);
    if (highlightIndex >= 0) reel.goTo(highlightIndex);
  }, [highlightIndex, mode]);

  if (mode === 'strip') {
    return (
      <div ref={rootRef}>
        <FilmStrip {...props} />
      </div>
    );
  }

  return (
    <div ref={rootRef}>
      <div
        ref={stageRef}
        className={cn(
          'relative w-full transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)]',
          mode === 'reel' ? 'opacity-100' : 'opacity-0',
        )}
        style={{ height: stageHeight ?? undefined, minHeight: stageHeight ? undefined : 240 }}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse' && layout === 'wide') setHovered(true);
        }}
        onPointerLeave={() => setHovered(false)}
      />

      <ul className="sr-only" aria-label={t.photos}>
        {frames.map((f) => (
          <li key={f.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.src} alt={f.alt} loading="lazy" decoding="async" />
            {f.credit ? <span> ({f.credit})</span> : null}
          </li>
        ))}
      </ul>

      <div
        className="mt-2"
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div role="group" aria-label={t.frames} className="flex items-center lg:gap-1">
            {frames.map((f, i) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={highlightIndex === i}
                aria-label={`${f.frame} · ${f.caption}`}
                onClick={() => {
                  onSelectFrame(f.id);
                  reelRef.current?.goTo(i);
                }}
                className={cn(
                  MONO,
                  'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-[var(--radius-xs)] px-1 tabular-nums transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-7 lg:min-w-8',
                  highlightIndex === i
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]',
                )}
              >
                {f.frame}
              </button>
            ))}
          </div>
        <button
          type="button"
          onClick={() => {
            if (layout === 'narrow') reelRef.current?.advance();
            else onTogglePinned();
          }}
          aria-expanded={layout === 'wide' ? open : undefined}
          className={cn(
            MONO,
            'link-underline min-h-11 cursor-pointer whitespace-nowrap rounded-[var(--radius-xs)] px-2 text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-7',
          )}
        >
          {layout === 'narrow' ? t.next : pinnedOpen ? t.fold : t.pin}
        </button>
        </div>
        <p className={cn(MONO, 'mt-1 text-[var(--ink-muted)]')}>
          {t.roll} · {layout === 'wide' ? t.hintWide : t.hintNarrow}
        </p>
      </div>
    </div>
  );
}
