'use client';

import {
  Component,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import { Sparkles } from 'lucide-react';
import { playClick } from '@/lib/sound';

const HeroWorkshopScene = dynamic(() => import('./hero-workshop-scene'), {
  ssr: false,
});

const emptySubscribe = () => () => {};

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function subscribeCompact(cb: () => void) {
  const mq = window.matchMedia('(max-width: 767px)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getCompact() {
  return window.matchMedia('(max-width: 767px)').matches;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // WebGL unavailable or context lost — static SVG fallback stays mounted cleanly.
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Refined static architectural fallback representing the exact same 4-layer product stack
 * and Signal Emerald ●fn core. Rendered during SSR, before WebGL mounts, and permanently
 * under `prefers-reduced-motion: reduce` (zero layout shift).
 */
function StaticWorkshopFallback() {
  return (
    <svg
      viewBox="0 0 360 320"
      fill="none"
      aria-hidden="true"
      className="h-full w-full max-w-[360px] select-none"
    >
      {/* Orbital rings */}
      <ellipse
        cx="210"
        cy="86"
        rx="66"
        ry="24"
        transform="rotate(-18 210 86)"
        stroke="var(--accent-border)"
        strokeWidth="1.25"
        strokeDasharray="4 4"
      />
      <ellipse
        cx="210"
        cy="86"
        rx="46"
        ry="18"
        transform="rotate(24 210 86)"
        stroke="var(--border-strong)"
        strokeWidth="1"
      />

      {/* Layer 01 — Production */}
      <path
        d="M180 264L74 216L180 168L286 216L180 264Z"
        fill="var(--surface-subtle)"
        stroke="var(--border-strong)"
        strokeWidth="1.2"
      />
      <path d="M118 232L152 248" stroke="var(--accent-fill)" strokeWidth="3" strokeLinecap="round" />

      {/* Layer 02 — Code */}
      <path
        d="M180 232L74 184L180 136L286 184L180 232Z"
        fill="var(--surface-raised)"
        stroke="var(--border-subtle)"
        strokeWidth="1.2"
      />

      {/* Layer 03 — Design */}
      <path
        d="M180 200L74 152L180 104L286 152L180 200Z"
        fill="var(--surface-subtle)"
        stroke="var(--border-subtle)"
        strokeWidth="1.2"
      />
      <path d="M214 176L242 164" stroke="var(--warm-ink)" strokeWidth="3" strokeLinecap="round" />

      {/* Layer 04 — Product */}
      <path
        d="M180 168L74 120L180 72L286 120L180 168Z"
        fill="var(--surface-raised)"
        stroke="var(--accent-border)"
        strokeWidth="1.25"
      />

      {/* Signal Emerald ●fn core */}
      <circle cx="210" cy="86" r="18" fill="var(--accent-fill)" />
      <circle cx="204" cy="80" r="5" fill="var(--accent-on-fill)" fillOpacity="0.45" />
    </svg>
  );
}

export function HeroWorkshopStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const compact = useSyncExternalStore(subscribeCompact, getCompact, () => false);

  const [readyToMountWebGL, setReadyToMountWebGL] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [inView, setInView] = useState(true);
  const [impulseToken, setImpulseToken] = useState(0);

  // Defer WebGL chunk & context startup until after initial paint so hero H1 LCP is never blocked
  useEffect(() => {
    if (!mounted || reducedMotion) return;
    let cancelled = false;
    const activate = () => {
      if (!cancelled) setReadyToMountWebGL(true);
    };
    const idleApi = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (idleApi.requestIdleCallback) {
      const id = idleApi.requestIdleCallback(activate, { timeout: 600 });
      return () => {
        cancelled = true;
        idleApi.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(activate, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [mounted, reducedMotion]);

  // Pause 3D render loop completely once the Hero leaves the viewport
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const triggerImpulse = () => {
    if (reducedMotion) return;
    playClick();
    setImpulseToken((n) => n + 1);
  };

  const theme: 'light' | 'dark' = mounted && resolvedTheme === 'dark' ? 'dark' : 'light';
  const showWebGL = mounted && !reducedMotion && readyToMountWebGL;

  return (
    <div
      ref={containerRef}
      className="relative flex h-[280px] w-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] sm:h-[340px] lg:h-[420px]"
    >
      {/* Top calibration bar */}
      <div className="pointer-events-none flex items-center justify-between gap-3 border-b border-[var(--hairline)] px-4 py-3 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full bg-[var(--accent-fill)]"
            aria-hidden="true"
          />
          <span>STACK · 01→04</span>
        </span>
        <span className="tabular-nums">
          {reducedMotion ? 'ESTÁTICO' : canvasReady ? 'WEBGL · 3D' : 'CARGANDO…'}
        </span>
      </div>

      {/* Stage area: static SVG sits underneath with zero CLS; WebGL fades over smoothly once ready */}
      <div
        onClick={triggerImpulse}
        className="relative flex flex-1 items-center justify-center overflow-hidden cursor-pointer select-none"
      >
        <div
          className={`flex h-full w-full items-center justify-center p-4 transition-opacity duration-[var(--dur-editorial)] ${
            showWebGL && canvasReady ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <StaticWorkshopFallback />
        </div>

        {showWebGL ? (
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-[var(--dur-editorial)] ${
              canvasReady ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <CanvasErrorBoundary fallback={null}>
              <HeroWorkshopScene
                theme={theme}
                compact={compact}
                active={inView}
                impulseToken={impulseToken}
                onReady={() => setCanvasReady(true)}
              />
            </CanvasErrorBoundary>
          </div>
        ) : null}
      </div>

      {/* Bottom interactive hint & keyboard-accessible impulse trigger */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--hairline)] px-4 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
        <span className="truncate">De la idea a producción · 4 capas</span>
        {!reducedMotion ? (
          <button
            type="button"
            onClick={triggerImpulse}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-canvas)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer transition-[border-color,color,transform] duration-[var(--dur-fast)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.96] lg:min-h-8"
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>Impulsar</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
