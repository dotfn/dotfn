'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type Dispatch,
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
import { ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { playClick, playTick } from '@/lib/sound';

export interface DeckProduct {
  id: string;
  name: string;
  subtitle: string;
  metric: string;
  image: string;
  alt: string;
  needsExpand?: boolean;
}

export const DECK_PRODUCTS: DeckProduct[] = [
  {
    id: 'bondimdp',
    name: 'BondiMDP',
    subtitle: 'PWA · Transporte en vivo',
    metric: '21k+ usuarios',
    image: '/assets/bondi-mdp-home.png',
    alt: 'Interfaz real de BondiMDP con mapa y tiempos de arribo en vivo',
  },
  {
    id: 'dotfn-macroblank',
    name: 'dotfn-macroblank',
    subtitle: 'Archivo Editorial 3D',
    metric: '79 releases',
    image: '/assets/macroblank-home.png',
    alt: 'Archivo editorial 3D de dotfn-macroblank con pila de portadas',
  },
  {
    id: 'dotphin',
    name: 'dotphin',
    subtitle: 'macOS Nativa · SwiftUI',
    metric: 'Liquid Glass',
    image: '/assets/dotphin-app.png',
    alt: 'Gestor de archivos nativo dotphin para macOS con paneles divididos',
  },
  {
    id: 'lumus-control',
    name: 'lumus-control',
    subtitle: 'Desktop App · Three.js',
    metric: 'Control local LAN',
    image: '/assets/lumus-control-demo.png',
    alt: 'Interfaz de escritorio de lumus-control para lámparas WiZ',
  },
  {
    id: 'brewmenu',
    name: 'brewmenu',
    subtitle: 'Menu Bar · Swift',
    metric: 'macOS nativo',
    image: '/assets/brewmenu.png',
    alt: 'Aplicación brewmenu de monitoreo Homebrew en la barra de menú de macOS',
    needsExpand: true,
  },
];

const AUTOPLAY_INTERVAL_MS = 5200;
const MANUAL_PAUSE_MS = 10000;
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

const DECK_SPRING = {
  type: 'spring' as const,
  stiffness: 200,
  damping: 26,
  mass: 0.95,
};

const CARD_LIFT_SPRING = {
  type: 'spring' as const,
  stiffness: 320,
  damping: 28,
  mass: 0.72,
};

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
  onActiveIndexChange: Dispatch<SetStateAction<number>>;
  onHoveredIndexChange: Dispatch<SetStateAction<number | null>>;
}

