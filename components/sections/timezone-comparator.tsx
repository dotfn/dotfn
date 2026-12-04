'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { playTick } from '@/lib/sound';
import type { Locale } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';

const TZ_COPY = {
  es: {
    yourTime: 'Tu hora',
    range: (a: string, b: string) => `${a} a ${b} h`,
    same: (tz: string) => `Misma zona horaria (${tz}): compartimos las 9 horas del día laboral, de 09 a 18 h.`,
    hours: (n: number) => (n === 1 ? '1 hora' : `${n} horas`),
    shared: (hours: string, range: string, tz: string) => `Compartimos ${hours}: de ${range} en tu hora (${tz}).`,
    none: (hour: string) => `Sin solapamiento directo: responde desde las ${hour}:00 de tu hora (en menos de 24 h).`,
    now: (time: string) => `En Mar del Plata son las ${time}`,
    nowFallback: 'Hora local en Mar del Plata',
    you: 'Vos',
    axis: 'Eje en tu hora',
  },
  en: {
    yourTime: 'Your time',
    range: (a: string, b: string) => `${a} to ${b}h`,
    same: (tz: string) => `Same time zone (${tz}): we share the full 9-hour workday, 09 to 18h.`,
    hours: (n: number) => (n === 1 ? '1 hour' : `${n} hours`),
    shared: (hours: string, range: string, tz: string) => `We overlap ${hours}: ${range} your time (${tz}).`,
    none: (hour: string) => `No direct overlap: replies start at ${hour}:00 your time (within 24 h).`,
    now: (time: string) => `It's ${time} in Mar del Plata`,
    nowFallback: 'Local time in Mar del Plata',
    you: 'You',
    axis: 'Axis in your time',
  },
};

const MDP_TZ = 'America/Argentina/Buenos_Aires';
const MDP_UTC_OFFSET_HOURS = -3; // Argentina has no DST (always UTC-3)
const WORK_START = 9;
const WORK_END = 18; // exclusive -> 9..17 (9 hours)

interface ClockSnapshot {
  mdpTime: string;
  mdpHour: number;
  visitorHour: number;
  visitorTzLabel: string;
  /** (mdpHour - visitorHour) wrapped to [-12, 12] */
  diffHours: number;
}

function getHourInTimeZone(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const hourPart = parts.find((p) => p.type === 'hour')?.value ?? '0';
  return Number.parseInt(hourPart, 10) % 24;
}

function formatVisitorZone(timeZone: string, locale: Locale): string {
  const city = timeZone.split('/').pop()?.replace(/_/g, ' ');
  return city || TZ_COPY[locale].yourTime;
}

