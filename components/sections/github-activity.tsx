'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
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
const SCAN_DURATION_MS = 900;
const SCAN_TICK_MS = 40;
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
    index: '03 / Constancia',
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
    index: '03 / Cadence',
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

export function GitHubActivity({ variant = 'default' }: GitHubActivityProps = {}) {
  const locale = useLocale();
  const t = GH_COPY[locale];
  const cardRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'live' | 'snapshot' | 'empty'>('loading');
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [scan, setScan] = useState<{ tick: number; progress: number } | null>(null);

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

  const displayedTotal = useMemo(() => {
    return displayedWeeks.reduce(
      (totalAcc, week) => totalAcc + week.days.reduce((weekAcc, day) => weekAcc + day.count, 0),
      0,
    );
  }, [displayedWeeks]);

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

  useEffect(() => {
    const element = cardRef.current;
    if (!element || !weeks.length || status === 'empty') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame: number | null = null;
    let started = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        observer.disconnect();
        const start = performance.now();
        let lastTick = -1;
        const step = (now: number) => {
          const elapsed = now - start;
          const tick = Math.floor(elapsed / SCAN_TICK_MS);
          if (tick !== lastTick) {
            lastTick = tick;
            setScan({ tick, progress: Math.min(elapsed / SCAN_DURATION_MS, 1) });
          }
          if (elapsed < SCAN_DURATION_MS) frame = requestAnimationFrame(step);
          else setScan(null);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.15 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [weeks, status]);

  const animating = scan !== null;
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
          className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-primary)] hover:text-[var(--accent-ink)] hover:no-underline"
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
                    {week.days.map((day, dIdx) => {
                      const level =
                        scan && scan.progress < wIdx / displayedWeeks.length
                          ? scanShimmerLevel(wIdx, dIdx, scan.tick)
                          : day.level;
                      return (
                        <span
                          key={day.dateStr}
                          className="contrib-cell block aspect-square w-full rounded-[2px]"
                          data-level={level}
                          title={
                            animating
                              ? t.analyzing
                              : t.dayTitle(
                                  day.count,
                                  day.dateObj.toLocaleDateString(t.intl, {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                  }),
                                )
                          }
                        />
                      );
                    })}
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
      <SectionHeader index={t.index} title={t.title} size="compact" />
      {card}
    </div>
  );
}