export function HeroProductDeck({
  activeIndex,
  hoveredIndex,
  onActiveIndexChange,
  onHoveredIndexChange,
}: HeroProductDeckProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const compact = useSyncExternalStore(subscribeCompact, getCompact, () => false);

  const [inView, setInView] = useState(true);
  const lastManualAt = useRef(0);
  const dragStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const justSwipedRef = useRef(false);

  // Pointer-driven camera parallax + front-card studio specular sheen
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const sheenX = useMotionValue(32);
  const sheenY = useMotionValue(22);

  const smoothPointerX = useSpring(pointerX, { stiffness: 130, damping: 24, mass: 0.75 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 130, damping: 24, mass: 0.75 });
  const smoothSheenX = useSpring(sheenX, { stiffness: 170, damping: 28 });
  const smoothSheenY = useSpring(sheenY, { stiffness: 170, damping: 28 });

  // Scroll choreography: un-tilts the isometric camera toward flat as it hands off into #proyectos
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const scrollVelocity = useVelocity(scrollYProgress);
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 150, damping: 28, mass: 0.65 });
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 120, damping: 24 });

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

  useEffect(() => {
    if (reducedMotion || !inView || hoveredIndex !== null) return;
    const id = window.setInterval(() => {
      if (performance.now() - lastManualAt.current < MANUAL_PAUSE_MS) return;
      onActiveIndexChange((prev) => (prev + 1) % DECK_PRODUCTS.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [reducedMotion, inView, hoveredIndex, onActiveIndexChange]);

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
        lastManualAt.current = performance.now();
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
      lastManualAt.current = performance.now();
      playClick();
      onActiveIndexChange(idx);
    },
    [onActiveIndexChange],
  );

  const displayIndex = hoveredIndex ?? activeIndex;
  const displayProduct = DECK_PRODUCTS[displayIndex];

  // Diagonal Z-receding fan: calibrated so all 5 real product slabs fit 100% unclipped
  // inside the right column at 1024px, 1280px, 1440px, and 390px mobile with generous margin.
  const xBase = compact ? -12 : -56;
  const yBase = compact ? 22 : 42;
  const xStep = compact ? 12 : 28;
  const yStep = compact ? -13 : -24;
  const zStep = compact ? -46 : -88;

  return (
    <div ref={stageRef} className="relative flex w-full flex-col select-none">
      {/* Unboxed open-canvas 3D perspective stage with horizontal pointer drag/swipe */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDragStart={(event) => event.preventDefault()}
        className="relative h-[264px] w-full cursor-grab touch-pan-y overflow-visible active:cursor-grabbing sm:h-[328px] lg:h-[404px]"
        style={{ perspective: '1850px' }}
      >
        {/* Subtle chromatic bounce-light halo sourced from the active product screen (Hero3DStack-inspired) */}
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
              transition={{ duration: reducedMotion ? 0 : 0.55, ease: 'easeOut' }}
              className="absolute inset-8"
              style={{
                backgroundImage: `url(${displayProduct.image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                filter: 'blur(52px) saturate(1.35)',
              }}
            />
          </AnimatePresence>
        </div>

        {/* Grounded elliptical studio contact shadow directly under the 3D sculpture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[4%] bottom-2 h-12 rounded-full opacity-70 blur-2xl"
          style={{
            background:
              'radial-gradient(ellipse at 42% 50%, color-mix(in oklch, var(--ink-primary) 28%, transparent) 0%, transparent 72%)',
          }}
        />

        {/* Rotated preserve-3d camera rig — flex-centered so motion x/y never collides with CSS translate */}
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
            const scale = 1 - slot * (compact ? 0.055 : 0.055);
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
                transition={reducedMotion ? { duration: 0 } : DECK_SPRING}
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
                className="pointer-events-auto absolute w-[76%] max-w-[320px] sm:max-w-[380px] lg:w-[332px] lg:max-w-none xl:w-[356px]"
              >
                {/* Inner face performs Hero3DStack-style hover lift while outer box keeps hit area steady */}
                <m.button
                  type="button"
                  aria-label={
                    isFront
                      ? `${product.name} (${product.metric}) — ir a Trabajo seleccionado`
                      : `Traer ${product.name} al frente`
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
                  transition={reducedMotion ? { duration: 0 } : CARD_LIFT_SPRING}
                  style={{
                    boxShadow: isHovered
                      ? '0 40px 76px -18px oklch(0 0 0 / 0.44), 0 14px 30px -10px oklch(0 0 0 / 0.24)'
                      : isFront
                        ? '0 30px 60px -16px oklch(0 0 0 / 0.36), 0 10px 24px -8px oklch(0 0 0 / 0.18)'
                        : `0 ${18 - slot * 2}px ${36 - slot * 4}px -14px oklch(0 0 0 / ${(0.24 - slot * 0.03).toFixed(2)})`,
                  }}
                  className={cn(
                    'group relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--surface-raised)] p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]',
                  )}
                >
                  {/* Unobstructed real shipped product UI screenshot */}
                  <Image
                    src={product.image}
                    alt={product.alt}
                    fill
                    priority={i === 0}
                    draggable={false}
                    sizes="(max-width: 640px) 80vw, (max-width: 1024px) 400px, 420px"
                    className="object-cover object-top"
                  />

                  {/* Anodized top-edge precision rim highlight */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/25"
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
}

export function HeroProductDeckCaption({
  activeIndex,
  hoveredIndex,
}: HeroProductDeckCaptionProps) {
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const displayIndex = hoveredIndex ?? activeIndex;
  const displayProduct = DECK_PRODUCTS[displayIndex];

  return (
    <div className="flex min-h-11 items-center justify-between gap-4">
      <button
        type="button"
        onClick={() => navigateToProject(displayProduct)}
        className="group inline-flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-2 text-left lg:min-h-10"
      >
        <span
          className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
          aria-hidden="true"
        />
        <AnimatePresence mode="wait" initial={false}>
          <m.span
            key={displayProduct.id}
            initial={reducedMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: reducedMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-w-0 items-baseline gap-2 truncate"
          >
            <span className="shrink-0 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--ink-primary)] transition-colors duration-[var(--dur-fast)] group-hover:text-[var(--accent-ink)]">
              {displayProduct.name}
            </span>
            <span className="truncate font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              · {displayProduct.metric}
            </span>
          </m.span>
        </AnimatePresence>
        <ArrowDownRight
          size={14}
          aria-hidden="true"
          className="shrink-0 text-[var(--accent-ink)] transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
        />
      </button>

      {/* Whisper-thin 5-segment progress rail */}
      <div aria-hidden="true" className="flex shrink-0 items-center gap-1">
        {DECK_PRODUCTS.map((product, i) => (
          <span
            key={product.id}
            className={cn(
              'h-[2px] w-5 rounded-full transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)]',
              i === displayIndex ? 'bg-[var(--accent-fill)]' : 'bg-[var(--border-strong)]',
            )}
          />
        ))}
      </div>
    </div>
  );
}
