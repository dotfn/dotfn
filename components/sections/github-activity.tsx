'use client';

import { useEffect, useRef, useState } from 'react';
import { Activity, Database, LoaderCircle } from 'lucide-react';
import { GithubIcon } from '@/components/icons';

const WEEK_DAYS = 7;
const WEEKS_COUNT = 53;
const TOTAL_DAYS = WEEKS_COUNT * WEEK_DAYS;
const SCAN_DURATION_MS = 900;
const SCAN_TICK_MS = 40;
const MONTH_NAMES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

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

function getDeterministicCount(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i += 1)
    hash = dateStr.charCodeAt(i) + ((hash << 5) - hash);
  const mod = Math.abs(hash) % 100;
  if (mod < 65) return 0;
  if (mod < 82) return 1;
  if (mod < 93) return 3;
  if (mod < 98) return 5;
  return 8;
}

function mapCountToLevel(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 4) return 2;
  if (count <= 6) return 3;
  return 4;
}

function generateDateList(today: Date): DateCell[] {
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 364);
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const dates: DateCell[] = [];
  const cursor = new Date(startDate);
  for (let i = 0; i < TOTAL_DAYS; i += 1) {
    dates.push({
      dateStr: cursor.toISOString().slice(0, 10),
      dateObj: new Date(cursor),
      count: 0,
      level: 0,
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

function groupIntoWeeks(dates: DateCell[]): Week[] {
  const weeks: Week[] = [];
  for (let i = 0; i < dates.length; i += WEEK_DAYS)
    weeks.push({ days: dates.slice(i, i + WEEK_DAYS) });

  let lastMonth = -1;
  let lastLabeledWeek = -4;
  weeks.forEach((week, index) => {
    const month = week.days[0].dateObj.getMonth();
    if (month !== lastMonth) {
      if (index - lastLabeledWeek >= 3) {
        week.monthLabel = MONTH_NAMES[month];
        lastLabeledWeek = index;
      }
      lastMonth = month;
    }
  });
  return weeks;
}

function randomLevel(wIdx: number, dIdx: number, tick: number): number {
  const seed = Math.sin(wIdx * 12.9898 + dIdx * 78.233 + tick * 45.19) * 43758.5453;
  const r = seed - Math.floor(seed);
  if (r < 0.45) return 0;
  if (r < 0.7) return 1;
  if (r < 0.85) return 2;
  if (r < 0.94) return 3;
  return 4;
}

interface GitHubResponse {
  simulated?: boolean;
  totalContributions?: number;
  contributions?: { date: string; count: number }[];
}

export function GitHubActivity() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'live' | 'cached'>('loading');
  const [weeks, setWeeks] = useState<Week[]>([]);
  const [total, setTotal] = useState(0);
  const [scan, setScan] = useState<{ tick: number; progress: number } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const baseDates = generateDateList(new Date());

    fetch('/api/github', { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error('API Error');
        return response.json() as Promise<GitHubResponse>;
      })
      .then((data) => {
        const today = new Date();
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(today.getDate() - 90);

        const liveCounts: Record<string, number> = {};
        data.contributions?.forEach((item) => {
          liveCounts[item.date] = item.count;
        });

        let sum = 0;
        const updated = baseDates.map((day) => {
          let count = 0;
          if (liveCounts[day.dateStr] !== undefined) count = liveCounts[day.dateStr];
          else if (data.simulated && day.dateObj < ninetyDaysAgo)
            count = getDeterministicCount(day.dateStr);
          sum += count;
          return { ...day, count, level: mapCountToLevel(count) };
        });

        setWeeks(groupIntoWeeks(updated));
        setTotal(data.totalContributions || sum);
        setStatus(data.simulated ? 'cached' : 'live');
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') return;
        const base = baseDates.map((day) => ({ ...day, count: 0, level: 0 }));
        setWeeks(groupIntoWeeks(base));
        setStatus('cached');
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const element = cardRef.current;
    if (!element || !weeks.length) return;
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
  }, [weeks]);

  const animating = scan !== null;
  const statusText = animating
    ? 'Escaneando…'
    : status === 'loading'
      ? 'Cargando…'
      : status === 'live'
        ? 'En vivo'
        : 'Cacheado';

  return (
    <div className="flex flex-col">
      <div className="mb-4">
        <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
          03 / Constancia
        </span>
        <h2 className="mt-2 text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--ink-primary)]">
          Ritmo de ejecución diario
        </h2>
      </div>

      <div
        ref={cardRef}
        className="flex flex-1 flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5"
      >
        <div className="mb-5 flex items-center justify-between gap-3">
          <a
            href="https://github.com/dotfn"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 font-[family-name:var(--font-mono)] text-sm font-semibold text-[var(--ink-primary)] no-underline transition-colors duration-[var(--dur-fast)] hover:text-[var(--accent-ink)] lg:min-h-8"
          >
            <GithubIcon size={18} aria-hidden="true" />
            <span>@dotfn</span>
          </a>

          <span
            className={
              status === 'live' && !animating
                ? 'inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]'
                : 'inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-secondary)]'
            }
          >
            {status === 'loading' || animating ? (
              <LoaderCircle size={13} aria-hidden="true" />
            ) : status === 'live' ? (
              <Activity size={13} aria-hidden="true" />
            ) : (
              <Database size={13} aria-hidden="true" />
            )}
            <span>{statusText}</span>
          </span>
        </div>

        {status === 'loading' ? (
          <div className="space-y-3" aria-label="Cargando historial de contribuciones">
            <div className="skeleton-shimmer h-[112px] w-full rounded-[var(--radius-sm)]" />
            <div className="flex items-center justify-between">
              <div className="skeleton-shimmer h-4 w-40 rounded-[var(--radius-xs)]" />
              <div className="skeleton-shimmer h-4 w-24 rounded-[var(--radius-xs)]" />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-col justify-between">
            <div className="my-auto overflow-x-auto pb-2">
              <div className="flex min-w-[540px] gap-2 pt-5">
                <div
                  className="flex w-7 shrink-0 flex-col justify-between font-[family-name:var(--font-mono)] text-xs leading-none text-[var(--ink-muted)]"
                  aria-hidden="true"
                >
                  <span>Dom</span>
                  <span>Mar</span>
                  <span>Jue</span>
                  <span>Sáb</span>
                </div>

                <div className="flex flex-1 gap-1">
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="relative flex min-w-0 flex-1 flex-col gap-1">
                      {week.monthLabel ? (
                        <span className="pointer-events-none absolute -top-5 left-0 whitespace-nowrap font-[family-name:var(--font-mono)] text-xs leading-none text-[var(--ink-muted)]">
                          {week.monthLabel}
                        </span>
                      ) : null}
                      {week.days.map((day, dIdx) => {
                        const level =
                          scan && scan.progress < wIdx / weeks.length
                            ? randomLevel(wIdx, dIdx, scan.tick)
                            : day.level;
                        return (
                          <span
                            key={dIdx}
                            className="contrib-cell block aspect-square w-full rounded-[2px]"
                            data-level={level}
                            title={
                              animating
                                ? 'Analizando actividad…'
                                : `${day.count} contribuciones el ${day.dateObj.toLocaleDateString(
                                    'es-AR',
                                    {
                                      weekday: 'long',
                                      year: 'numeric',
                                      month: 'long',
                                      day: 'numeric',
                                    },
                                  )}`
                            }
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-4 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <span className="tabular-nums">
                {animating
                  ? 'Obteniendo historial de commits…'
                  : `${total} contribuciones en el último año`}
              </span>
              <span className="inline-flex items-center gap-1">
                <span>Menos</span>
                {[0, 1, 2, 3, 4].map((lvl) => (
                  <span
                    key={lvl}
                    className="contrib-cell inline-block h-3 w-3 rounded-[2px]"
                    data-level={lvl}
                    aria-hidden="true"
                  />
                ))}
                <span>Más</span>
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
