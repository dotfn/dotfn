'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Bike, Mail, Users } from 'lucide-react';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { DotfnEmblem } from '@/components/logos/journey-logos';
import { getProjects } from '@/lib/content';
import { AskNicoLink } from '@/components/assistant/ask-nico';
import { DevelopedPhotoDialog } from '@/components/sections/quien/developed-photo-dialog';
import { FilmReel } from '@/components/sections/quien/film-reel';
import type { ReelScreenRect } from '@/components/sections/quien/reel-engine';
import { Button } from '@/components/ui/button';
import { playTick } from '@/lib/sound';
import { useLocale } from '@/components/i18n/locale-provider';

/** Social doors, from data/profile.json. */
const SOCIALS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dotfn', Icon: LinkedInIcon },
  { label: 'GitHub', href: 'https://github.com/dotfn', Icon: GithubIcon },
  { label: 'X', href: 'https://x.com/dotfn_', Icon: XIcon },
  { label: 'Email', href: 'mailto:dotfn.contact@gmail.com', Icon: Mail },
] as const;

/** Drafting-grid panel shared by every block of the aside (same discipline as the Ficha). */
const PANEL = 'border-l border-t border-[var(--grid-major)] bg-[var(--surface-canvas)] px-6 py-5';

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
    role: 'Full Stack Engineer · Mar del Plata',
    socials: 'Redes y contacto',
    built: 'Lo que construí',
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
    role: 'Full Stack Engineer · Mar del Plata',
    socials: 'Socials and contact',
    built: 'Things I built',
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
  const locale = useLocale();
  const t = WHO_COPY[locale];
  // Live products only (with a public site), in the site's own order.
  const shipped = getProjects(locale).filter((project) => project.url && !project.archive);
  const sectionRef = useRef<HTMLElement>(null);
  const [stripPinned, setStripPinned] = useState(false);
  const [highlightedFrame, setHighlightedFrame] = useState<string | null>(null);
  const [developedFrame, setDevelopedFrame] = useState<string | null>(null);
  const frameRectGetterRef = useRef<((id: string) => ReelScreenRect | null) | null>(null);

  const registerFrameRectGetter = useCallback(
    (getter: ((id: string) => ReelScreenRect | null) | null) => {
      frameRectGetterRef.current = getter;
    },
    [],
  );

  const getFrameOriginRect = useCallback(
    (id: string) => frameRectGetterRef.current?.(id) ?? null,
    [],
  );

  const handleOpenFrame = (id: string) => {
    playTick();
    setHighlightedFrame(id);
    setDevelopedFrame(id);
  };

  const handleFocusBike = () => {
    playTick();
    setStripPinned(true);
    setHighlightedFrame('bici');
    setDevelopedFrame('bici');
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
      className="relative isolate mt-[var(--section-y)] scroll-mt-[68px] overflow-x-clip border-y border-[var(--hairline)] py-[var(--section-y-tight)] md:scroll-mt-[60px]"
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
              onSelectFrame={handleOpenFrame}
              onRegisterFrameRectGetter={registerFrameRectGetter}
            />

            <DevelopedPhotoDialog
              frameId={developedFrame}
              getOriginRect={getFrameOriginRect}
              onSelectFrame={(id) => {
                setHighlightedFrame(id);
                setDevelopedFrame(id);
              }}
              onClose={() => setDevelopedFrame(null)}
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

          {/* Right 5 columns: who, the Ficha and what I shipped, stacked on the drafting grid.
              Sticky on desktop while the reel and the copy scroll by (`.who-aside`). */}
          <aside className="who-aside min-w-0 space-y-2 lg:col-span-5" aria-label={t.aside}>
            {/* Identity: portrait, name, role and social doors */}
            <div className={PANEL}>
              <div className="flex items-center gap-4">
                <Image
                  src="/contact-profile.jpg"
                  alt=""
                  width={48}
                  height={48}
                  className="h-12 w-12 shrink-0 rounded-[var(--radius-sm)] object-cover"
                />
                <div className="min-w-0">
                  <p className="text-base font-semibold leading-tight text-[var(--ink-primary)]">
                    Nicolás Jiménez
                  </p>
                  <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{t.role}</p>
                </div>
              </div>
              {/* Hairline cells in the spec-sheet language (not the site's tactile pills) */}
              <ul
                aria-label={t.socials}
                className="mt-4 grid grid-cols-4 border-t border-l border-[var(--grid-major)]"
              >
                {SOCIALS.map(({ label, href, Icon }) => (
                  <li key={label} className="border-r border-b border-[var(--grid-major)]">
                    <a
                      href={href}
                      {...(href.startsWith('http')
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                      aria-label={label}
                      title={label}
                      className="group/social flex min-h-11 items-center justify-center gap-1.5 px-1 text-[var(--ink-secondary)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] focus-visible:bg-[var(--accent-soft)] focus-visible:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      <Icon size={15} aria-hidden="true" className="shrink-0" />
                      <span className="hidden font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.02em] sm:inline">
                        {label}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Ficha panel — exact drafting-grid discipline from BrandConstruction */}
            <div className={PANEL}>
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

            {/* Shipped products, each straight to its live site */}
            <div className={PANEL}>
              <p className={MONO_LABEL}>{t.built}</p>
              <ul className="mt-3">
                {shipped.map((project) => (
                  <li key={project.id}>
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/site -mx-2 flex min-h-11 items-center gap-3 rounded-[var(--radius-xs)] px-2 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--surface-subtle)] lg:min-h-9"
                    >
                      {project.icon ? (
                        <Image
                          src={project.icon}
                          alt=""
                          width={20}
                          height={20}
                          className="h-5 w-5 shrink-0 rounded-[5px] object-cover"
                        />
                      ) : (
                        <span className="inline-flex h-5 w-5 shrink-0 overflow-hidden rounded-[5px]">
                          <DotfnEmblem size="sm" framed={false} decorative />
                        </span>
                      )}
                      <span className="shrink-0 whitespace-nowrap text-sm font-medium text-[var(--ink-primary)]">
                        {project.name}
                      </span>
                      <span
                        aria-hidden="true"
                        className="min-w-3 flex-1 border-b border-dotted border-[var(--grid-guide)]"
                      />
                      <span className="min-w-0 truncate font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] transition-colors duration-[var(--dur-micro)] group-hover/site:text-[var(--accent-ink)]">
                        {project.url!.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                      </span>
                      <ArrowUpRight
                        size={14}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="shrink-0 text-[var(--ink-muted)] group-hover/site:text-[var(--accent-ink)]"
                      />
                    </a>
                  </li>
                ))}
              </ul>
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
