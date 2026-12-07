'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useLocale } from '@/components/i18n/locale-provider';
import { localizeFrames, type FilmFrame } from '@/components/sections/quien/film-strip';
import type {
  PolaroidHandle,
  PolaroidScreenRect,
} from '@/components/sections/quien/polaroid-engine';
import { playTick } from '@/lib/sound';

const COPY = {
  es: {
    dialogDesc:
      'Foto revelada estilo Polaroid en 3D. Mové el cursor para reflejar la luz, deslizá horizontalmente o usá las flechas para cambiar de cuadro y R para volver a revelar.',
    developing: 'Revelando…',
    developed: 'Revelada',
    replay: 'Volver a revelar',
    close: 'Cerrar',
    prev: 'Cuadro anterior',
    next: 'Cuadro siguiente',
    rollCode: 'dotfn 35',
    framesLabel: 'Elegir cuadro del rollo',
    hint: 'Incliná para reflejar la luz · Deslizá para pasar',
  },
  en: {
    dialogDesc:
      '3D Polaroid print viewer. Tilt to catch the light on the gloss, swipe or use arrow keys to switch frames, and press R to re-develop.',
    developing: 'Developing…',
    developed: 'Developed',
    replay: 'Re-develop',
    close: 'Close',
    prev: 'Previous frame',
    next: 'Next frame',
    rollCode: 'dotfn 35',
    framesLabel: 'Pick a frame on the roll',
    hint: 'Tilt to catch the light · Swipe to switch',
  },
};

const DARKROOM_BTN =
  'inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[var(--darkroom-border)] bg-[var(--darkroom-chrome)] px-3 text-xs font-medium text-[var(--darkroom-ink)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--darkroom-chrome-hov)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

interface DevelopedPhotoDialogProps {
  frameId: string | null;
  getOriginRect?: (id: string) => PolaroidScreenRect | null;
  onSelectFrame: (id: string) => void;
  onClose: () => void;
}

/**
 * Full-viewport 3D Polaroid viewer for #quien.
 * Launches directly out of the clicked 35mm frame on the roll (zoom-in physics),
 * adapts its physical Polaroid format to each photo's real aspect ratio (Polaroid
 * Wide for landscape shots, Polaroid 600 Square for 4A Nico), and zooms smoothly
 * back into the roll when closed.
 */
