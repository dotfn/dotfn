'use client';

import { useEffect, useRef, useState } from 'react';

const WEEK_DAYS = 7;
const WEEKS_COUNT = 53;
const TOTAL_DAYS = WEEKS_COUNT * WEEK_DAYS;
const SCAN_DURATION_MS = 900;
const SCAN_TICK_MS = 40;
const MONTH_NAMES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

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
  for (let i = 0; i < dateStr.length; i += 1) hash = dateStr.charCodeAt(i) + ((hash << 5) - hash);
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
    dates.push({ dateStr: cursor.toISOString().slice(0, 10), dateObj: new Date(cursor), count: 0, level: 0 });
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

function groupIntoWeeks(dates: DateCell[]): Week[] {
  const weeks: Week[] = [];
  for (let i = 0; i < dates.length; i += WEEK_DAYS) weeks.push({ days: dates.slice(i, i + WEEK_DAYS) });

  let lastMonth = -1;
  weeks.forEach((week) => {
    const month = week.days[0].dateObj.getMonth();
    if (month !== lastMonth) {
      week.monthLabel = MONTH_NAMES[month];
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
          else if (data.simulated && day.dateObj < ninetyDaysAgo) count = getDeterministicCount(day.dateStr);
          sum += count;
          return { ...day, count, level: mapCountToLevel(count) };
        });

        setWeeks(groupIntoWeeks(updated));
        setTotal(data.totalContributions ?? sum);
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
  const statusText = animating ? 'Escaneando...' : status === 'loading' ? 'Cargando...' : status === 'live' ? 'En vivo' : 'Cacheado';

  return (
    <section className="home-section">
      <span className="section-num">03 / Constancia</span>
      <h2 className="section-heading">Ritmo de ejecución diario</h2>

      <div className="github-card" ref={cardRef}>
        <div className="card-header">
          <a href="https://github.com/dotfn" target="_blank" rel="noopener noreferrer" className="user-profile">
            <span className="github-logo">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.646.64.699 1.026 1.592 1.026 2.683 0 3.842-2.337 4.687-4.565 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.164 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
              </svg>
            </span>
            <span className="github-username">@dotfn</span>
          </a>
          <span className={`status-tag ${animating ? 'loading' : status}`}>
            <span className="status-dot" />
            <span>{statusText}</span>
          </span>
        </div>

        <div className="calendar-wrapper">
          <div className="calendar-grid-container">
            <div className="day-labels">
              <span>Dom</span>
              <span>Mar</span>
              <span>Jue</span>
              <span>Sáb</span>
            </div>
            <div className={`calendar-grid ${animating ? 'is-animating' : ''}`}>
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="calendar-column">
                  <span className="month-label-cell">{week.monthLabel ?? ''}</span>
                  <div className="calendar-week">
                    {week.days.map((day, dIdx) => {
                      const level = scan && scan.progress < wIdx / weeks.length ? randomLevel(wIdx, dIdx, scan.tick) : day.level;
                      return (
                        <span
                          key={dIdx}
                          className="day-cell"
                          data-level={level}
                          title={
                            animating
                              ? 'Analizando actividad...'
                              : `${day.count} contribuciones el ${day.dateObj.toLocaleDateString('es-AR', {
                                  weekday: 'long',
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                })}`
                          }
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="calendar-footer">
            <span>
              {animating
                ? 'Obteniendo historial de commits...'
                : status === 'loading'
                  ? '… contribuciones'
                  : `${total} contribuciones en el último año`}
            </span>
            <span className="legend">
              <span>Menos</span>
              <span className="square lvl-0" />
              <span className="square lvl-1" />
              <span className="square lvl-2" />
              <span className="square lvl-3" />
              <span className="square lvl-4" />
              <span>Más</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
