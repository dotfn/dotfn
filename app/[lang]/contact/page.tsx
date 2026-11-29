import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Mail } from 'lucide-react';
import { PUBLIC_LOCATION, pageMetadata } from '@/lib/site';
import { localizePath } from '@/lib/i18n/config';
import { getLocale } from '@/lib/i18n/server';
import { contactSchema } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { CopyEmailButton } from '@/components/copy-email-button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

const META = {
  es: {
    title: 'Contacto · Nicolás Jiménez (dotfn)',
    description:
      'Hablá directo con Nicolás Jiménez (dotfn) por LinkedIn, X o email desde Mar del Plata, Argentina. Respuesta en menos de 24 h.',
  },
  en: {
    title: 'Contact · Nicolás Jiménez (dotfn)',
    description:
      'Reach Nicolás Jiménez (dotfn) directly on LinkedIn, X or email, in Mar del Plata, Argentina. Replies in under 24 h.',
  },
};

const COPY = {
  es: {
    home: 'Inicio',
    here: 'Contacto',
    h1: 'Hablemos',
    lead: 'Disponible para proyectos full stack, UX/UI y flujos con IA. Escribime directo por LinkedIn, X o email y te respondo en menos de 24 h.',
    linkedin: 'Hablemos por LinkedIn',
    xDm: 'Mandame un DM en X',
    direct: 'Contacto directo',
    nap: 'Datos de contacto (NAP)',
    name: 'Nombre',
    location: 'Ubicación',
    response: 'Tiempo de respuesta',
    responseValue: 'menos de 24 h',
  },
  en: {
    home: 'Home',
    here: 'Contact',
    h1: "Let's talk",
    lead: "Available for full stack, UX/UI and AI workflow projects. Message me directly on LinkedIn, X or email and I'll reply in under 24 h.",
    linkedin: "Let's talk on LinkedIn",
    xDm: 'DM me on X',
    direct: 'Direct contact',
    nap: 'Contact details (NAP)',
    name: 'Name',
    location: 'Location',
    response: 'Response time',
    responseValue: 'under 24 h',
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({ locale, ...META[locale], path: '/contact' });
}

const CHANNELS = [
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/dotfn',
    href: 'https://www.linkedin.com/in/dotfn/',
    icon: LinkedInIcon,
    external: true,
  },
  {
    label: 'X',
    value: 'x.com/dotfn_',
    href: 'https://x.com/dotfn_',
    icon: XIcon,
    external: true,
  },
  {
    label: 'GitHub',
    value: 'github.com/dotfn',
    href: 'https://github.com/dotfn',
    icon: GithubIcon,
    external: true,
  },
  {
    label: 'Email',
    value: 'dotfn.contact@gmail.com',
    href: 'mailto:dotfn.contact@gmail.com',
    icon: Mail,
    external: false,
  },
];

export default async function ContactPage() {
  const locale = await getLocale();
  const t = COPY[locale];
  return (
    <>
      <JsonLd data={contactSchema(locale)} />
      <SiteHeader />

      <PageViewTransition>
        <main id="main" className="mx-auto max-w-[680px] px-4 py-16 sm:px-6 sm:py-24">
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <li>
                <Link
                  href={localizePath('/', locale)}
                  className="inline-flex min-h-11 min-w-11 items-center rounded-[var(--radius-xs)] text-[var(--ink-muted)] no-underline transition-colors duration-[var(--dur-micro)] hover:text-[var(--ink-primary)] lg:min-h-8 lg:min-w-0"
                >
                  {t.home}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-[var(--ink-secondary)]">
                {t.here}
              </li>
            </ol>
          </nav>

          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            {t.here}
          </span>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--ink-primary)]">
            {t.h1}
          </h1>

          <p className="mt-6 max-w-[56ch] text-lg leading-[1.6] text-[var(--ink-secondary)]">
            {t.lead}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              href="https://www.linkedin.com/in/dotfn/"
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="md"
              magnetic
            >
              <LinkedInIcon size={16} aria-hidden="true" />
              <span>{t.linkedin}</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Button>
            <Button
              href="https://x.com/dotfn_"
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="md"
            >
              <XIcon size={16} aria-hidden="true" />
              <span>{t.xDm}</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Button>
            <CopyEmailButton />
          </div>

          <h2 className="mt-12 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            {t.direct}
          </h2>
          <ul className="grouped-list mt-3">
            {CHANNELS.map((ch) => {
              const Icon = ch.icon;
              return (
                <li key={ch.label} className="grouped-row">
                  <a
                    href={ch.href}
                    target={ch.external ? '_blank' : undefined}
                    rel={ch.external ? 'noopener noreferrer' : undefined}
                    className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-micro)] hover:bg-[var(--surface-subtle)]"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon
                        size={16}
                        strokeWidth={1.75}
                        className="shrink-0 text-[var(--ink-muted)]"
                        aria-hidden="true"
                      />
                      <span className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="text-sm font-semibold text-[var(--ink-primary)]">
                          {ch.label}
                        </span>
                        <span className="truncate font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                          {ch.value}
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.75}
                      className="shrink-0 text-[var(--ink-muted)]"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              );
            })}
          </ul>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            {t.nap}
          </h2>
          <dl className="grouped-list mt-3">
            <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
              <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                {t.name}
              </dt>
              <dd className="text-sm font-medium text-[var(--ink-primary)]">
                Nicolás Jiménez (dotfn)
              </dd>
            </div>
            <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
              <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                {t.location}
              </dt>
              {/* TODO(nicolas): confirmar ciudad pública */}
              <dd className="text-sm font-medium text-[var(--ink-primary)]">{PUBLIC_LOCATION}</dd>
            </div>
            <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
              <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                Email
              </dt>
              <dd className="text-sm font-medium text-[var(--ink-primary)]">
                dotfn.contact@gmail.com
              </dd>
            </div>
            <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
              <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                {t.response}
              </dt>
              <dd className="tabular-nums text-sm font-medium text-[var(--ink-primary)]">
                {t.responseValue}
              </dd>
            </div>
          </dl>

          {locale === 'es' ? (
            <>
              <p className="mt-8 max-w-[56ch] text-sm leading-relaxed text-[var(--ink-muted)]">
                También podés ver la sección de contacto en el{' '}
                <Link
                  href={localizePath('/#contacto', locale)}
                  className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                >
                  inicio
                </Link>
                , conocer{' '}
                <Link
                  href={localizePath('/about', locale)}
                  className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                >
                  quién soy
                </Link>{' '}
                o revisar mi{' '}
                <Link
                  href={localizePath('/cv', locale)}
                  className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                >
                  CV
                </Link>
                .
              </p>
            </>
          ) : (
            <>
              <p className="mt-8 max-w-[56ch] text-sm leading-relaxed text-[var(--ink-muted)]">
                You can also find the contact section on the{' '}
                <Link
                  href={localizePath('/#contacto', locale)}
                  className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                >
                  home page
                </Link>
                , see{' '}
                <Link
                  href={localizePath('/about', locale)}
                  className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                >
                  who I am
                </Link>{' '}
                or check my{' '}
                <Link
                  href={localizePath('/cv', locale)}
                  className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                >
                  CV
                </Link>
                .
              </p>
            </>
          )}
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
