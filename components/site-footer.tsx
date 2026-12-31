import Link from 'next/link';
import { ArrowUpRight, Mail } from 'lucide-react';
import { getLocale } from '@/lib/i18n/server';
import { localizePath, type Locale } from '@/lib/i18n/config';
import { PUBLIC_CITY } from '@/lib/site';
import { BrandMark } from '@/components/ui/brand-mark';
import { LocaleSwitch } from '@/components/ui/locale-switch';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { BrandConstruction } from '@/components/sections/brand-construction';
import { LocalArgentinaClock } from '@/components/sections/signature';
import { CompareHoursTrigger } from '@/components/sections/timezone-comparator';
import {
  FooterAskAgent,
  FooterQuickMessage,
  FooterThemePill,
} from '@/components/sections/footer-controls';
import { SoundToggle } from '@/components/sound-toggle';

const FOOTER_LINK_CLASS =
  'inline-flex min-h-11 min-w-11 items-center gap-2 rounded-[var(--radius-xs)] link-underline text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] focus-visible:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)] lg:min-h-8 lg:min-w-6';

const FOOTER_COPY = {
  es: {
    startProject: 'Iniciar un proyecto',
    work: 'Trabajo',
    workAll: 'Ver todos',
    site: 'Sitio',
    more: 'Recursos',
    socials: 'Redes',
    stack: 'Stack',
    journey: 'Trayectoria',
    process: 'Proceso',
    who: 'Quién',
    about: 'Sobre mí',
    cv: 'CV',
    contact: 'Contacto',
    links: 'Links',
    privacy: 'Privacidad',
    forAgents: 'Para agentes IA',
    llmsHref: '/llms.txt',
  },
  en: {
    startProject: 'Start a project',
    work: 'Work',
    workAll: 'All projects',
    site: 'Site',
    more: 'More',
    socials: 'Socials',
    stack: 'Stack',
    journey: 'Journey',
    process: 'Process',
    who: 'Who',
    about: 'About',
    cv: 'CV',
    contact: 'Contact',
    links: 'Links',
    privacy: 'Privacy',
    forAgents: 'For AI agents',
    llmsHref: '/en/llms.txt',
  },
} as const;

const WORK_LINKS = [
  { label: 'BondiMDP', path: '/proyectos/bondimdp' },
  { label: 'Macroblank', path: '/proyectos/dotfn-macroblank' },
  { label: 'dotphin', path: '/proyectos/dotphin' },
  { label: 'lumus-control', path: '/proyectos/lumus-control' },
  { label: 'brewmenu', path: '/proyectos/brewmenu' },
] as const;

