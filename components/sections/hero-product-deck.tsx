'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type FocusEvent,
  type PointerEvent,
  type SetStateAction,
} from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  m,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { MOTION_DUR, MOTION_EASE, MOTION_SPRING } from '@/lib/motion';
import { playClick, playTick } from '@/lib/sound';
import { useLocale } from '@/components/i18n/locale-provider';
import type { Copy } from '@/lib/i18n/copy';

export interface DeckProduct {
  id: string;
  name: string;
  category: Copy<string>;
  image: string;
  haloImage: string;
  alt: Copy<string>;
  needsExpand?: boolean;
}

export const DECK_PRODUCTS: DeckProduct[] = [
  {
    id: 'bondimdp',
    name: 'BondiMDP',
    category: { es: 'PWA', en: 'PWA' },
    image: '/assets/bondimdp-poster-60.png',
    haloImage: '/assets/halo/bondimdp.webp',
    alt: {
      es: 'Landing real de Bondi MDP con el panel para consultar arribos por línea',
      en: 'The real Bondi MDP landing with the panel to check arrivals by line',
    },
  },
  {
    id: 'dotfn-macroblank',
    name: 'Macroblank',
    category: { es: 'Archivo 3D', en: '3D archive' },
    image: '/assets/macroblank-poster-60.png',
    haloImage: '/assets/halo/dotfn-macroblank.webp',
    alt: {
      es: 'Archivo editorial 3D de Macroblank con pila de portadas',
      en: 'Macroblank 3D editorial archive with a stack of covers',
    },
  },
  {
    id: 'dotphin',
    name: 'dotphin',
    category: { es: 'macOS', en: 'macOS' },
    image: '/assets/dotphin-app.png',
    haloImage: '/assets/halo/dotphin.webp',
    alt: {
      es: 'Gestor de archivos nativo dotphin para macOS con paneles divididos',
      en: 'dotphin, a native macOS file manager with split panes',
    },
  },
  {
    id: 'lumus-control',
    name: 'lumus-control',
    category: { es: 'Desktop 3D', en: 'Desktop 3D' },
    image: '/assets/lumus-control-poster-60.png',
    haloImage: '/assets/halo/lumus-control.webp',
    alt: {
      es: 'Landing de Lumus Control con la ventana de la app en modo demo y una habitación 3D',
      en: 'Lumus Control landing with the app window in demo mode and a 3D room',
    },
  },
  {
    id: 'brewmenu',
    name: 'brewmenu',
    category: { es: 'Menu Bar', en: 'Menu bar' },
    image: '/assets/brewmenu-poster-60.png',
    haloImage: '/assets/halo/brewmenu.webp',
    alt: {
      es: 'Landing de BrewMenu con el popover de la barra de menú y sus actualizaciones de Homebrew',
      en: 'BrewMenu landing with the menu bar popover and its Homebrew updates',
    },
    needsExpand: true,
  },
];

const DECK_COPY = {
  es: {
    viewInWork: (name: string, category: string) => `${name} (${category}) · ver en Trabajo`,
    bringFront: (name: string) => `Traer ${name} al frente`,
    selectFeatured: 'Seleccionar proyecto destacado',
    show: (name: string) => `Mostrar ${name}`,
  },
  en: {
    viewInWork: (name: string, category: string) => `${name} (${category}) · see it in Work`,
    bringFront: (name: string) => `Bring ${name} to the front`,
    selectFeatured: 'Select featured project',
    show: (name: string) => `Show ${name}`,
  },
};