function readSnapshot(locale: Locale): ClockSnapshot {
  const now = new Date();
  const mdpTime = new Intl.DateTimeFormat('es-AR', {
    timeZone: MDP_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);
  const mdpHour = getHourInTimeZone(now, MDP_TZ);
  const visitorHour = now.getHours();
  const visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
  // getTimezoneOffset() returns minutes behind UTC (e.g., ART = +180 -> UTC-3)
  const visitorUtcOffsetHours = -now.getTimezoneOffset() / 60;
  const diffHours = Math.round(MDP_UTC_OFFSET_HOURS - visitorUtcOffsetHours);

  return {
    mdpTime,
    mdpHour,
    visitorHour,
    visitorTzLabel: formatVisitorZone(visitorTz, locale),
    diffHours,
  };
}

function isWorkHour(h: number) {
  return h >= WORK_START && h < WORK_END;
}

function mod24(n: number) {
  return ((n % 24) + 24) % 24;
}

function formatRange(hours: number[], locale: Locale): string {
  if (!hours.length) return '';
  const start = hours[0];
  const end = (hours[hours.length - 1] + 1) % 24;
  return TZ_COPY[locale].range(String(start).padStart(2, '0'), String(end).padStart(2, '0'));
}

export function TimezoneComparator() {
  const locale = useLocale();
  const t = TZ_COPY[locale];
  const [open, setOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<ClockSnapshot | null>(null);

  // The ⌘K palette's "Comparar horarios" opens this disclosure: same page via an event,
  // another page via the #horarios hash.
  useEffect(() => {
    const openIt = () => setOpen(true);
    if (window.location.hash === '#horarios') {
      const id = window.setTimeout(openIt, 0);
      window.addEventListener('dotfn:open-timezone', openIt);
      return () => {
        window.clearTimeout(id);
        window.removeEventListener('dotfn:open-timezone', openIt);
      };
    }
    window.addEventListener('dotfn:open-timezone', openIt);
    return () => window.removeEventListener('dotfn:open-timezone', openIt);
  }, []);

  useEffect(() => {
    const update = () => setSnapshot(readSnapshot(locale));
    const initId = window.setTimeout(update, 0);
    const intervalId = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(intervalId);
    };
  }, [locale]);

  const slots = useMemo(() => {
    const diff = snapshot?.diffHours ?? 0;
    return Array.from({ length: 24 }, (_, visitorH) => {
      const mdpH = mod24(visitorH + diff);
      const visitorWork = isWorkHour(visitorH);
      const mdpWork = isWorkHour(mdpH);
      return {
        visitorH,
        mdpH,
        visitorWork,
        mdpWork,
        shared: visitorWork && mdpWork,
      };
    });
  }, [snapshot]);

  const sharedHours = useMemo(
    () => slots.filter((s) => s.shared).map((s) => s.visitorH),
    [slots],
  );

  const summary = useMemo(() => {
    if (!snapshot) return '';
    if (snapshot.diffHours === 0) {
      return t.same(snapshot.visitorTzLabel);
    }
    if (sharedHours.length > 0) {
      return t.shared(t.hours(sharedHours.length), formatRange(sharedHours, locale), snapshot.visitorTzLabel);
    }
    const nextStartLocal = mod24(WORK_START - snapshot.diffHours);
    return t.none(String(nextStartLocal).padStart(2, '0'));
  }, [snapshot, sharedHours, t, locale]);

  return (
    <div id="horarios" className="mt-4 scroll-mt-24">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="timezone-comparator-panel"
        onClick={() => {
          playTick();
          setOpen((v) => !v);
        }}
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-canvas)] px-3 text-sm font-medium text-[var(--ink-primary)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-9"
      >
        <span className="inline-flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
          />
          <span className="truncate tabular-nums">
            {snapshot
              ? t.now(snapshot.mdpTime)
              : t.nowFallback}
          </span>
        </span>
        <ChevronDown
          size={16}
          strokeWidth={1.75}
          aria-hidden="true"
          className={cn(
            'shrink-0 text-[var(--ink-muted)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
            open && 'rotate-180',
          )}
        />
      </button>

      {/* Hairline-separated disclosure (zero nested box inside #contacto card) */}
      <div
        id="timezone-comparator-panel"
        className="disclosure-body"
        data-open={open ? 'true' : 'false'}
        inert={!open ? true : undefined}
      >
        <div className="disclosure-inner">
          <div className="mt-3 border-t border-[var(--hairline)] pt-3">
            <div className="space-y-2">
              {/* Row 1: Visitor local working hours */}
              <div className="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-2">
                <span className="truncate font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                  {t.you}
                </span>
                <div
                  className="grid h-4 gap-0 overflow-hidden rounded-[var(--radius-xs)]"
                  style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
                  aria-hidden="true"
                >
                  {slots.map((s) => {
                    const isNow = snapshot?.visitorHour === s.visitorH;
                    return (
                      <span
                        key={`you-${s.visitorH}`}
                        className={cn(
                          'block border-r border-[var(--surface-raised)] last:border-r-0',
                          s.shared
                            ? 'bg-[var(--accent-border)]'
                            : s.visitorWork
                              ? 'bg-[var(--border-strong)]'
                              : 'bg-[var(--surface-subtle)]',
                          isNow && 'ring-1 ring-inset ring-[var(--ink-primary)]',
                        )}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Row 2: Nico (Mar del Plata) working hours mapped to visitor axis */}
              <div className="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-2">
                <span className="truncate font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]">
                  Nico
                </span>
                <div
                  className="grid h-4 gap-0 overflow-hidden rounded-[var(--radius-xs)]"
                  style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
                  aria-hidden="true"
                >
                  {slots.map((s) => {
                    const isNow = snapshot?.visitorHour === s.visitorH;
                    return (
                      <span
                        key={`nico-${s.visitorH}`}
                        className={cn(
                          'block border-r border-[var(--surface-raised)] last:border-r-0',
                          s.shared
                            ? 'bg-[var(--accent-fill)]'
                            : s.mdpWork
                              ? 'bg-[var(--accent-soft)]'
                              : 'bg-[var(--surface-subtle)]',
                          isNow && 'ring-1 ring-inset ring-[var(--ink-primary)]',
                        )}
                      />
                    );
                  })}
                </div>
              </div>

              {/* 24-hour axis ticks in visitor time */}
              <div className="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-2">
                <span className="sr-only">{t.axis}</span>
                <div
                  aria-hidden="true"
                  className="col-start-2 flex justify-between font-[family-name:var(--font-mono)] text-xs tabular-nums text-[var(--ink-muted)]"
                >
                  <span>00</span>
                  <span>06</span>
                  <span>12</span>
                  <span>18</span>
                  <span>24</span>
                </div>
              </div>
            </div>

            {summary ? (
              <p className="mt-3 text-xs font-medium leading-relaxed tabular-nums text-[var(--ink-secondary)]">
                {summary}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