/** `locale` is only passed where root params do not exist (app/global-not-found.tsx). */
export async function SiteFooter({ locale: forced }: { locale?: Locale } = {}) {
  const locale = forced ?? (await getLocale());
  const t = FOOTER_COPY[locale];

  const siteLinks = [
    { label: t.stack, href: localizePath('/#stack', locale) },
    { label: t.journey, href: localizePath('/#trayectoria', locale) },
    { label: t.process, href: localizePath('/#proceso', locale) },
    { label: t.who, href: localizePath('/#quien', locale) },
    { label: t.about, href: localizePath('/about', locale) },
    { label: t.cv, href: localizePath('/cv', locale) },
    { label: t.contact, href: localizePath('/contact', locale) },
  ];

  return (
    <footer
      id="site-footer"
      className="no-print border-t border-[var(--hairline)] bg-[var(--surface-canvas)]"
    >
      <BrandConstruction />

      <div className="mx-auto max-w-[1160px] px-4 pt-12 pb-8 sm:px-6 sm:pt-16 sm:pb-10 lg:px-12">
        {/* Main Akila-inspired 2-zone footer: Left 5 cols (brand, clock, agent, quick note) · Right 7 cols (4-col index) */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left 5 columns */}
          <div className="flex flex-col lg:col-span-5">
            <Link
              href={localizePath('/', locale)}
              aria-label="dotfn"
              className="inline-flex w-fit items-center rounded-[var(--radius-xs)] text-[var(--ink-primary)] pointer-coarse:min-h-11 pointer-coarse:min-w-11 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)]"
            >
              <BrandMark size="md" />
            </Link>

            {/* Primary underlined quick links */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link
                href={localizePath('/#contacto', locale)}
                className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--ink-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-8"
              >
                {t.startProject}
              </Link>
              <a
                href="mailto:dotfn.contact@gmail.com"
                className="inline-flex min-h-11 items-center text-sm font-medium text-[var(--ink-primary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-8"
              >
                dotfn.contact@gmail.com
              </a>
            </div>

            {/* Live Mar del Plata clock + Compare our hours modal trigger */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ink-muted)]">
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-fill)]"
                />
                <span>{PUBLIC_CITY}</span>
                <LocalArgentinaClock />
              </span>
              <CompareHoursTrigger />
            </div>

            {/* Ask the agent quick pills */}
            <FooterAskAgent />

            {/* Honest 1-line direct message pill bar */}
            <FooterQuickMessage />
          </div>

          {/* Right 7 columns: 4 balanced link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-7">
            <div>
              <h2 className="text-xs font-medium text-[var(--ink-muted)]">{t.work}</h2>
              <nav aria-label={t.work} className="mt-3 flex flex-col items-start gap-1">
                {WORK_LINKS.map((item) => (
                  <Link
                    key={item.path}
                    href={localizePath(item.path, locale)}
                    className={FOOTER_LINK_CLASS}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href={localizePath('/proyectos', locale)}
                  className={FOOTER_LINK_CLASS}
                >
                  {t.workAll}
                </Link>
              </nav>
            </div>

            <div>
              <h2 className="text-xs font-medium text-[var(--ink-muted)]">{t.site}</h2>
              <nav aria-label={t.site} className="mt-3 flex flex-col items-start gap-1">
                {siteLinks.map((item) => (
                  <Link key={item.href} href={item.href} className={FOOTER_LINK_CLASS}>
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div>
              <h2 className="text-xs font-medium text-[var(--ink-muted)]">{t.more}</h2>
              <nav aria-label={t.more} className="mt-3 flex flex-col items-start gap-1">
                <Link
                  href={localizePath('/links', locale)}
                  className={FOOTER_LINK_CLASS}
                >
                  {t.links}
                </Link>
                <a
                  href="https://mardelplata.dev.ar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={FOOTER_LINK_CLASS}
                >
                  <span>Mardelplata.dev</span>
                  <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                </a>
                <Link
                  href={localizePath('/privacy', locale)}
                  className={FOOTER_LINK_CLASS}
                >
                  {t.privacy}
                </Link>
                <a href={t.llmsHref} className={FOOTER_LINK_CLASS}>
                  llms.txt
                </a>
              </nav>
            </div>

            <div>
              <h2 className="text-xs font-medium text-[var(--ink-muted)]">{t.socials}</h2>
              <nav aria-label={t.socials} className="mt-3 flex flex-col items-start gap-1">
                <a
                  href="https://www.linkedin.com/in/dotfn/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={FOOTER_LINK_CLASS}
                >
                  <LinkedInIcon size={14} aria-hidden="true" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="https://x.com/dotfn_"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={FOOTER_LINK_CLASS}
                >
                  <XIcon size={14} aria-hidden="true" />
                  <span>X</span>
                </a>
                <a
                  href="https://github.com/dotfn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={FOOTER_LINK_CLASS}
                >
                  <GithubIcon size={14} aria-hidden="true" />
                  <span>GitHub</span>
                </a>
                <a href="mailto:dotfn.contact@gmail.com" className={FOOTER_LINK_CLASS}>
                  <Mail size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>Email</span>
                </a>
              </nav>
            </div>
          </div>
        </div>

        {/* Bottom signature bar: Brand + copyright left; AI agents / llms.txt + Locale + Sound + 3-way Theme pill right */}
        <div
          data-dock-avoid
          className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[var(--hairline)] pt-6 text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center"
        >
          <span className="inline-flex items-center gap-3">
            <BrandMark size="sm" />
            <span>© {new Date().getFullYear()} Nicolás Jiménez</span>
          </span>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-2">
              <span>{t.forAgents}</span>
              <span aria-hidden="true">/</span>
              <a
                href={t.llmsHref}
                className="inline-flex min-h-11 items-center rounded-[var(--radius-xs)] link-underline font-[family-name:var(--font-mono)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] lg:min-h-7"
              >
                llms.txt
              </a>
            </span>

            <LocaleSwitch id="footer" />
            <SoundToggle id="soundToggleFooter" />
            <FooterThemePill />
          </div>
        </div>
      </div>
    </footer>
  );
}
