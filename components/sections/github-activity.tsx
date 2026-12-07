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
/** The scan runs once, when the heatmap is on screen: random dots settle week by week. */
const SCAN_DURATION_MS = 1800;
/** How often the not-yet-settled cells reshuffle their random level. */
const SCAN_TICK_MS = 40;
/** Short beat after the heatmap is on screen, so the scan starts once it has settled. */
const SCAN_START_DELAY_MS = 220;
const MONTH_NAMES: Record<Locale, string[]> = {
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const GH_COPY = {
  es: {
    intl: 'es-AR',
    scanning: 'Escaneando…',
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
    scanning: 'Scanning…',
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

function scanShimmerLevel(wIdx: number, dIdx: number, tick: number): number {
  const seed = Math.sin(wIdx * 12.9898 + dIdx * 78.233 + tick * 45.19) * 43758.5453;
  const r = seed - Math.floor(seed);
  if (r < 0.45) return 0;
  if (r < 0.7) return 1;
  if (r < 0.85) return 2;
  if (r < 0.94) return 3;
  return 4;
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

  /**
   * Paints the scan straight into the DOM (no React render per frame): weeks before
   * `progress` (0..1) show their real level, the rest flicker with random levels that
   * reshuffle on every `tick`. `null` (or 1) shows the real heatmap.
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
          levels: cells.map((col) => Int8Array.from(col, (cell) => Number(cell.dataset.level ?? 0))),
        };
        paintedRef.current = painted;
      }

      const finished = progress === null || progress >= 1;
      const settledCols = finished ? total : Math.max(0, progress) * total;
      for (let w = 0; w < total; w++) {
        const settled = w < settledCols;
        const days = displayedWeeks[w].days;
        const levels = painted.levels[w];
        for (let d = 0; d < days.length; d++) {
          const level = settled ? days[d].level : scanShimmerLevel(w, d, tick);
          if (levels[d] === level) continue;
          levels[d] = level;
          const cell = painted.cells[w]?.[d];
          if (cell) cell.dataset.level = String(level);
        }
      }

      const nextScanning = !finished;
      if (scanningRef.current !== nextScanning) {
        scanningRef.current = nextScanning;
        setScanning(nextScanning);
      }
    },
    [displayedWeeks],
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

  // One scan per visit, once the heatmap is on screen (and in focus after Proceso's rack focus).
  useEffect(() => {
    const element = cardRef.current;
    if (!element || !displayedWeeks.length || status === 'empty') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Still below the fold: wait with the random dots already in place, invisibly.
    if (element.getBoundingClientRect().top > window.innerHeight) paintScan(0);

    let frame = 0;
    let delay = 0;
    let started = false;
    const play = () => {
      const start = performance.now();
      const step = (now: number) => {
        const elapsed = now - start;
        const t = Math.min(1, elapsed / SCAN_DURATION_MS);
        paintScan(t >= 1 ? null : t, Math.floor(elapsed / SCAN_TICK_MS));
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    // Taller-than-viewport cards (narrow phones) cannot reach the full threshold.
    const threshold = Math.min(0.6, (window.innerHeight * 0.8) / Math.max(1, element.offsetHeight));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        observer.disconnect();
        paintScan(0);
        delay = window.setTimeout(play, SCAN_START_DELAY_MS);
      },
      { threshold },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      window.clearTimeout(delay);
      cancelAnimationFrame(frame);
      paintScan(null);
    };
  }, [displayedWeeks, paintScan, status]);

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

        <Chip variant={status === 'live' && !animating ? 'accent' : 'neutral'} shape="pill">
          {status === 'loading' || animating ? (
            <LoaderCircle size={14} strokeWidth={1.75} aria-hidden="true" />
          ) : status === 'live' ? (
            <Activity size={14} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Database size={14} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{statusText}</span>
        </Chip>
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
              <span className="font-[family-name:var(--font-sans)] text-2xl font-bold leading-none tracking-[-0.03em] text-[var(--ink-primary)] tabular-nums">
                {displayedTotal.toLocaleString(t.intl)}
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
                      style={{ left: `${(wIdx / displayedWeeks.length) * 100}%` }}
                      className="pointer-events-none absolute top-0 whitespace-nowrap font-[family-name:var(--font-mono)] text-xs font-medium leading-none text-[var(--ink-muted)]"
                    >
                      {week.monthLabel}
                    </span>
                  ) : null,
                )}
              </div>

              <div
                ref={gridRef}
                className="grid min-w-0 gap-1"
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
            </div>
          </div>

          <div className="mt-auto pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-4 font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)]">
              <span>
                {animating ? t.fetching : t.night}
              </span>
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
