import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { FOOTER_PAGE_LINKS, HOME_ANCHORS } from '@/lib/routes';
import { PUBLIC_CITY } from '@/lib/site';
import { FooterSignature, LocalArgentinaClock } from '@/components/sections/signature';
import { SoundToggle } from '@/components/sound-toggle';

const CHANNELS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/dotfn/', external: true },
  { label: 'X (@dotfn_)', href: 'https://x.com/dotfn_', external: true },
  { label: 'GitHub', href: 'https://github.com/dotfn', external: true },
  { label: 'dotfn.contact@gmail.com', href: 'mailto:dotfn.contact@gmail.com', external: false },
] as const;

const FOOTER_LINK_CLASS =
  'inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-xs)] text-sm text-[var(--ink-secondary)] no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)] lg:min-h-8';

export function SiteFooter() {
  return (
    <footer
      id="site-footer"
      className="no-print border-t border-[var(--hairline)] bg-[var(--surface-canvas)]"
    >
      <div className="mx-auto max-w-[1160px] px-4 py-[var(--section-y-tight)] sm:px-6 lg:px-12">
        <FooterSignature />

        {/* 3-column index: Secciones, Páginas SEO, Canales */}
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <h2 className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Secciones
            </h2>
            <nav aria-label="Secciones de inicio" className="mt-3 flex flex-col items-start gap-1">
              {HOME_ANCHORS.map((anchor) => (
                <Link key={anchor.id} href={anchor.href} className={FOOTER_LINK_CLASS}>
                  {anchor.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Páginas
            </h2>
            <nav aria-label="Páginas del sitio" className="mt-3 flex flex-col items-start gap-1">
              {FOOTER_PAGE_LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={FOOTER_LINK_CLASS}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h2 className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              Canales
            </h2>
            <nav aria-label="Canales de contacto" className="mt-3 flex flex-col items-start gap-1">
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
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--hairline)] pt-6 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center">
          {/* TODO(nicolas): confirmar ciudad pública (Mar del Plata vs Buenos Aires) */}
          <span className="inline-flex flex-wrap items-center gap-2">
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
              aria-hidden="true"
            />
            <span>Hecho en {PUBLIC_CITY}</span>
            <LocalArgentinaClock />
          </span>

          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-2">
              <span>Sonido</span>
              <SoundToggle id="soundToggleFooter" />
            </span>

            <span>
              Nicolás Jiménez © {new Date().getFullYear()} ·{'\u00A0'}
              <a
                href="/llms.txt"
                className="inline-flex min-h-11 items-center rounded-[var(--radius-xs)] text-[var(--ink-secondary)] no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)] lg:min-h-8"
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
