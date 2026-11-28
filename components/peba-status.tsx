'use client';

import { useSyncExternalStore } from 'react';
import { CalendarClock } from 'lucide-react';

function classStartFor(date: Date) {
  const d = new Date(date);
  d.setHours(18, 30, 0, 0);
  return d;
}

function classEndFor(date: Date) {
  const d = new Date(date);
  d.setHours(20, 30, 0, 0);
  return d;
}

function formatEsAr(date: Date) {
  return date.toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function computeStatus(now: Date): string {
  const start = new Date(2026, 8, 1);
  const end = new Date(2026, 9, 20, 20, 30);

  if (now > end) return 'El curso ya terminó. ¡Gracias por venir!';
  if (now < start) return `Primera clase: ${formatEsAr(start)}, 18:30 hs.`;

  const d = new Date(now);
  const diff = (2 - d.getDay() + 7) % 7;
  const thisTuesday = new Date(d);
  thisTuesday.setDate(d.getDate() + diff);
  const classStart = classStartFor(thisTuesday);
  const classEnd = classEndFor(thisTuesday);

  if (now >= classStart && now <= classEnd) return 'Estamos en vivo ahora. ¡Entrá!';
  if (now < classStart) return `Próxima clase: ${formatEsAr(thisTuesday)}, 18:30 hs.`;

  const nextTuesday = new Date(thisTuesday);
  nextTuesday.setDate(thisTuesday.getDate() + 7);
  return `Próxima clase: ${formatEsAr(nextTuesday)}, 18:30 hs.`;
}

const subscribe = () => () => {};

export function PebaStatus() {
  const text = useSyncExternalStore(
    subscribe,
    () => computeStatus(new Date()),
    () => 'Calculando próxima clase…',
  );

  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-pill)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-4 py-3 text-sm font-medium text-[var(--accent-ink)]">
      <CalendarClock size={16} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}