const AUTOPLAY_INTERVAL_MS = 5200;
const SWIPE_THRESHOLD_PX = 36;

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function subscribeCompact(cb: () => void) {
  const mq = window.matchMedia('(max-width: 1023px)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getCompact() {
  return window.matchMedia('(max-width: 1023px)').matches;
}

export function navigateToProject(product: DeckProduct) {
  playClick();
  if (product.needsExpand) {
    window.dispatchEvent(
      new CustomEvent('dotfn:focus-project', { detail: { id: product.id } }),
    );
  }
  const scrollTarget = () => {
    const el =
      document.getElementById(`project-${product.id}`) ??
      document.getElementById('trabajo') ??
      document.getElementById('proyectos');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
  if (product.needsExpand) {
    window.setTimeout(scrollTarget, 120);
  } else {
    scrollTarget();
  }
}

export interface HeroProductDeckProps {
  activeIndex: number;
  hoveredIndex: number | null;
  focusWithin: boolean;
  onActiveIndexChange: Dispatch<SetStateAction<number>>;
  onHoveredIndexChange: Dispatch<SetStateAction<number | null>>;
  onFocusWithinChange: Dispatch<SetStateAction<boolean>>;
}

export function HeroProductDeck({
  activeIndex,
  hoveredIndex,
  focusWithin,
  onActiveIndexChange,
  onHoveredIndexChange,
  onFocusWithinChange,
}: HeroProductDeckProps) {
  const locale = useLocale();
  const t = DECK_COPY[locale];
  const stageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const compact = useSyncExternalStore(subscribeCompact, getCompact, () => false);

  const [inView, setInView] = useState(true);
  const dragStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const justSwipedRef = useRef(false);

  // Pointer-driven camera parallax + front-card studio specular sheen
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const sheenX = useMotionValue(32);
  const sheenY = useMotionValue(22);

  const smoothPointerX = useSpring(pointerX, MOTION_SPRING.drift);
  const smoothPointerY = useSpring(pointerY, MOTION_SPRING.drift);
  const smoothSheenX = useSpring(sheenX, MOTION_SPRING.drift);
  const smoothSheenY = useSpring(sheenY, MOTION_SPRING.drift);

  // Scroll choreography: un-tilts the isometric camera toward flat as it hands off into #trabajo
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const scrollVelocity = useVelocity(scrollYProgress);
  const smoothScroll = useSpring(scrollYProgress, MOTION_SPRING.drift);
  const smoothVelocity = useSpring(scrollVelocity, MOTION_SPRING.drift);

  // Architectural gallery angle inspired by Hero3DStack (macroblank) + dotphin [perspective:1800px]
  const baseRotX = compact ? -5 : -10;
  const baseRotY = compact ? -14 : -24;
  const baseRotZ = compact ? -0.5 : -1.5;

  const cameraTransform = useTransform(
    [smoothPointerX, smoothPointerY, smoothScroll, smoothVelocity],
    ([px, py, sc, vel]: number[]) => {
      if (reducedMotion) {
        return `rotateX(${baseRotX}deg) rotateY(${baseRotY}deg) rotateZ(${baseRotZ}deg)`;
      }
      const velocityPitch = Math.max(-3.5, Math.min(3.5, vel * 1.6));
      const rx = baseRotX * (1 - sc * 0.72) + py * (compact ? 3 : 7) + velocityPitch;
      const ry = baseRotY * (1 - sc * 0.68) + px * (compact ? 4 : 9);
      const rz = baseRotZ * (1 - sc * 0.85);
      const liftY = -sc * (compact ? 10 : 24);
      return `translateY(${liftY.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
    },
  );

  const specularBg = useMotionTemplate`radial-gradient(440px circle at ${smoothSheenX}% ${smoothSheenY}%, oklch(1 0 0 / 0.24), oklch(1 0 0 / 0.05) 36%, transparent 70%)`;

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const autoplayStopped = reducedMotion || !inView || hoveredIndex !== null || focusWithin;

  useEffect(() => {
    if (autoplayStopped) return;
    const id = window.setTimeout(() => {
      onActiveIndexChange((prev) => (prev + 1) % DECK_PRODUCTS.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [autoplayStopped, activeIndex, onActiveIndexChange]);

  const handleFocusCapture = useCallback(() => {
    onFocusWithinChange(true);
  }, [onFocusWithinChange]);

  const handleBlurCapture = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        onFocusWithinChange(false);
      }
    },
    [onFocusWithinChange],
  );

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || event.pointerType !== 'mouse') return;
      const rect = event.currentTarget.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      pointerX.set(nx);
      pointerY.set(ny);
      sheenX.set(((event.clientX - rect.left) / rect.width) * 100);
      sheenY.set(((event.clientY - rect.top) / rect.height) * 100);
    },
    [pointerX, pointerY, reducedMotion, sheenX, sheenY],
  );

  const handlePointerLeave = useCallback(() => {
    pointerX.set(0);
    pointerY.set(0);
    sheenX.set(32);
    sheenY.set(22);
    onHoveredIndexChange(null);
  }, [onHoveredIndexChange, pointerX, pointerY, sheenX, sheenY]);

  const handlePointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    justSwipedRef.current = false;
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId,
    };
  }, []);

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const start = dragStartRef.current;
      if (!start || start.pointerId !== event.pointerId) return;
      dragStartRef.current = null;

      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;

      if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
        justSwipedRef.current = true;
        playClick();
        const delta = dx < 0 ? 1 : -1;
        onActiveIndexChange((prev) => (prev + delta + DECK_PRODUCTS.length) % DECK_PRODUCTS.length);
        onHoveredIndexChange(null);
        window.setTimeout(() => {
          justSwipedRef.current = false;
        }, 160);
      }
    },
    [onActiveIndexChange, onHoveredIndexChange],
  );

  const handlePointerCancel = useCallback(() => {
    dragStartRef.current = null;
  }, []);

  const selectIndex = useCallback(
    (idx: number) => {
      playClick();
      onActiveIndexChange(idx);
    },
    [onActiveIndexChange],
  );

  const displayIndex = hoveredIndex ?? activeIndex;
  const displayProduct = DECK_PRODUCTS[displayIndex];

  // Diagonal Z-receding fan calibrated to clear the 7-col H1 and stay inside the 1160px container
  const xBase = compact ? -12 : -36;
  const yBase = compact ? 18 : 38;
  const xStep = compact ? 12 : 20;
  const yStep = compact ? -11 : -22;
  const zStep = compact ? -46 : -88;

  return (
    <div
      ref={stageRef}
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      className="relative flex w-full flex-col select-none"
    >
      {/* Unboxed open-canvas 3D perspective stage with horizontal pointer drag/swipe */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDragStart={(event) => event.preventDefault()}
        className="relative h-[224px] w-full cursor-grab touch-pan-y overflow-visible active:cursor-grabbing sm:h-[328px] lg:h-[404px] lg:pr-4"
        style={{ perspective: '1850px' }}
      >
        {/* Subtle workshop architectural grid backdrop faded softly at stage edges */}
        <div
          aria-hidden="true"
          className="surface-grid-subtle pointer-events-none absolute inset-0 overflow-hidden rounded-[var(--radius-md)]"
          style={{
            maskImage: 'radial-gradient(ellipse 72% 72% at 50% 50%, black 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 72% 72% at 50% 50%, black 35%, transparent 100%)',
          }}
        />

        {/* Subtle chromatic bounce-light halo using 48x30 pre-blurred WebP assets (zero raw PNG requests, never steals LCP) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[-12%] overflow-hidden"
          style={{
            maskImage: 'radial-gradient(closest-side, black 22%, transparent 74%)',
            WebkitMaskImage: 'radial-gradient(closest-side, black 22%, transparent 74%)',
          }}
        >
          <AnimatePresence mode="sync">
            <m.div
              key={displayProduct.id}
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 0.22 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0 : MOTION_DUR.editorial,
                ease: MOTION_EASE.out,
              }}
              className="absolute inset-8"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displayProduct.haloImage}
                alt=""
                width={48}
                height={30}
                aria-hidden="true"
                decoding="async"
                className="h-full w-full object-cover"
                style={{ filter: 'blur(52px) saturate(1.35)' }}
              />
            </m.div>
          </AnimatePresence>
        </div>

        {/* Grounded elliptical studio contact shadow directly under the 3D sculpture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[4%] bottom-2 h-6 rounded-full opacity-50 blur-xl"
          style={{
            background:
              'radial-gradient(ellipse 38% 50% at 45% 50%, color-mix(in oklch, var(--ink-primary) 26%, transparent) 0%, transparent 72%)',
          }}
        />

        {/* Rotated preserve-3d camera rig: flex-centered so motion x/y never collides with CSS translate */}
        <m.div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{
            transformStyle: 'preserve-3d',
            transform: cameraTransform,
          }}
        >
          {DECK_PRODUCTS.map((product, i) => {
            const total = DECK_PRODUCTS.length;
            const slot = (i - activeIndex + total) % total; // 0 = front, 4 = farthest back
            const isFront = slot === 0;
            const isHovered = hoveredIndex === i;

            // Gentle parting when inspecting a deeper card in the 3D stack
            const hoveredSlot =
              hoveredIndex !== null ? (hoveredIndex - activeIndex + total) % total : null;
            const partOffset =
              hoveredSlot !== null && hoveredSlot > 0 && slot < hoveredSlot ? 18 : 0;

            const tx = xBase + slot * xStep - partOffset;
            const ty = yBase + slot * yStep + partOffset * 0.45;
            const tz = 100 + slot * zStep + (isHovered && !isFront ? 28 : 0);
            const scale = 1 - slot * 0.055;
            const cardRotY = -slot * (compact ? 1.5 : 2.2);

            // Progressive depth shade veil on rear planes (clears completely on hover)
            const shadeOpacity = isFront || isHovered ? 0 : Math.min(0.36, slot * 0.095);

            return (
              <m.div
                key={product.id}
                initial={false}
                animate={{
                  x: tx,
                  y: ty,
                  z: tz,
                  scale,
                  rotateY: cardRotY,
                }}
                transition={reducedMotion ? { duration: 0 } : MOTION_SPRING.lift}
                style={{
                  zIndex: total - slot + (isHovered ? 12 : 0),
                  transformStyle: 'preserve-3d',
                }}
                onMouseEnter={() => {
                  if (!reducedMotion && !isFront) playTick();
                  onHoveredIndexChange(i);
                }}
                onMouseLeave={() => {
                  onHoveredIndexChange((curr) => (curr === i ? null : curr));
                }}
                className="pointer-events-auto absolute w-[76%] max-w-[320px] sm:max-w-[380px] lg:w-[308px] lg:max-w-none xl:w-[332px]"
              >
                {/* Inner face performs Hero3DStack-style hover lift while outer box keeps hit area steady */}
                <m.button
                  type="button"
                  tabIndex={-1}
                  aria-label={
                    isFront
                      ? t.viewInWork(product.name, product.category[locale])
                      : t.bringFront(product.name)
                  }
                  onClick={() => {
                    if (justSwipedRef.current) {
                      justSwipedRef.current = false;
                      return;
                    }
                    if (isFront) {
                      navigateToProject(product);
                    } else {
                      selectIndex(i);
                    }
                  }}
                  animate={{
                    y: reducedMotion ? 0 : isHovered ? (isFront ? -8 : -38) : 0,
                  }}
                  transition={reducedMotion ? { duration: 0 } : MOTION_SPRING.lift}
                  style={{
                    boxShadow: isHovered
                      ? '0 40px 76px -18px oklch(0.2 0.012 75 / 0.44), 0 14px 30px -10px oklch(0.2 0.012 75 / 0.24)'
                      : isFront
                        ? '0 30px 60px -16px oklch(0.2 0.012 75 / 0.36), 0 10px 24px -8px oklch(0.2 0.012 75 / 0.18)'
                        : `0 ${18 - slot * 2}px ${36 - slot * 4}px -14px oklch(0.2 0.012 75 / ${(0.24 - slot * 0.03).toFixed(2)})`,
                  }}
                  className={cn(
                    'group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--surface-raised)] p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]',
                  )}
                >
                  {/* Unobstructed real shipped product UI screenshot */}
                  <Image
                    src={product.image}
                    alt={product.alt[locale]}
                    fill
                    priority={i === 0}
                    draggable={false}
                    sizes="(max-width: 640px) 80vw, (max-width: 1024px) 400px, 420px"
                    className="object-cover object-top"
                  />

                  {/* Anodized top-edge precision rim highlight */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/15"
                  />

                  {/* Dynamic pointer-tracked studio specular sheen on front / hovered slab */}
                  {!reducedMotion && (isFront || isHovered) ? (
                    <m.span
                      aria-hidden="true"
                      style={{ backgroundImage: specularBg }}
                      className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-[var(--dur-base)]"
                    />
                  ) : null}

                  {/* Atmospheric depth recession veil on rear slabs (vanishes on hover) */}
                  <span
                    aria-hidden="true"
                    style={{ opacity: shadeOpacity }}
                    className="pointer-events-none absolute inset-0 bg-[oklch(0.12_0.008_75)] transition-opacity duration-[var(--dur-base)] ease-[var(--ease-out)]"
                  />
                </m.button>
              </m.div>
            );
          })}
        </m.div>
      </div>
    </div>
  );
}

export interface HeroProductDeckCaptionProps {
  activeIndex: number;
  hoveredIndex: number | null;
  focusWithin: boolean;
  onSelectIndex: (index: number) => void;
  onHoveredIndexChange: Dispatch<SetStateAction<number | null>>;
  onFocusWithinChange?: Dispatch<SetStateAction<boolean>>;
}

export function HeroProductDeckCaption({
  activeIndex,
  hoveredIndex,
  focusWithin,
  onSelectIndex,
  onHoveredIndexChange,
  onFocusWithinChange,
}: HeroProductDeckCaptionProps) {
  const locale = useLocale();
  const t = DECK_COPY[locale];
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const displayIndex = hoveredIndex ?? activeIndex;
  const displayProduct = DECK_PRODUCTS[displayIndex];
  const isStaticProgress = reducedMotion || hoveredIndex !== null || focusWithin;
  const displayNumber = String(displayIndex + 1).padStart(2, '0');
  const totalNumber = String(DECK_PRODUCTS.length).padStart(2, '0');

  const handleFocusCapture = useCallback(() => {
    onFocusWithinChange?.(true);
  }, [onFocusWithinChange]);

  const handleBlurCapture = useCallback(
    (event: FocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        onFocusWithinChange?.(false);
      }
    },
    [onFocusWithinChange],
  );

  return (
    <div
      onFocusCapture={handleFocusCapture}
      onBlurCapture={handleBlurCapture}
      className="flex min-h-11 flex-col items-start gap-2 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-between sm:gap-4"
    >
      <button
        type="button"
        onClick={() => navigateToProject(displayProduct)}
        className="group -ml-3 inline-flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-full px-3 text-left transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--surface-subtle)] lg:min-h-9"
      >
        <span className="font-mono text-xs font-medium tabular-nums text-[var(--ink-muted)]">
          {displayNumber}/{totalNumber}
        </span>
        <span aria-hidden="true" className="h-3 w-px shrink-0 bg-[var(--border-strong)]" />
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={displayProduct.id}
            initial={reducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: reducedMotion ? 0 : MOTION_DUR.micro, ease: MOTION_EASE.out }}
            className="flex items-baseline gap-1 whitespace-nowrap"
          >
            <span className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--ink-primary)] transition-colors duration-[var(--dur-micro)] group-hover:text-[var(--accent-ink)]">
              {displayProduct.name}
            </span>
            <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
              · {displayProduct.category[locale]}
            </span>
          </m.span>
        </AnimatePresence>
        <ArrowDown
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
          className="shrink-0 text-[var(--accent-ink)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
        />
      </button>

      {/* Morphing pill progress rail (WAI-ARIA roving tabindex, hover-to-peek, >= 3:1 WCAG 1.4.11) */}
      <div
        role="tablist"
        aria-label={t.selectFeatured}
        className="-ml-2 flex shrink-0 items-center gap-0 sm:ml-0"
      >
        {DECK_PRODUCTS.map((product, i) => {
          const isActive = i === activeIndex;
          const isHovered = hoveredIndex === i;
          return (
            <button
              key={product.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              aria-label={t.show(product.name)}
              onMouseEnter={() => {
                if (!reducedMotion && !isActive) playTick();
                onHoveredIndexChange(i);
              }}
              onMouseLeave={() => {
                onHoveredIndexChange((curr) => (curr === i ? null : curr));
              }}
              onClick={() => {
                playClick();
                onSelectIndex(i);
              }}
              onKeyDown={(event) => {
                const total = DECK_PRODUCTS.length;
                let next: number | null = null;
                if (event.key === 'ArrowRight') next = (i + 1) % total;
                else if (event.key === 'ArrowLeft') next = (i - 1 + total) % total;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = total - 1;
                if (next !== null) {
                  event.preventDefault();
                  playClick();
                  onSelectIndex(next);
                  const tabs =
                    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                      '[role="tab"]',
                    );
                  tabs?.[next]?.focus();
                }
              }}
              className={cn(
                'group relative inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full bg-transparent p-0 lg:h-9 lg:min-h-9 lg:min-w-6',
                isActive && 'lg:px-1',
              )}
            >
              <m.span
                aria-hidden="true"
                initial={false}
                animate={{
                  width: isActive ? 32 : 6,
                  scale: !isActive && isHovered ? 1.35 : 1,
                }}
                transition={reducedMotion ? { duration: 0 } : MOTION_SPRING.snap}
                className={cn(
                  'relative block h-1.5 overflow-hidden rounded-full transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                  isActive
                    ? 'bg-[color-mix(in_oklch,var(--border-control)_38%,transparent)] ring-1 ring-inset ring-[var(--border-control)]'
                    : isHovered
                      ? 'bg-[var(--accent-ink)]'
                      : 'bg-[var(--border-control)] group-hover:bg-[var(--ink-secondary)]',
                )}
              >
                {isActive ? (
                  isStaticProgress ? (
                    <m.span
                      key={`rest-${product.id}`}
                      initial={false}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: reducedMotion ? 0 : MOTION_DUR.micro,
                        ease: MOTION_EASE.out,
                      }}
                      className="block h-full w-full origin-left rounded-full bg-[var(--accent-fill)]"
                    />
                  ) : (
                    <m.span
                      key={`run-${product.id}-${activeIndex}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: AUTOPLAY_INTERVAL_MS / 1000, ease: 'linear' }}
                      className="block h-full w-full origin-left rounded-full bg-[var(--accent-fill)]"
                    />
                  )
                ) : null}
              </m.span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
