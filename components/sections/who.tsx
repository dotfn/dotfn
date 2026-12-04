'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Bike, Users } from 'lucide-react';
import { AskNicoLink } from '@/components/assistant/ask-nico';
import { FilmReel } from '@/components/sections/quien/film-reel';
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
    hello: 'Hola, soy Nico.',
    leadStrong:
      'Diseño y programo productos digitales desde Mar del Plata, sin agencias ni gente en el medio.',
    leadRest:
      'Si me escribís para armar algo, hablás conmigo de punta a punta: la misma persona que se sienta a entender tu negocio es la que después diseña las pantallas y escribe el código hasta dejarlo en producción.',
    craftLead:
      'Paso de Figma al código (web, apps o flujos con IA) eligiendo lo que de verdad le sirve a tu proyecto, no lo que a mí me quede más cómodo.',
    craftStrong:
      'Me apoyo en IA todos los días para sacar en días cosas que antes llevaban meses, pero las decisiones las tomo yo.',
    craftTail:
      'Y si veo que hay una vuelta más simple que te ahorra tiempo o plata, te lo voy a decir de entrada.',
    lifeLead:
      'Fuera de la pantalla me gusta ir a hacer trekking a la sierra, caminar por la naturaleza, disfrutar del aire libre y salir a andar en bici por la costa.',
    lifeStrong: 'Conectar con esa parte me baja un cambio y me deja pensar con claridad.',
    lifeTail:
      'En el trabajo busco lo mismo, por eso agarro pocos proyectos a la vez: prefiero meterme de lleno en el tuyo y hacerlo bien antes que taparme de cosas a medias.',
    offline: 'Fuera de la compu',
    bike: 'Bici por la costa',
    aside: 'Ficha',
    sheet: 'Ficha',
    rows: [
      { term: 'Base', value: 'Mar del Plata' },
      { term: 'Hora local', value: 'clock' },
      { term: 'Idiomas', value: 'Español, inglés' },
      { term: 'Trato', value: '1 a 1, sin intermediarios' },
      { term: 'Capacidad', value: 'Pocos proyectos a la vez' },
      { term: 'Afuera', value: 'Sierra, naturaleza y bici' },
    ],
  },
  en: {
    hello: "Hi, I'm Nico.",
    leadStrong:
      'I design and build digital products from Mar del Plata, with no agency layers and nobody in between.',
    leadRest:
      'If you reach out to build something, you talk to me end to end: the same person sitting down to understand your business is the one designing the screens and writing the code all the way to production.',
    craftLead:
      'I move from Figma into code (web, native apps or AI workflows) picking what actually fits your project, not just what I feel like using.',
    craftStrong:
      'I lean on AI every day to ship in days what used to take months, while making every call myself.',
    craftTail:
      'And if I see a simpler route that saves you time or money, I will tell you upfront.',
    lifeLead:
      'Away from the screen I like hiking in the hills, walking in nature, being outdoors and riding my bike along the coast.',
    lifeStrong: 'Connecting with that side slows things down and helps me think clearly.',
    lifeTail:
      'I work the same way, which is why I take on a few projects at once: I would rather go all in on yours and get it right than juggle ten things halfway.',
    offline: 'Away from the computer',
    bike: 'Biking the coast',
    aside: 'Fact sheet',
    sheet: 'Fact sheet',
    rows: [
      { term: 'Base', value: 'Mar del Plata' },
      { term: 'Local time', value: 'clock' },
      { term: 'Languages', value: 'Spanish, English' },
      { term: 'Setup', value: '1-on-1, no middlemen' },
      { term: 'Capacity', value: 'Few projects at once' },
      { term: 'Offline', value: 'Hills, nature & bike' },
    ],
  },
} satisfies Record<string, { rows: ReadonlyArray<{ term: string; value: string | 'clock' }> } & Record<string, unknown>>;


export function WhoDoesTheWork() {
  const t = WHO_COPY[useLocale()];
  const sectionRef = useRef<HTMLElement>(null);
  const [stripPinned, setStripPinned] = useState(false);
  const [highlightedFrame, setHighlightedFrame] = useState<string | null>(null);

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
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 7 columns: 35mm film strip, human copy & 2 real links */}
          <div className="min-w-0 lg:col-span-7">
            <FilmReel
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
              {t.craftLead}{' '}
              <strong className="font-semibold text-[var(--ink-primary)]">
                {t.craftStrong}
              </strong>{' '}
              {t.craftTail}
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

          {/* Right 5 columns: Ficha on the drafting grid + a small door to the Ask Nico panel */}
          <aside className="min-w-0 space-y-2 lg:col-span-5" aria-label={t.aside}>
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

            <div className="px-6">
              <AskNicoLink />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
