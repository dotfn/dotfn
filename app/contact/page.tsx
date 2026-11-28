import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Mail } from 'lucide-react';
import { PUBLIC_LOCATION, pageMetadata } from '@/lib/site';
import { contactSchema } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { CopyEmailButton } from '@/components/copy-email-button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = pageMetadata({
  title: 'Contacto · Nicolás Jiménez (dotfn)',
  description:
    'Hablá directo con Nicolás Jiménez (dotfn) por LinkedIn, X o email desde Mar del Plata, Argentina. Respuesta en menos de 24 h.',
  path: '/contact',
});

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

export default function ContactPage() {
  return (
    <>
      <JsonLd data={contactSchema} />
      <SiteHeader />

      <PageViewTransition>
        <main id="main" className="mx-auto max-w-[680px] px-4 py-16 sm:px-6 sm:py-24">
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <li>
                <Link
                  href="/"
                  className="inline-flex min-h-11 min-w-11 items-center rounded-[var(--radius-xs)] text-[var(--ink-muted)] no-underline transition-colors duration-[var(--dur-micro)] hover:text-[var(--ink-primary)] lg:min-h-8 lg:min-w-0"
                >
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-medium text-[var(--ink-secondary)]">
                Contacto
              </li>
            </ol>
          </nav>

          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Contacto
          </span>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-[var(--ink-primary)]">
            Hablemos
          </h1>

          <p className="mt-6 max-w-[56ch] text-lg leading-[1.6] text-[var(--ink-secondary)]">
            Disponible para proyectos full stack, UX/UI y flujos con IA. Escribime directo por
            LinkedIn, X o email y te respondo en menos de 24 h.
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
              <LinkedInIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>Hablemos por LinkedIn</span>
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
              <span>Mandame un DM en X</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Button>
            <CopyEmailButton />
          </div>

          <h2 className="mt-12 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Contacto directo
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
            Datos de contacto (NAP)
          </h2>
          <dl className="grouped-list mt-3">
            <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
              <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                Nombre
              </dt>
              <dd className="text-sm font-medium text-[var(--ink-primary)]">
                Nicolás Jiménez (dotfn)
              </dd>
            </div>
            <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
              <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                Ubicación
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
                Tiempo de respuesta
              </dt>
              <dd className="tabular-nums text-sm font-medium text-[var(--ink-primary)]">
                menos de 24 h
              </dd>
            </div>
          </dl>

          <p className="mt-8 max-w-[56ch] text-sm leading-relaxed text-[var(--ink-muted)]">
            También podés ver la sección de contacto en el{' '}
            <Link
              href="/#contacto"
              className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
            >
              inicio
            </Link>
            , conocer{' '}
            <Link
              href="/about"
              className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
            >
              quién soy
            </Link>{' '}
            o revisar mi{' '}
            <Link
              href="/cv"
              className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
            >
              CV
            </Link>
            .
          </p>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