export function DevelopedPhotoDialog({
  frameId,
  getOriginRect,
  onSelectFrame,
  onClose,
}: DevelopedPhotoDialogProps) {
  const locale = useLocale();
  const t = COPY[locale];
  const frames = localizeFrames(locale);

  const open = frameId !== null;
  const activeIndex = frameId ? frames.findIndex((f) => f.id === frameId) : -1;
  const frame: FilmFrame | null = activeIndex >= 0 ? frames[activeIndex] : null;

  const contentRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<PolaroidHandle | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const getOriginRectRef = useRef(getOriginRect);
  const closingRef = useRef(false);
  const pendingDirRef = useRef<-1 | 0 | 1>(0);

  const [closing, setClosing] = useState(false);
  const [engineMode, setEngineMode] = useState<'loading' | 'webgl' | 'fallback'>('loading');
  const [developing, setDeveloping] = useState(true);
  const [fallbackRun, setFallbackRun] = useState(0);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    getOriginRectRef.current = getOriginRect;
  }, [getOriginRect]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    const handle = handleRef.current;
    const currentId = frames[activeIndexRef.current]?.id;
    const targetRect = currentId ? (getOriginRectRef.current?.(currentId) ?? null) : null;
    const finish = () => {
      closingRef.current = false;
      setClosing(false);
      onClose();
    };
    if (handle) {
      void handle.animateOut(targetRect).then(finish);
    } else {
      window.setTimeout(finish, 200);
    }
  }, [frames, onClose]);

  const handleStep = useCallback(
    (delta: -1 | 1) => {
      const idx = activeIndexRef.current;
      if (idx < 0 || closingRef.current) return;
      playTick();
      const next = (idx + delta + frames.length) % frames.length;
      pendingDirRef.current = delta;
      onSelectFrame(frames[next].id);
    },
    [frames, onSelectFrame],
  );

  const handleJump = useCallback(
    (targetIdx: number) => {
      const idx = activeIndexRef.current;
      if (closingRef.current || targetIdx < 0 || targetIdx >= frames.length) return;
      if (targetIdx === idx) {
        playTick();
        if (handleRef.current) handleRef.current.replayDevelop();
        else setFallbackRun((n) => n + 1);
        return;
      }
      playTick();
      pendingDirRef.current = targetIdx > idx ? 1 : -1;
      onSelectFrame(frames[targetIdx].id);
    },
    [frames, onSelectFrame],
  );

  const handleReplay = useCallback(() => {
    if (closingRef.current) return;
    playTick();
    if (handleRef.current) {
      handleRef.current.replayDevelop();
    } else {
      setFallbackRun((n) => n + 1);
    }
  }, []);

  const swipeCbRef = useRef(handleStep);
  const closeCbRef = useRef(requestClose);
  useEffect(() => {
    swipeCbRef.current = handleStep;
  }, [handleStep]);
  useEffect(() => {
    closeCbRef.current = requestClose;
  }, [requestClose]);

  // Mount & dispose the full-viewport Three.js 3D Polaroid engine
  useEffect(() => {
    if (!open) {
      handleRef.current?.dispose();
      handleRef.current = null;
      return;
    }

    let cancelled = false;
    const startIdx = Math.max(0, activeIndexRef.current);
    const startId = frames[startIdx]?.id;
    const originRect = startId ? (getOriginRectRef.current?.(startId) ?? null) : null;

    const mountTimer = window.setTimeout(() => {
      const host = stageRef.current;
      if (!host || cancelled) return;
      setEngineMode('loading');
      const css = getComputedStyle(document.documentElement);
      const fonts = {
        sans: css.getPropertyValue('--font-sans').trim() || 'system-ui, sans-serif',
        mono: css.getPropertyValue('--font-mono').trim() || 'monospace',
        hand: css.getPropertyValue('--font-hand').trim() || 'cursive',
      };
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      void (async () => {
        try {
          const { createPolaroidStage } = await import(
            '@/components/sections/quien/polaroid-engine'
          );
          if (cancelled) return;
          const handle = await createPolaroidStage(host, {
            frames: frames.map((f) => ({
              id: f.id,
              frame: f.frame,
              caption: f.caption,
              story: f.story,
              src: f.src,
              position: f.printPosition ?? f.position,
              aspect: f.aspect ?? 'landscape',
              credit: f.credit,
              noteLabel: f.note.label,
            })),
            initialIndex: startIdx,
            originRect,
            reducedMotion: reduced,
            fonts,
            onSwipe: (delta) => swipeCbRef.current(delta),
            onDevelopChange: (isDev) => {
              if (!cancelled) setDeveloping(isDev);
            },
            onBackdropClick: () => closeCbRef.current(),
          });
          if (cancelled) {
            handle.dispose();
            return;
          }
          handleRef.current = handle;
          setEngineMode('webgl');
        } catch {
          if (!cancelled) {
            setEngineMode('fallback');
            setDeveloping(false);
          }
        }
      })();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(mountTimer);
      handleRef.current?.dispose();
      handleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Notify live Three.js Polaroid when the selected frame changes
  const prevFrameIndexRef = useRef<number>(-1);
  useEffect(() => {
    if (!open || activeIndex < 0) {
      prevFrameIndexRef.current = -1;
      return;
    }
    if (prevFrameIndexRef.current !== -1 && prevFrameIndexRef.current !== activeIndex) {
      const dir =
        pendingDirRef.current !== 0
          ? pendingDirRef.current
          : activeIndex > prevFrameIndexRef.current
            ? 1
            : -1;
      pendingDirRef.current = 0;
      handleRef.current?.showFrame(activeIndex, dir);
    }
    prevFrameIndexRef.current = activeIndex;
  }, [open, activeIndex]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleStep(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleStep(-1);
      } else if (event.key === 'r' || event.key === 'R') {
        if (!event.metaKey && !event.ctrlKey && !event.altKey) {
          event.preventDefault();
          handleReplay();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, handleStep, handleReplay]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) requestClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          data-closing={closing ? 'true' : 'false'}
          className="darkroom-overlay fixed inset-0 z-[85]"
        />
        <Dialog.Content
          ref={contentRef}
          tabIndex={-1}
          aria-describedby="developed-photo-desc"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            contentRef.current?.focus();
          }}
          onEscapeKeyDown={(event) => {
            event.preventDefault();
            requestClose();
          }}
          className="polaroid-dialog-content fixed inset-0 z-[86] outline-none"
        >
          {frame ? (
            <>
              <Dialog.Title className="sr-only">
                {frame.frame} · {frame.caption}
              </Dialog.Title>
              <Dialog.Description id="developed-photo-desc" className="sr-only">
                {t.dialogDesc}
              </Dialog.Description>

              {/* Full-viewport 3D Three.js Polaroid stage (zero swipe clipping, true roll-to-center zoom) */}
              {engineMode === 'fallback' ? (
                <div
                  onClick={requestClose}
                  className="fixed inset-0 flex items-center justify-center px-4"
                >
                  <figure
                    onClick={(e) => e.stopPropagation()}
                    className={cn(
                      'developed-photo-sheet rounded-[var(--radius-xs)] p-3.5 pb-5',
                      frame.aspect === 'square' ? 'w-[min(360px,100%)]' : 'w-[min(560px,100%)]',
                    )}
                  >
                    <div
                      key={`${frame.id}-${fallbackRun}`}
                      className={cn(
                        'developed-photo-aperture relative w-full overflow-hidden rounded-[2px]',
                        frame.aspect === 'square' ? 'aspect-square' : 'aspect-[3/2]',
                      )}
                    >
                      <Image
                        src={frame.src}
                        alt={frame.alt}
                        fill
                        preload
                        sizes="(max-width: 600px) 92vw, 540px"
                        className="developed-photo-emulsion select-none object-cover"
                        style={{ objectPosition: frame.printPosition ?? frame.position }}
                      />
                      <div
                        aria-hidden="true"
                        className="developed-photo-bath pointer-events-none absolute inset-0"
                      />
                    </div>
                    <figcaption className="mt-3.5 flex items-end justify-between gap-3 px-0.5">
                      <div className="min-w-0 space-y-1">
                        <p className="font-[family-name:var(--font-mono)] text-xs font-semibold tabular-nums text-[var(--print-ink)]">
                          {frame.frame} · {frame.caption}
                        </p>
                        <p className="text-xs leading-[1.45] text-[var(--print-muted)]">
                          {frame.story}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="shrink-0 -rotate-[4deg] font-[family-name:var(--font-hand)] text-2xl font-semibold leading-none text-[var(--print-accent)]"
                      >
                        {frame.note.label}
                      </span>
                    </figcaption>
                  </figure>
                </div>
              ) : (
                <div
                  ref={stageRef}
                  role="img"
                  aria-label={`${frame.frame} · ${frame.caption}. ${frame.alt}`}
                  className={cn(
                    'fixed inset-0 transition-opacity duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                    engineMode === 'webgl' ? 'opacity-100' : 'opacity-0',
                  )}
                />
              )}

              {/* Floating top darkroom bar */}
              <div
                data-closing={closing ? 'true' : 'false'}
                className="darkroom-chrome-bar pointer-events-none fixed inset-x-0 top-5 z-10 flex justify-center px-4 sm:top-7"
              >
                <div className="pointer-events-auto flex w-full max-w-[680px] items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--darkroom-ink)]">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--darkroom-border)] bg-[var(--darkroom-chrome)] px-3 py-1.5 tabular-nums">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-1.5 w-1.5 rounded-full transition-colors duration-[var(--dur-base)]',
                          developing
                            ? 'animate-pulse bg-[var(--darkroom-amber)]'
                            : 'bg-[var(--darkroom-accent)]',
                        )}
                      />
                      <span>{developing ? t.developing : t.developed}</span>
                    </span>
                    <span className="hidden tabular-nums text-[var(--darkroom-muted)] sm:inline">
                      {t.rollCode} · {frame.frame} / 4A
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={handleReplay}
                      aria-label={t.replay}
                      className={DARKROOM_BTN}
                    >
                      <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
                      <span className="hidden sm:inline">{t.replay}</span>
                    </button>
                    <button
                      type="button"
                      onClick={requestClose}
                      aria-label={t.close}
                      className={cn(DARKROOM_BTN, 'w-10 px-0')}
                    >
                      <X size={16} strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Floating bottom roll navigation + tilt/swipe hint */}
              <div
                data-closing={closing ? 'true' : 'false'}
                className="darkroom-chrome-bar pointer-events-none fixed inset-x-0 bottom-5 z-10 flex flex-col items-center gap-2 px-4 sm:bottom-7"
              >
                <div className="pointer-events-auto flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    aria-label={t.prev}
                    className={cn(DARKROOM_BTN, 'w-10 px-0')}
                  >
                    <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
                  </button>

                  <div
                    role="group"
                    aria-label={t.framesLabel}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--darkroom-border)] bg-[var(--darkroom-chrome)] p-1"
                  >
                    {frames.map((item, idx) => {
                      const active = item.id === frame.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          aria-label={`${item.frame} · ${item.caption}`}
                          onClick={() => handleJump(idx)}
                          className={cn(
                            'min-h-8 min-w-10 cursor-pointer rounded-full px-2.5 font-[family-name:var(--font-mono)] text-xs font-medium tabular-nums transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                            active
                              ? 'bg-[var(--print-paper)] text-[var(--print-ink)]'
                              : 'text-[var(--darkroom-muted)] hover:text-[var(--darkroom-ink)]',
                          )}
                        >
                          {item.frame}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    aria-label={t.next}
                    className={cn(DARKROOM_BTN, 'w-10 px-0')}
                  >
                    <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                <p className="font-[family-name:var(--font-mono)] text-xs text-[var(--darkroom-muted)]">
                  {t.hint}
                </p>
              </div>
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
