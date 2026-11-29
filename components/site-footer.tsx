import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getFooterPageLinks, getHomeAnchors } from '@/lib/routes';
import { getLocale } from '@/lib/i18n/server';
import type { Locale } from '@/lib/i18n/config';
import { LocaleSwitch } from '@/components/ui/locale-switch';
import { PUBLIC_CITY } from '@/lib/site';
import { LocalArgentinaClock } from '@/components/sections/signature';
import { BrandConstruction } from '@/components/sections/brand-construction';
import { SoundToggle } from '@/components/sound-toggle';

const CHANNELS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dotfn/', external: true },
  { label: 'X (@dotfn_)', href: 'https://x.com/dotfn_', external: true },
  { label: 'GitHub', href: 'https://github.com/dotfn', external: true },
  { label: 'dotfn.contact@gmail.com', href: 'mailto:dotfn.contact@gmail.com', external: false },
] as const;

const FOOTER_LINK_CLASS =
  'inline-flex min-h-11 min-w-11 items-center gap-1 rounded-[var(--radius-xs)] text-sm text-[var(--ink-secondary)] no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)] lg:min-h-8 lg:min-w-6';

const FOOTER_COPY = {
  es: {
    sections: 'Secciones',
    homeSections: 'Secciones de inicio',
    pages: 'Páginas',
    sitePages: 'Páginas del sitio',
    channels: 'Canales',
    contactChannels: 'Canales de contacto',
    madeIn: 'Hecho en',
    language: 'Idioma',
    sound: 'Sonido',
    llms: '/llms.txt',
  },
  en: {
    sections: 'Sections',
    homeSections: 'Home sections',
    pages: 'Pages',
    sitePages: 'Site pages',
    channels: 'Channels',
    contactChannels: 'Contact channels',
    madeIn: 'Made in',
    language: 'Language',
    sound: 'Sound',
    llms: '/en/llms.txt',
  },
};

/** `locale` is only passed where root params do not exist (app/global-not-found.tsx). */
export async function SiteFooter({ locale: forced }: { locale?: Locale } = {}) {
  const locale = forced ?? (await getLocale());
  const t = FOOTER_COPY[locale];
  const HOME_ANCHORS = getHomeAnchors(locale);
  const FOOTER_PAGE_LINKS = getFooterPageLinks(locale);
  return (
    <footer
      id="site-footer"
      className="no-print border-t border-[var(--hairline)] bg-[var(--surface-canvas)]"
    >
      <BrandConstruction />

      <div className="mx-auto max-w-[1160px] px-4 py-[var(--section-y-tight)] sm:px-6 lg:px-12">
        {/* 3-column index: Secciones, Páginas SEO, Canales (2-col on mobile to save height) */}
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 sm:gap-8">
          <div>
            <h2 className="font-[family-name:var(--font-sans)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              {t.sections}
            </h2>
            <nav aria-label={t.homeSections} className="mt-2 flex flex-col items-start gap-1 sm:mt-3">
              {HOME_ANCHORS.map((anchor) => (
                <Link key={anchor.id} href={anchor.href} className={FOOTER_LINK_CLASS}>
                  {anchor.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-sans)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              {t.pages}
            </h2>
            <nav aria-label={t.sitePages} className="mt-2 flex flex-col items-start gap-1 sm:mt-3">
              {FOOTER_PAGE_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={FOOTER_LINK_CLASS}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <h2 className="font-[family-name:var(--font-sans)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              {t.channels}
            </h2>
            <nav aria-label={t.contactChannels} className="mt-2 flex flex-col items-start gap-1 sm:mt-3">
              {CHANNELS.map((channel) => (
                <a
                  key={channel.label}
                  href={channel.href}
                  target={channel.external ? '_blank' : undefined}
                  rel={channel.external ? 'noopener noreferrer' : undefined}
                  className={FOOTER_LINK_CLASS}
                >
                  <span>{channel.label}</span>
                  {channel.external ? (
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  ) : null}
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Bottom signature bar: location + local time, sound preference, copyright + llms.txt */}
        <div data-dock-avoid className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[var(--hairline)] pt-5 text-xs font-medium text-[var(--ink-muted)] sm:mt-10 sm:flex-row sm:items-center sm:pt-6">
          {/* TODO(nicolas): confirmar ciudad pública (Mar del Plata vs Buenos Aires) */}
          <span className="inline-flex flex-wrap items-center gap-2">
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
              aria-hidden="true"
            />
            <span>
              {t.madeIn} {PUBLIC_CITY}
            </span>
            <LocalArgentinaClock />
          </span>

          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2">
              <span>{t.language}</span>
              <LocaleSwitch id="footer" />
            </span>

            <span className="inline-flex items-center gap-2">
              <span>{t.sound}</span>
              <SoundToggle id="soundToggleFooter" />
            </span>

            <span>
              Nicolás Jiménez © {new Date().getFullYear()} ·{'\u00A0'}
              <a
                href={t.llms}
                className="inline-flex min-h-11 min-w-11 items-center rounded-[var(--radius-xs)] font-[family-name:var(--font-sans)] text-[var(--ink-secondary)] no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)] lg:min-h-8 lg:min-w-0"
              >
                llms.txt
              </a>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
