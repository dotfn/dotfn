'use client';

import {
  Component,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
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

/**
 * Proactive WebGL capability probe so browsers/webviews without GPU WebGL never
 * mount Three.js WebGLRenderer, avoiding console errors, dev-overlay issues, and
 * a stuck "CARGANDO…" state.
 */
function probeWebGLSupport(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { powerPreference: 'high-performance' }) ??
      testCanvas.getContext('webgl');
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_lose_context');
    ext?.loseContext();
    return true;
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Architectural 4-layer stack + Signal Emerald ●fn core SVG.
 * Static under SSR & `prefers-reduced-motion: reduce`; subtly interactive (pointer tilt
 * + click impulse wave) when acting as graceful 2D fallback on non-WebGL browsers.
 */
function ArchitecturalWorkshopSvg({
  tilt,
  pulsing,
}: {
  tilt: { x: number; y: number };
  pulsing: boolean;
}) {
  const spread = pulsing ? 10 : 0;
  return (
    <svg
      viewBox="0 0 360 320"
      fill="none"
      aria-hidden="true"
      style={{
        transform:
          tilt.x !== 0 || tilt.y !== 0
            ? `perspective(900px) rotateX(${(-tilt.y * 8).toFixed(2)}deg) rotateY(${(tilt.x * 10).toFixed(2)}deg)`
            : undefined,
      }}
      className="h-full w-full max-w-[360px] select-none transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)]"
    >
      {/* Orbital rings */}
      <g
        style={{ transform: `translateY(${(-spread * 1.4).toFixed(1)}px)` }}
        className="transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)]"
      >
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
      </g>

      {/* Layer 01 — Production */}
      <g
        style={{ transform: `translateY(${(spread * 1.1).toFixed(1)}px)` }}
        className="transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)]"
      >
        <path
          d="M180 264L74 216L180 168L286 216L180 264Z"
          fill="var(--surface-subtle)"
          stroke="var(--border-strong)"
          strokeWidth="1.2"
        />
        <path d="M118 232L152 248" stroke="var(--accent-fill)" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Layer 02 — Code */}
      <g
        style={{ transform: `translateY(${(spread * 0.35).toFixed(1)}px)` }}
        className="transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)]"
      >
        <path
          d="M180 232L74 184L180 136L286 184L180 232Z"
          fill="var(--surface-raised)"
          stroke="var(--border-subtle)"
          strokeWidth="1.2"
        />
      </g>

      {/* Layer 03 — Design */}
      <g
        style={{ transform: `translateY(${(-spread * 0.35).toFixed(1)}px)` }}
        className="transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)]"
      >
        <path
          d="M180 200L74 152L180 104L286 152L180 200Z"
          fill="var(--surface-subtle)"
          stroke="var(--border-subtle)"
          strokeWidth="1.2"
        />
        <path d="M214 176L242 164" stroke="var(--warm-ink)" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Layer 04 — Product */}
      <g
        style={{ transform: `translateY(${(-spread * 1.0).toFixed(1)}px)` }}
        className="transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)]"
      >
        <path
          d="M180 168L74 120L180 72L286 120L180 168Z"
          fill="var(--surface-raised)"
          stroke="var(--accent-border)"
          strokeWidth="1.25"
        />
      </g>

      {/* Signal Emerald ●fn core */}
      <g
        style={{ transform: `translateY(${(-spread * 1.4).toFixed(1)}px)` }}
        className="transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)]"
      >
        <circle cx="210" cy="86" r="18" fill="var(--accent-fill)" />
        <circle cx="204" cy="80" r="5" fill="var(--accent-on-fill)" fillOpacity="0.45" />
      </g>
    </svg>
  );
}

type StageStatus = 'idle' | 'loading' | 'webgl' | 'fallback';

