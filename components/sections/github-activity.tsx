'use client';

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Activity, Database, LoaderCircle } from 'lucide-react';
import { GithubIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { SectionHeader } from '@/components/ui/section-header';
import { cn } from '@/lib/cn';
import type { Locale } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';

const WEEK_DAYS = 7;
const COMPACT_WEEKS_COUNT = 26;
/**
 * The load runs once, when the heatmap is on screen: a game-style loading bar sweeps the
 * grid week by week, each settled week pops in with its real level, the counter races to
 * the real total and a short flash marks 100%. Then the grid stays still.
 */
const LOAD_DURATION_MS = 2800;
const LOAD_DURATION_COMPACT_MS = 2600;
/** How often the not-yet-settled cells reshuffle their random level. */
const SCAN_TICK_MS = 55;
/** Width of the bright, flickering band right behind the scan head, in weeks (the
 * 26-week phone grid gets a narrower band so the head still reads as a line). */
const HEAD_BAND_WEEKS = 2.5;
const HEAD_BAND_WEEKS_COMPACT = 1.25;
/** Short beat after the grid is in view, so the load starts once it has settled. */
const SCAN_START_DELAY_MS = 220;
/**
 * Share of the grid that must be on screen (below the fixed header) for the load to start
 * or keep going. Scrolling away mid-load pauses it; coming back resumes it, so a visitor
 * always sees the stages in order instead of a load that ran while they looked elsewhere.
 */
const LOAD_VISIBLE_RATIO = 0.85;
/** How long the "100%" beat holds before the chip shows the data source again. */
const COMPLETE_HOLD_MS = 650;
/**
 * Loading-bar pacing: fast bursts with short stalls, like a game pulling assets.
 * Pairs of [time, progress], both 0..1, eased inside each segment.
 */
const LOAD_CURVE: [number, number][] = [
  [0, 0],
  [0.16, 0.24],
  [0.26, 0.28],
  [0.5, 0.61],
  [0.58, 0.64],
  [0.8, 0.9],
  [0.9, 0.95],
  [1, 1],
];
const MONTH_NAMES: Record<Locale, string[]> = {
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const GH_COPY = {
  es: {
    intl: 'es-AR',
    scanning: 'Cargando',
    loading: 'Cargando…',
    live: 'En vivo',
    snapshot: 'Snapshot',
    empty: 'Sin datos',
    compactRange: 'últimas 26 semanas',
    fullRange: 'en el último año',
    loadingLabel: 'Cargando historial de contribuciones',
    unavailable: 'Actividad temporalmente no disponible. Podés verla directo en',
    noLocal: 'Sin registros locales disponibles',
    contributions: 'contribuciones',
    days: ['Dom', 'Mar', 'Jue', 'Sáb'],
    analyzing: 'Analizando actividad…',
    dayTitle: (count: number, date: string) => `${count} contribuciones el ${date}`,
    fetching: 'Obteniendo historial…',
    night: 'Commits nocturnos',
    less: 'Menos',
    more: 'Más',
    title: 'Ritmo de ejecución diario',
  },
  en: {
    intl: 'en-US',
    scanning: 'Loading',
    loading: 'Loading…',
    live: 'Live',
    snapshot: 'Snapshot',
    empty: 'No data',
    compactRange: 'last 26 weeks',
    fullRange: 'in the last year',
    loadingLabel: 'Loading contribution history',
    unavailable: 'Activity is temporarily unavailable. You can see it directly at',
    noLocal: 'No local records available',
    contributions: 'contributions',
    days: ['Sun', 'Tue', 'Thu', 'Sat'],
    analyzing: 'Analyzing activity…',
    dayTitle: (count: number, date: string) => `${count} contributions on ${date}`,
    fetching: 'Fetching history…',
    night: 'Night commits',
    less: 'Less',
    more: 'More',
    title: 'Daily execution rhythm',
  },
};

interface DateCell {
  dateStr: string;
  dateObj: Date;
  count: number;
  level: number;
}

interface Week {
  days: DateCell[];
  monthLabel?: string;
}

interface ContributionPoint {
  date: string;
  count: number;
}

interface GitHubResponse {
  source?: 'live' | 'snapshot' | 'empty';
  simulated?: boolean;
  generatedAt?: string | null;
  totalContributions?: number;
  contributions?: ContributionPoint[];
}

function mapCountToLevel(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function buildWeeksFromContributions(items: ContributionPoint[]): Week[] {
  const valid = items
    .filter((item) => typeof item?.date === 'string' && typeof item?.count === 'number')
    .sort((a, b) => a.date.localeCompare(b.date));

  if (!valid.length) return [];

  const cells: DateCell[] = valid.map((item) => {
    const dateObj = new Date(`${item.date}T12:00:00`);
    const count = Math.max(0, Math.floor(item.count));
    return {
      dateStr: item.date,
      dateObj,
      count,
      level: mapCountToLevel(count),
    };
  });

  const firstDayOfWeek = cells[0].dateObj.getDay();
  if (firstDayOfWeek > 0) {
    const padded: DateCell[] = [];
    for (let offset = firstDayOfWeek; offset > 0; offset -= 1) {
      const d = new Date(cells[0].dateObj);
      d.setDate(d.getDate() - offset);
      padded.push({
        dateStr: d.toISOString().slice(0, 10),
        dateObj: d,
        count: 0,
        level: 0,
      });
    }
    cells.unshift(...padded);
  }

  const weeks: Week[] = [];
  for (let i = 0; i < cells.length; i += WEEK_DAYS) {
    weeks.push({ days: cells.slice(i, i + WEEK_DAYS) });
  }
  return weeks;
}

function annotateMonthLabels(weeks: Week[], locale: Locale): Week[] {
  let lastMonth = -1;
  let lastLabeledWeek = -4;
  const maxLabelIndex = weeks.length - 4;

  return weeks.map((week, index) => {
    const firstDay = week.days[0];
    if (!firstDay) return { days: week.days };
    const month = firstDay.dateObj.getMonth();
    let monthLabel: string | undefined;
    if (month !== lastMonth) {
      if (index - lastLabeledWeek >= 4 && index <= maxLabelIndex) {
        monthLabel = MONTH_NAMES[locale][month];
        lastLabeledWeek = index;
      }
      lastMonth = month;
    }
    return { days: week.days, monthLabel };
  });
}

function scanRandom(wIdx: number, dIdx: number, tick: number): number {
  const seed = Math.sin(wIdx * 12.9898 + dIdx * 78.233 + tick * 45.19) * 43758.5453;
  return seed - Math.floor(seed);
}

/** Bright, busy levels for the band right behind the scan head. */
function headShimmerLevel(wIdx: number, dIdx: number, tick: number): number {
  const r = scanRandom(wIdx, dIdx, tick);
  if (r < 0.2) return 1;
  if (r < 0.45) return 2;
  if (r < 0.75) return 3;
  return 4;
}

/** Sparse, low levels for the weeks still waiting to load. */
function pendingShimmerLevel(wIdx: number, dIdx: number, tick: number): number {
  const r = scanRandom(wIdx, dIdx, tick);
  if (r < 0.62) return 0;
  if (r < 0.88) return 1;
  return 2;
}

function loadProgress(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  for (let i = 1; i < LOAD_CURVE.length; i++) {
    const [t1, p1] = LOAD_CURVE[i];
    if (t <= t1) {
      const [t0, p0] = LOAD_CURVE[i - 1];
      const k = (t - t0) / (t1 - t0);
      const eased = k * k * (3 - 2 * k);
      return p0 + (p1 - p0) * eased;
    }
  }
  return 1;
}

function subscribeNarrowViewport(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(max-width: 639px)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getNarrowViewportSnapshot() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(max-width: 639px)').matches;
}

function getNarrowViewportServerSnapshot() {
  return false;
}

export interface GitHubActivityProps {
  variant?: 'default' | 'tile' | 'embedded';
}

// Memoized: it lives inside <Focus>, whose scroll-driven phase/step state would otherwise
// re-render all ~370 heatmap cells on every change.
export const GitHubActivity = memo(function GitHubActivity({
  variant = 'default',
}: GitHubActivityProps = {}) {
  const locale = useLocale();
  const t = GH_COPY[locale];
  const cardRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'live' | 'snapshot' | 'empty'>('loading');
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [scanning, setScanning] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<HTMLDivElement>(null);
  const gridWrapRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const chipRef = useRef<HTMLSpanElement>(null);
  const scanningRef = useRef(false);
  /** What the scan last painted, so each frame only touches the cells that change. */
  const paintedRef = useRef<{
    grid: HTMLDivElement;
    columns: HTMLElement[];
    cells: HTMLElement[][];
    levels: Int8Array[];
  } | null>(null);

  const isMobile = useSyncExternalStore(
    subscribeNarrowViewport,
    getNarrowViewportSnapshot,
    getNarrowViewportServerSnapshot,
  );

  const isCompact = variant === 'tile' || isMobile;

  const displayedWeeks = useMemo(() => {
    if (!weeks.length) return [];
    const slice = isCompact ? weeks.slice(-COMPACT_WEEKS_COUNT) : weeks;
    return annotateMonthLabels(slice, locale);
  }, [weeks, isCompact, locale]);

  // One formatter and one title per cell, built once per data set instead of on every render
  // (same output as toLocaleDateString with these options).
  const dayTitles = useMemo(() => {
    const format = new Intl.DateTimeFormat(t.intl, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return displayedWeeks.map((week) =>
      week.days.map((day) => t.dayTitle(day.count, format.format(day.dateObj))),
    );
  }, [displayedWeeks, t]);

  const displayedTotal = useMemo(() => {
    return displayedWeeks.reduce(
      (totalAcc, week) => totalAcc + week.days.reduce((weekAcc, day) => weekAcc + day.count, 0),
      0,
    );
  }, [displayedWeeks]);

  /** Running total per settled week, so the counter only ever shows real sums. */
  const weekPrefix = useMemo(() => {
    const prefix = [0];
    for (const week of displayedWeeks) {
      prefix.push(prefix[prefix.length - 1] + week.days.reduce((acc, day) => acc + day.count, 0));
    }
    return prefix;
  }, [displayedWeeks]);

  /**
   * Paints the load straight into the DOM (no React render per frame). Weeks behind the
   * head (`progress`, 0..1) show their real level and pop in; the band at the head
   * flickers bright; the rest wait dimmed with sparse random dots. `null` shows the real
   * heatmap with no load state at all.
   */
  const paintScan = useCallback(
    (progress: number | null, tick = 0) => {
      const grid = gridRef.current;
      const total = displayedWeeks.length;
      if (!grid || !total) return;

      let painted = paintedRef.current;
      if (!painted || painted.grid !== grid || painted.columns.length !== grid.children.length) {
        const columns = Array.from(grid.children) as HTMLElement[];
        const cells = columns.map((column) => Array.from(column.children) as HTMLElement[]);
        painted = {
          grid,
          columns,
          cells,
          levels: cells.map((col) =>
            Int8Array.from(col, (cell) => Number(cell.dataset.level ?? 0)),
          ),
        };
        paintedRef.current = painted;
      }

      const reset = progress === null;
      const p = reset ? 1 : Math.min(1, Math.max(0, progress));
      const head = p * total;
      const settledCols = Math.floor(head + 1e-6);
      for (let w = 0; w < total; w++) {
        const phase = reset
          ? null
          : w < settledCols
            ? 'done'
            : w < head + (total <= COMPACT_WEEKS_COUNT ? HEAD_BAND_WEEKS_COMPACT : HEAD_BAND_WEEKS)
              ? 'head'
              : 'pending';
        const column = painted.columns[w];
        if (column && (column.dataset.phase ?? null) !== phase) {
          if (phase) column.dataset.phase = phase;
          else delete column.dataset.phase;
        }
        const days = displayedWeeks[w].days;
        const levels = painted.levels[w];
        for (let d = 0; d < days.length; d++) {
          const level =
            phase === null || phase === 'done'
              ? days[d].level
              : phase === 'head'
                ? headShimmerLevel(w, d, tick)
                : pendingShimmerLevel(w, d, Math.floor(tick / 3));
          if (levels[d] === level) continue;
          levels[d] = level;
          const cell = painted.cells[w]?.[d];
          if (cell) cell.dataset.level = String(level);
        }
      }

      // Scan head, progress bar and counters follow the same progress.
      const scan = scanRef.current;
      if (scan) {
        scan.style.transform = `translateX(${(p - 1) * 100}%)`;
        scan.style.opacity = reset || p >= 1 ? '0' : '1';
      }
      // The grid is the progress bar: the waiting weeks brighten with the load (`--load`).
      if (reset) grid.style.removeProperty('--load');
      else grid.style.setProperty('--load', p.toFixed(3));
      if (countRef.current) {
        const shown = reset ? weekPrefix[total] : weekPrefix[Math.min(total, settledCols)];
        countRef.current.textContent = shown.toLocaleString(t.intl);
      }
      if (pctRef.current) pctRef.current.textContent = `${Math.round(p * 100)}%`;

      const nextScanning = !reset;
      if (scanningRef.current !== nextScanning) {
        scanningRef.current = nextScanning;
        setScanning(nextScanning);
      }
    },
    [displayedWeeks, weekPrefix, t.intl],
  );

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/github', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('API Error');
        return response.json() as Promise<GitHubResponse>;
      })
      .then((data) => {
        const contributions = Array.isArray(data.contributions) ? data.contributions : [];
        if (data.source === 'empty' || contributions.length === 0) {
          setWeeks([]);
          setStatus('empty');
          return;
        }

        const parsedWeeks = buildWeeksFromContributions(contributions);
        if (!parsedWeeks.length) {
          setWeeks([]);
          setStatus('empty');
          return;
        }

        setWeeks(parsedWeeks);
        setStatus(data.source === 'live' ? 'live' : 'snapshot');
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        setWeeks([]);
        setStatus('empty');
      });

    return () => controller.abort();
  }, []);

  // One load per visit. It advances only while most of the grid is on screen and in focus
  // (Proceso's rack focus blurs this block in on tall desktops), pauses when the visitor
  // scrolls away and resumes when they come back.
  useEffect(() => {
    const target = gridWrapRef.current;
    if (!target || !displayedWeeks.length || status === 'empty') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // The "0%" state from the start: dim grid, sparse dots, chip at 0%.
    paintScan(0);

    const duration = isCompact ? LOAD_DURATION_COMPACT_MS : LOAD_DURATION_MS;
    let phase: 'idle' | 'armed' | 'playing' | 'done' = 'idle';
    let frame = 0;
    let startTimer = 0;
    let hold = 0;
    let elapsed = 0;
    let last = 0;
    let inView = false;

    /** False while an ancestor is still faded or blurred (the block is not in focus yet). */
    const inFocus = () => {
      let opacity = 1;
      for (let el: HTMLElement | null = target; el && el !== document.body; el = el.parentElement) {
        const cs = getComputedStyle(el);
        opacity *= Number(cs.opacity);
        if (cs.filter !== 'none' && /blur\((?!0px)/.test(cs.filter)) return false;
      }
      return opacity > 0.9;
    };

    const complete = () => {
      phase = 'done';
      const flash = flashRef.current;
      if (flash) {
        flash.classList.remove('is-on');
        void flash.offsetWidth;
        flash.classList.add('is-on');
      }
      const chip = chipRef.current;
      if (chip) {
        chip.classList.remove('contrib-chip-pulse');
        void chip.offsetWidth;
        chip.classList.add('contrib-chip-pulse');
      }
      hold = window.setTimeout(() => {
        scanningRef.current = false;
        setScanning(false);
      }, COMPLETE_HOLD_MS);
    };

    const step = (now: number) => {
      frame = 0;
      if (!inView) return;
      const dt = last ? Math.min(64, now - last) : 0;
      last = now;
      if (inFocus()) elapsed += dt;
      const k = Math.min(1, elapsed / duration);
      paintScan(loadProgress(k), Math.floor(elapsed / SCAN_TICK_MS));
      if (k >= 1) complete();
      else frame = requestAnimationFrame(step);
    };
    const resume = () => {
      if (phase !== 'playing' || frame) return;
      last = 0;
      frame = requestAnimationFrame(step);
    };
    const pause = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    const header = Math.round(document.querySelector('header')?.getBoundingClientRect().height ?? 64);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= LOAD_VISIBLE_RATIO;
        if (phase === 'done') return;
        if (inView) {
          if (phase === 'idle') {
            phase = 'armed';
            startTimer = window.setTimeout(() => {
              phase = 'playing';
              resume();
            }, SCAN_START_DELAY_MS);
          } else {
            resume();
          }
        } else {
          if (phase === 'armed') {
            window.clearTimeout(startTimer);
            phase = 'idle';
          }
          pause();
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, LOAD_VISIBLE_RATIO, 1], rootMargin: `-${header}px 0px 0px 0px` },
    );
    observer.observe(target);

    return () => {
      observer.disconnect();
      window.clearTimeout(startTimer);
      window.clearTimeout(hold);
      pause();
      paintScan(null);
    };
  }, [displayedWeeks, paintScan, status, isCompact]);

  const animating = scanning;
  const isEmpty = status === 'empty' || (status !== 'loading' && displayedWeeks.length === 0);

  const statusText = animating
    ? t.scanning
    : status === 'loading'
      ? t.loading
      : status === 'live'
        ? t.live
        : status === 'snapshot'
          ? t.snapshot
          : t.empty;

  const rangeLabel = isCompact ? t.compactRange : t.fullRange;

  const card = (
    <div
      ref={cardRef}
      className={cn(
        'flex flex-col',
        variant === 'embedded'
          ? 'pt-2'
          : 'rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-4 sm:p-5',
        variant === 'tile' && 'h-full',
        variant === 'default' && 'flex-1',
      )}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button
          href="https://github.com/dotfn"
          variant="link"
          size="sm"
          target="_blank"
          rel="noopener noreferrer"
          className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-primary)] hover:text-[var(--accent-ink)]"
        >
          <GithubIcon size={16} aria-hidden="true" />
          <span>@dotfn</span>
        </Button>

        <span ref={chipRef} className="inline-flex">
          <Chip variant={status === 'live' && !animating ? 'accent' : 'neutral'} shape="pill">
            {status === 'loading' || animating ? (
              <LoaderCircle size={14} strokeWidth={1.75} aria-hidden="true" />
            ) : status === 'live' ? (
              <Activity size={14} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Database size={14} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{statusText}</span>
            {animating ? (
              <span
                ref={pctRef}
                className="inline-block w-[4ch] text-right font-[family-name:var(--font-mono)] tabular-nums"
              >
                0%
              </span>
            ) : null}
          </Chip>
        </span>
      </div>

      {status === 'loading' ? (
        <div className="space-y-4" aria-label={t.loadingLabel}>
          <div className="space-y-2" aria-hidden="true">
            <div className="skeleton-shimmer h-8 w-52 rounded-[var(--radius-xs)]" />
            <div className="skeleton-shimmer h-4 w-32 rounded-[var(--radius-xs)]" />
          </div>
          <div className="skeleton-shimmer h-[96px] w-full rounded-[var(--radius-sm)]" />
          <div className="flex items-center justify-between pt-2">
            <div className="skeleton-shimmer h-4 w-44 rounded-[var(--radius-xs)]" />
            <div className="skeleton-shimmer h-4 w-24 rounded-[var(--radius-xs)]" />
          </div>
        </div>
      ) : isEmpty ? (
        <div className="flex flex-1 flex-col justify-between gap-4">
          <p className="border-l-2 border-[var(--border-strong)] pl-4 font-[family-name:var(--font-sans)] text-sm leading-relaxed text-[var(--ink-secondary)]">
            {t.unavailable}{' '}
            <a
              href="https://github.com/dotfn"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--accent-ink)] underline underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--ink-primary)]"
            >
              github.com/dotfn
            </a>
            .
          </p>

          <div className="mt-auto border-t border-[var(--hairline)] pt-4 font-[family-name:var(--font-sans)] text-xs text-[var(--ink-muted)]">
            <span>{t.noLocal}</span>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-4">
            <p className="flex items-baseline gap-2">
              {/* The final total reserves the width; the counter races up over it. */}
              <span className="relative inline-block font-[family-name:var(--font-sans)] text-2xl font-bold leading-none tracking-[-0.03em] text-[var(--ink-primary)] tabular-nums">
                <span className="invisible" aria-hidden="true">
                  {displayedTotal.toLocaleString(t.intl)}
                </span>
                <span ref={countRef} className="absolute left-0 top-0">
                  {displayedTotal.toLocaleString(t.intl)}
                </span>
              </span>
              <span className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--ink-secondary)]">
                {t.contributions}
              </span>
            </p>
            <p className="mt-1 font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
              {rangeLabel}
            </p>
          </div>

          <div className="flex items-stretch gap-2">
            <div
              className="flex w-7 shrink-0 flex-col justify-between pt-5 font-[family-name:var(--font-sans)] text-xs font-medium leading-none text-[var(--ink-muted)]"
              aria-hidden="true"
            >
              {t.days.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div className="min-w-0 flex-1">
              <div className="relative mb-1 h-4 w-full overflow-hidden" aria-hidden="true">
                {displayedWeeks.map((week, wIdx) =>
                  week.monthLabel ? (
                    <span
                      key={`m-${week.days[0]?.dateStr ?? wIdx}`}
                      style={{
                        left: `${(wIdx / displayedWeeks.length) * 100}%`,
                      }}
                      className="pointer-events-none absolute top-0 whitespace-nowrap font-[family-name:var(--font-mono)] text-xs font-medium leading-none text-[var(--ink-muted)]"
                    >
                      {week.monthLabel}
                    </span>
                  ) : null,
                )}
              </div>

              <div ref={gridWrapRef} className="relative">
                <div
                  ref={gridRef}
                  className="contrib-grid grid min-w-0 gap-1"
                  style={{
                    gridTemplateColumns: `repeat(${displayedWeeks.length}, minmax(0, 1fr))`,
                  }}
                >
                  {displayedWeeks.map((week, wIdx) => (
                    <div
                      key={week.days[0]?.dateStr ?? wIdx}
                      className="flex min-w-0 flex-col gap-1"
                    >
                      {/* Real levels; the scan repaints them in place while it plays (paintScan). */}
                      {week.days.map((day, dIdx) => (
                        <span
                          key={day.dateStr}
                          className="contrib-cell block aspect-square w-full rounded-[2px]"
                          data-level={day.level}
                          title={animating ? t.analyzing : dayTitles[wIdx][dIdx]}
                        />
                      ))}
                    </div>
                  ))}
                </div>

                {/* Load overlays: the scan head and the completion flash, both inside the grid. */}
                <div
                  className="pointer-events-none absolute -inset-y-1 inset-x-0 overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    ref={scanRef}
                    className="contrib-scan absolute inset-0"
                    style={{ transform: 'translateX(-100%)', opacity: 0 }}
                  />
                </div>
                <div
                  ref={flashRef}
                  className="contrib-flash pointer-events-none absolute -inset-y-2 inset-x-0 opacity-0"
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>

          <div className="mt-auto pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-4 font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
              <span>{animating ? t.fetching : t.night}</span>
              <span className="inline-flex items-center gap-1">
                <span>{t.less}</span>
                {[0, 1, 2, 3, 4].map((lvl) => (
                  <span
                    key={lvl}
                    className="contrib-cell inline-block h-3 w-3 rounded-[2px]"
                    data-level={lvl}
                    aria-hidden="true"
                  />
                ))}
                <span>{t.more}</span>
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );

  if (variant === 'tile' || variant === 'embedded') {
    return card;
  }

  return (
    <div className="flex flex-col">
      <SectionHeader title={t.title} size="compact" />
      {card}
    </div>
  );
});
