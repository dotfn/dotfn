'use client';

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { playTick } from '@/lib/sound';
import type { Locale } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';

const TZ_COPY = {
  es: {
    yourTime: 'Tu hora',
    nicoTime: 'Hora de Nico',
    sameShort: 'Misma hora que vos.',
    same: (tz: string) => `Misma zona (${tz}) · 09 a 18 h compartidas.`,
    hours: (n: number) => (n === 1 ? '1 hora' : `${n} horas`),
    shared: (hours: string, range: string) => `${hours} en común · ${range} tu hora.`,
    none: (hour: string) => `Sin solapamiento directo · respondo desde las ${hour}:00.`,
    range: (a: string, b: string) => `${a} a ${b} h`,
    nowBtn: 'Ahora',
    doneBtn: 'Listo',
    compareBtn: 'Comparar horarios',
    dialogTitle: 'Comparar horarios',
    dialogDesc: 'Arrastrá la línea vertical para comparar tu horario laboral con Mar del Plata.',
    you: 'Vos',
    axis: 'Eje de 24 horas en tu hora local',
    mdpCity: 'Mar del Plata',
  },
  en: {
    yourTime: 'Your time',
    nicoTime: "Nico's time",
    sameShort: 'Same time as you.',
    same: (tz: string) => `Same zone (${tz}) · full 09–18h overlap.`,
    hours: (n: number) => (n === 1 ? '1 hour' : `${n} hours`),
    shared: (hours: string, range: string) => `${hours} overlap · ${range} your time.`,
    none: (hour: string) => `Async overlap · replies start at ${hour}:00.`,
    range: (a: string, b: string) => `${a}–${b}h`,
    nowBtn: 'Now',
    doneBtn: 'Done',
    compareBtn: 'Compare our hours',
    dialogTitle: 'Compare our hours',
    dialogDesc: 'Drag the vertical needle to compare your working hours with Mar del Plata.',
    you: 'You',
    axis: '24-hour axis in your local time',
    mdpCity: 'Mar del Plata',
  },
};

const MDP_TZ = 'America/Argentina/Buenos_Aires';
const MDP_UTC_OFFSET_HOURS = -3; // Argentina has no DST (always UTC-3)
const WORK_START = 9;
const WORK_END = 18; // exclusive -> 9..17 (9 hours)

interface ClockSnapshot {
  nowDate: Date;
  mdpHour: number;
  visitorHour: number;
  visitorMinute: number;
  visitorTzLabel: string;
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
  const mdpHour = getHourInTimeZone(now, MDP_TZ);
  const visitorHour = now.getHours();
  const visitorMinute = now.getMinutes();
  const visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
  const visitorUtcOffsetHours = -now.getTimezoneOffset() / 60;
  const diffHours = Math.round(MDP_UTC_OFFSET_HOURS - visitorUtcOffsetHours);

  return {
    nowDate: now,
    mdpHour,
    visitorHour,
    visitorMinute,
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

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function formatHHMM(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

function formatShortDate(date: Date, locale: Locale, timeZone?: string): string {
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-AR' : 'en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone,
  }).format(date);
}

function formatRange(hours: number[], locale: Locale): string {
  if (!hours.length) return '';
  const start = hours[0];
  const end = (hours[hours.length - 1] + 1) % 24;
  return TZ_COPY[locale].range(pad2(start), pad2(end));
}

function useClockSnapshot(locale: Locale) {
  const [snapshot, setSnapshot] = useState<ClockSnapshot | null>(null);

  useEffect(() => {
    const update = () => setSnapshot(readSnapshot(locale));
    const initId = window.setTimeout(update, 0);
    const intervalId = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(intervalId);
    };
  }, [locale]);

  return snapshot;
}

interface TimelineBoardProps {
  snapshot: ClockSnapshot | null;
  locale: Locale;
  variant: 'inline' | 'modal';
  onDone?: () => void;
}

/**
 * Shared Akila-inspired 24-capsule timeline: hatched off-hours vertical lozenges,
 * solid Signal Emerald working capsules, centered 00/06/12/18 axis between rows,
 * and a draggable dual-capped needle (●───●) that scrubs both live clocks smoothly.
 */