export function HeroWorkshopStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const compact = useSyncExternalStore(subscribeCompact, getCompact, () => false);

  const [status, setStatus] = useState<StageStatus>('idle');
  const [inView, setInView] = useState(true);
  const [impulseToken, setImpulseToken] = useState(0);
  const [svgTilt, setSvgTilt] = useState({ x: 0, y: 0 });
  const [svgPulsing, setSvgPulsing] = useState(false);

  // Probe WebGL support after initial paint so LCP is never blocked AND non-WebGL browsers
  // immediately switch to interactive 2D fallback with zero errors.
  useEffect(() => {
    if (!mounted || reducedMotion) return;
    let cancelled = false;

    const activate = () => {
      if (cancelled) return;
      if (!probeWebGLSupport()) {
        setStatus('fallback');
        return;
      }
      setStatus('loading');
    };

    const idleApi = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (idleApi.requestIdleCallback) {
      const id = idleApi.requestIdleCallback(activate, { timeout: 500 });
      return () => {
        cancelled = true;
        idleApi.cancelIdleCallback?.(id);
      };
    }
    const timer = window.setTimeout(activate, 160);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [mounted, reducedMotion]);

  // Safety timeout: never leave the badge stuck on "CARGANDO…" if WebGL stalls
  useEffect(() => {
    if (status !== 'loading') return;
    const timer = window.setTimeout(() => {
      setStatus((prev) => (prev === 'loading' ? 'fallback' : prev));
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [status]);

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
    if (status !== 'webgl') {
      setSvgPulsing(true);
      window.setTimeout(() => setSvgPulsing(false), 420);
    }
  };

  const handleFallbackPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || status === 'webgl' || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    setSvgTilt({ x, y });
  };

  const handleFallbackPointerLeave = () => {
    if (svgTilt.x !== 0 || svgTilt.y !== 0) setSvgTilt({ x: 0, y: 0 });
  };

  const theme: 'light' | 'dark' = mounted && resolvedTheme === 'dark' ? 'dark' : 'light';
  const shouldRenderWebGL =
    mounted && !reducedMotion && (status === 'loading' || status === 'webgl');
  const webglVisible = shouldRenderWebGL && status === 'webgl';

  const badgeText = reducedMotion
    ? 'ESTÁTICO'
    : status === 'webgl'
      ? 'WEBGL · 3D'
      : status === 'fallback'
        ? 'INTERACTIVO · 2D'
        : 'INICIANDO 3D…';

  return (
    <div
      ref={containerRef}
      className="surface-grid-subtle relative flex h-[280px] w-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] sm:h-[340px] lg:h-[420px]"
    >
      {/* Top calibration bar */}
      <div className="pointer-events-none flex items-center justify-between gap-3 border-b border-[var(--hairline)] bg-[var(--surface-raised)] px-4 py-3 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full bg-[var(--accent-fill)]"
            aria-hidden="true"
          />
          <span>STACK · 01→04</span>
        </span>
        <span className="tabular-nums">{badgeText}</span>
      </div>

      {/* Stage area: architectural SVG sits underneath (zero CLS); WebGL fades over when active */}
      <div
        onClick={triggerImpulse}
        onPointerMove={handleFallbackPointerMove}
        onPointerLeave={handleFallbackPointerLeave}
        className="relative flex flex-1 items-center justify-center overflow-hidden cursor-pointer select-none"
      >
        <div
          className={`flex h-full w-full items-center justify-center p-4 transition-opacity duration-[var(--dur-editorial)] ${
            webglVisible ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <ArchitecturalWorkshopSvg
            tilt={reducedMotion ? { x: 0, y: 0 } : svgTilt}
            pulsing={!reducedMotion && svgPulsing}
          />
        </div>

        {shouldRenderWebGL ? (
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-[var(--dur-editorial)] ${
              webglVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <CanvasErrorBoundary
              fallback={null}
              onError={() => setStatus('fallback')}
            >
              <HeroWorkshopScene
                theme={theme}
                compact={compact}
                active={inView}
                impulseToken={impulseToken}
                onReady={() => setStatus('webgl')}
              />
            </CanvasErrorBoundary>
          </div>
        ) : null}
      </div>

      {/* Bottom interactive hint & keyboard-accessible impulse trigger */}
      <div className="flex items-center justify-between gap-3 border-t border-[var(--hairline)] bg-[var(--surface-raised)] px-4 py-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
        <span className="truncate">Idea → Producción · 4 capas</span>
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
