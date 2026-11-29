'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bike, Users } from 'lucide-react';
import { AskNicoInline } from '@/components/assistant/ask-nico';
import { useAssistant } from '@/components/assistant/assistant-context';
import { FilmStrip } from '@/components/sections/quien/film-strip';
import { Button } from '@/components/ui/button';
import { playTick } from '@/lib/sound';
import { useLocale } from '@/components/i18n/locale-provider';

const MONO_LABEL =
  'shrink-0 font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.08em] text-[var(--accent-ink)]';

function LiveMdpClockValue() {
  const [time, setTime] = useState<string>('--:-- ART');

  useEffect(() => {
    const format = () =>
      `${new Intl.DateTimeFormat('es-AR', {
        timeZone: 'America/Argentina/Buenos_Aires',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date())} ART`;

    const initId = window.setTimeout(() => setTime(format()), 0);
    const intervalId = window.setInterval(() => setTime(format()), 30_000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(intervalId);
    };
  }, []);

  return <span className="tabular-nums">{time}</span>;
}

const WHO_COPY = {
  es: {
    index: '05 / Quién hace el trabajo',
    hello: 'Hola, soy Nico.',
    leadStrong: 'Diseño, programo y llevo a producción desde Mar del Plata.',
    leadRest: 'Cuando escribís, te contesta la misma persona que después escribe el código.',
    lifeLead:
      'Fuera de la compu ando en bici por la costa, escucho de todo y me muevo en la comunidad tech de Mardel.',
    lifeStrong: 'En la bici voy tranqui y de golpe meto un arrancón.',
    lifeTail: 'Con los proyectos me pasa igual: exploro con calma y, cuando veo el camino, acelero.',
    offline: 'Fuera de la compu',
    bike: 'Bici por la costa',
    aside: 'Ficha y asistente',
    sheet: 'Ficha',
    rows: [
      { term: 'Base', value: 'Mar del Plata' },
      { term: 'Hora local', value: 'clock' },
      { term: 'Idiomas', value: 'Español, inglés' },
      { term: 'Ritmo', value: 'Tranqui y con arrancones' },
      { term: 'Proyectos', value: 'Varios a la vez' },
    ],
  },
  en: {
    index: '05 / Who does the work',
    hello: "Hi, I'm Nico.",
    leadStrong: 'I design, build and ship from Mar del Plata.',
    leadRest: 'When you write, you get the same person who will later write the code.',
    lifeLead:
      'Away from the computer I ride my bike along the coast, listen to a bit of everything and hang out with the Mardel tech community.',
    lifeStrong: 'On the bike I cruise, then out of nowhere I sprint.',
    lifeTail: 'Projects work the same way: I explore calmly, and once I see the path, I speed up.',
    offline: 'Away from the computer',
    bike: 'Biking the coast',
    aside: 'Fact sheet and assistant',
    sheet: 'Fact sheet',
    rows: [
      { term: 'Base', value: 'Mar del Plata' },
      { term: 'Local time', value: 'clock' },
      { term: 'Languages', value: 'Spanish, English' },
      { term: 'Pace', value: 'Easy, with sprints' },
      { term: 'Projects', value: 'Several at once' },
    ],
  },
} satisfies Record<string, { rows: ReadonlyArray<{ term: string; value: string | 'clock' }> } & Record<string, unknown>>;


export function WhoDoesTheWork() {
  const t = WHO_COPY[useLocale()];
  const sectionRef = useRef<HTMLElement>(null);
  const { prepare } = useAssistant();
  const [stripPinned, setStripPinned] = useState(false);
  const [highlightedFrame, setHighlightedFrame] = useState<string | null>(null);

  // Intent-driven prefetch when "Quién hace el trabajo" enters viewport
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        prepare();
        observer.disconnect();
      },
      { rootMargin: '200px 0px', threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [prepare]);

  const handleFocusBike = () => {
    playTick();
    setStripPinned(true);
    setHighlightedFrame('bici');
    const mobileFrame = document.getElementById('quien-frame-bici');
    if (mobileFrame && window.innerWidth < 768) {
      mobileFrame.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="quien"
      aria-labelledby="quien-heading"
      className="relative isolate mt-[var(--section-y)] scroll-mt-20 overflow-x-clip border-y border-[var(--hairline)] py-[var(--section-y-tight)]"
    >
      {/* Subtle drafting grid echoed from the footer construction band */}
      <div
        aria-hidden="true"
        className="drafting-grid pointer-events-none absolute inset-0 -z-10 opacity-70"
      />

      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-12">
        <p className="mb-6 font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--accent-ink)]">
          {t.index}
        </p>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 7 columns: 35mm film strip, human copy & 2 real links */}
          <div className="min-w-0 lg:col-span-7">
            <FilmStrip
              pinnedOpen={stripPinned}
              highlightedId={highlightedFrame}
              onTogglePinned={() => {
                playTick();
                setStripPinned((prev) => !prev);
              }}
              onSelectFrame={(id) => {
                playTick();
                setHighlightedFrame((prev) => (prev === id ? null : id));
              }}
            />

            <h2
              id="quien-heading"
              className="mt-8 text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]"
            >
              {t.hello}
            </h2>

            <p className="mt-4 max-w-[58ch] text-base leading-[1.55] text-[var(--ink-secondary)] sm:text-[17px]">
              <strong className="font-semibold text-[var(--ink-primary)]">
                {t.leadStrong}
              </strong>{' '}
              {t.leadRest}
            </p>

            <p className="mt-4 max-w-[58ch] text-base leading-[1.55] text-[var(--ink-secondary)] sm:text-[17px]">
              {t.lifeLead}{' '}
              <strong className="font-semibold text-[var(--ink-primary)]">
                {t.lifeStrong}
              </strong>{' '}
              {t.lifeTail}
            </p>

            <nav aria-label={t.offline} className="mt-6 flex flex-wrap items-center gap-6">
              <Button variant="link" size="md" onClick={handleFocusBike}>
                <Bike size={16} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-[var(--ink-primary)]">{t.bike}</span>
              </Button>

              <Button
                href="https://mardelplata.dev.ar"
                target="_blank"
                rel="noopener noreferrer"
                variant="link"
                size="md"
              >
                <Users size={16} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-[var(--ink-primary)]">Mardelplata.dev</span>
                <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </nav>
          </div>

          {/* Right 5 columns: Ficha on the drafting grid + inline Preguntale a Nico */}
          <aside className="min-w-0 space-y-6 lg:col-span-5" aria-label={t.aside}>
            {/* Ficha panel — exact drafting-grid discipline from BrandConstruction */}
            <div className="border-l border-t border-[var(--grid-major)] bg-[var(--surface-canvas)] px-6 py-5">
              <p className={MONO_LABEL}>{t.sheet}</p>
              <dl className="mt-3">
                {t.rows.map((row) => (
                  <div key={row.term} className="flex items-baseline gap-3 py-2">
                    <dt className={MONO_LABEL}>{row.term}</dt>
                    <span
                      aria-hidden="true"
                      className="min-w-4 flex-1 border-b border-dotted border-[var(--grid-guide)]"
                    />
                    <dd className="shrink-0 text-right text-sm font-medium text-[var(--ink-primary)]">
                      {row.value === 'clock' ? <LiveMdpClockValue /> : row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Inline Preguntale a Nico resting on the drafting grid (sibling panel, zero nesting) */}
            <div className="border-l border-t border-[var(--grid-major)] bg-[var(--surface-canvas)] px-6 py-5">
              <AskNicoInline />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