function TimezoneBoard({ snapshot, locale, variant, onDone }: TimelineBoardProps) {
  const t = TZ_COPY[locale];
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrubMinutes, setScrubMinutes] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const diff = snapshot?.diffHours ?? 0;

  const { slots, sharedHours } = useMemo(() => {
    const list = Array.from({ length: 24 }, (_, visitorH) => {
      const mdpH = mod24(visitorH + diff);
      const visitorWork = isWorkHour(visitorH);
      const mdpWork = isWorkHour(mdpH);
      return { visitorH, mdpH, visitorWork, mdpWork, shared: visitorWork && mdpWork };
    });
    return {
      slots: list,
      sharedHours: list.filter((s) => s.shared).map((s) => s.visitorH),
    };
  }, [diff]);

  const liveVisitorMinutes = snapshot ? snapshot.visitorHour * 60 + snapshot.visitorMinute : null;
  const activeVisitorMinutes = scrubMinutes ?? liveVisitorMinutes;
  const activeMdpMinutes =
    activeVisitorMinutes !== null ? activeVisitorMinutes + diff * 60 : null;

  const needlePct =
    activeVisitorMinutes !== null ? (activeVisitorMinutes / 1440) * 100 : null;

  const summary = useMemo(() => {
    if (!snapshot) return '\u00A0';
    if (snapshot.diffHours === 0) {
      return variant === 'modal' ? t.sameShort : t.same(snapshot.visitorTzLabel);
    }
    if (sharedHours.length > 0) {
      return t.shared(t.hours(sharedHours.length), formatRange(sharedHours, locale));
    }
    const nextStartLocal = mod24(WORK_START - snapshot.diffHours);
    return t.none(pad2(nextStartLocal));
  }, [snapshot, sharedHours, t, locale, variant]);

  const scrubFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const ratio = Math.min(0.995, Math.max(0.005, (clientX - rect.left) / rect.width));
    // Snap smoothly to 15-minute increments while dragging
    const rawMins = ratio * 1440;
    const snapped = Math.round(rawMins / 15) * 15;
    setScrubMinutes(Math.min(1425, Math.max(0, snapped)));
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    playTick();
    scrubFromClientX(event.clientX);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    scrubFromClientX(event.clientX);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const isModal = variant === 'modal';
  const pillHeightClass = isModal ? 'h-8' : 'h-6';

  return (
    <div>
      {/* Two-column live digital clock header */}
      <div className="grid grid-cols-2 gap-4">
        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-[var(--ink-secondary)]">
              {t.yourTime}
            </span>
            <span className="truncate text-xs text-[var(--ink-muted)]">
              {snapshot ? snapshot.visitorTzLabel : '\u00A0'}
            </span>
          </div>
          <p
            className={cn(
              'mt-1 font-[family-name:var(--font-sans)] font-bold tracking-[-0.02em] text-[var(--ink-primary)] tabular-nums',
              isModal ? 'text-2xl leading-tight' : 'text-lg leading-tight',
            )}
          >
            {activeVisitorMinutes !== null ? formatHHMM(activeVisitorMinutes) : '--:--'}
          </p>
          {isModal ? (
            <p className="mt-1 min-h-4 text-xs text-[var(--ink-muted)]">
              {snapshot ? formatShortDate(snapshot.nowDate, locale) : '\u00A0'}
            </p>
          ) : null}
        </div>

        <div className="min-w-0 border-l border-[var(--hairline)] pl-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-[var(--accent-ink)]">
              {t.nicoTime}
            </span>
            <span className="truncate text-xs text-[var(--ink-muted)]">
              {t.mdpCity}
            </span>
          </div>
          <p
            className={cn(
              'mt-1 font-[family-name:var(--font-sans)] font-bold tracking-[-0.02em] text-[var(--ink-primary)] tabular-nums',
              isModal ? 'text-2xl leading-tight' : 'text-lg leading-tight',
            )}
          >
            {activeMdpMinutes !== null ? formatHHMM(activeMdpMinutes) : '--:--'}
          </p>
          {isModal ? (
            <p className="mt-1 min-h-4 text-xs text-[var(--ink-muted)]">
              {snapshot ? formatShortDate(snapshot.nowDate, locale, MDP_TZ) : '\u00A0'}
            </p>
          ) : null}
        </div>
      </div>

      {/* 24-capsule hatched / Signal Emerald timeline with centered axis + dual-capped needle */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          'relative mt-4 select-none py-1',
          isDragging ? 'cursor-grabbing' : 'cursor-ew-resize',
        )}
        aria-hidden="true"
      >
        {/* Row 1: Visitor working hours */}
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
        >
          {slots.map((s) => (
            <span
              key={`you-${s.visitorH}`}
              className={cn(
                'block rounded-full transition-colors duration-[var(--dur-micro)]',
                pillHeightClass,
                s.shared
                  ? 'bg-[var(--accent-fill)]'
                  : s.visitorWork
                    ? 'bg-[color-mix(in_oklch,var(--accent-fill)_42%,var(--surface-subtle))]'
                    : 'tz-pill-off',
              )}
            />
          ))}
        </div>

        {/* Centered 24-hour axis between the two rows (Akila pattern) */}
        <div className="my-2 grid grid-cols-4 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] tabular-nums">
          <span>00</span>
          <span>06</span>
          <span>12</span>
          <span>18</span>
        </div>

        {/* Row 2: Nico working hours */}
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: 'repeat(24, minmax(0, 1fr))' }}
        >
          {slots.map((s) => (
            <span
              key={`nico-${s.visitorH}`}
              className={cn(
                'block rounded-full transition-colors duration-[var(--dur-micro)]',
                pillHeightClass,
                s.shared
                  ? 'bg-[var(--accent-fill)]'
                  : s.mdpWork
                    ? 'bg-[color-mix(in_oklch,var(--accent-fill)_42%,var(--surface-subtle))]'
                    : 'tz-pill-off',
              )}
            />
          ))}
        </div>

        {/* Draggable dual-capped vertical needle (●───●) */}
        {needlePct !== null ? (
          <span
            style={{ left: `${needlePct}%` }}
            className="pointer-events-none absolute inset-y-0 z-10 w-[2px] -translate-x-1/2 rounded-full bg-[var(--ink-primary)]"
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[var(--ink-primary)] shadow-[0_0_0_2px_var(--surface-raised)]" />
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[var(--ink-primary)] shadow-[0_0_0_2px_var(--surface-raised)]" />
          </span>
        ) : null}
      </div>

      {/* Footer summary + Now reset pill (fixed height, 0px layout shift) */}
      <div className="mt-4 flex min-h-7 items-center justify-between gap-2">
        <p className="min-w-0 truncate text-xs text-[var(--ink-muted)] tabular-nums">
          {summary}
        </p>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              playTick();
              setScrubMinutes(null);
            }}
            className={cn(
              'inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border px-2 font-[family-name:var(--font-mono)] text-xs font-medium transition-opacity duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
              scrubMinutes !== null || isModal
                ? 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-primary)] opacity-100 hover:border-[var(--border-strong)]'
                : 'pointer-events-none border-transparent opacity-0',
            )}
          >
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent-fill)]"
            />
            <span>{t.nowBtn}</span>
          </button>

          {isModal && onDone ? (
            <Button variant="primary" size="sm" onClick={onDone}>
              {t.doneBtn}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Inline always-visible studio timezone comparator inside #contacto right column. */
export function TimezoneComparator() {
  const locale = useLocale();
  const snapshot = useClockSnapshot(locale);
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    let timerId: number | null = null;
    const pulse = () => {
      setHighlighted(true);
      if (timerId !== null) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => setHighlighted(false), 1600);
    };
    if (window.location.hash === '#horarios') {
      timerId = window.setTimeout(pulse, 0);
    }
    window.addEventListener('dotfn:open-timezone', pulse);
    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
      window.removeEventListener('dotfn:open-timezone', pulse);
    };
  }, []);

  return (
    <div
      id="horarios"
      className={cn(
        'mt-5 scroll-mt-24 border-t border-[var(--hairline)] pt-4 transition-colors duration-[var(--dur-base)]',
        highlighted && 'rounded-[var(--radius-xs)] bg-[var(--accent-soft)]/35',
      )}
    >
      <TimezoneBoard snapshot={snapshot} locale={locale} variant="inline" />
    </div>
  );
}

/** Footer trigger opening the Akila-inspired Compare our hours modal on any page. */
export function CompareHoursTrigger() {
  const locale = useLocale();
  const t = TZ_COPY[locale];
  const snapshot = useClockSnapshot(locale);
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          onClick={() => playTick()}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-[var(--radius-xs)] link-underline text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-[var(--dur-micro)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-7"
        >
          <Clock size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-[var(--ink-muted)]" />
          <span>{t.compareBtn}</span>
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-[oklch(0.10_0.008_75_/_0.52)] backdrop-blur-[6px]" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[91] w-[min(480px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-float)] focus:outline-none">
          <Dialog.Title className="sr-only">{t.dialogTitle}</Dialog.Title>
          <Dialog.Description className="sr-only">{t.dialogDesc}</Dialog.Description>
          <TimezoneBoard
            snapshot={snapshot}
            locale={locale}
            variant="modal"
            onDone={() => setOpen(false)}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
