import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = {
  title: { absolute: '404 · Página no encontrada · dotfn' },
  description:
    'La página que buscás no existe. Encontrá el sitemap, el CV y los links de Nicolás Jiménez (dotfn) desde acá.',
  robots: { index: false, follow: true },
};

const ROUTES = [
  { href: '/', label: 'Inicio', description: 'perfil, proyectos y cómo trabajo' },
  { href: '/cv', label: 'CV', description: 'experiencia, educación y stack técnico' },
  { href: '/links', label: 'Links', description: 'tarjeta digital con todos los enlaces' },
  { href: '/about', label: 'About', description: 'quién es Nicolás Jiménez (dotfn)' },
  { href: '/contact', label: 'Contact', description: 'cómo escribirme' },
  { href: '/privacy', label: 'Privacy', description: 'qué datos se recolectan en este sitio' },
];

const CRAWLER_LINKS = [
  { href: '/sitemap-index.xml', label: '/sitemap-index.xml', description: 'mapa completo del sitio' },
  { href: '/llms.txt', label: '/llms.txt', description: 'resumen estructurado para modelos de IA' },
  { href: '/robots.txt', label: '/robots.txt', description: 'reglas de acceso para crawlers' },
];

export default function NotFound() {
  const rowLinkClass =
    'flex min-h-12 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-fast)] hover:bg-[var(--surface-subtle)]';

  return (
    <>
      <SiteHeader />

      <main className="mx-auto max-w-[680px] px-4 py-16 sm:px-6 sm:py-24">
        <span className="tabular-nums block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-ink)]">
          Error 404
        </span>
        <h1 className="mt-3 text-[clamp(2rem,4.5vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
          Página no encontrada
        </h1>
        <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
          La URL a la que intentaste acceder no existe en dotfn.dev. Puede que se haya movido, que
          el link tenga un error de tipeo, o que nunca haya existido. Esto es lo que sí existe:
        </p>

        <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
          Dónde mirar
        </h2>
        <ul className="grouped-list mt-3">
          {ROUTES.map((route) => (
            <li key={route.href} className="grouped-row">
              <Link href={route.href} className={rowLinkClass}>
                <span className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
                  <span className="font-[family-name:var(--font-mono)] text-sm font-semibold text-[var(--accent-ink)]">
                    {route.label}
                  </span>
                  <span className="text-sm text-[var(--ink-secondary)]">{route.description}</span>
                </span>
                <ArrowUpRight
                  size={16}
                  className="shrink-0 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
          Para agentes y crawlers
        </h2>
        <ul className="grouped-list mt-3">
          {CRAWLER_LINKS.map((item) => (
            <li key={item.href} className="grouped-row">
              <a href={item.href} className={rowLinkClass}>
                <span className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
                  <span className="font-[family-name:var(--font-mono)] text-sm font-semibold text-[var(--accent-ink)]">
                    {item.label}
                  </span>
                  <span className="text-sm text-[var(--ink-secondary)]">{item.description}</span>
                </span>
                <ArrowUpRight
                  size={16}
                  className="shrink-0 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <Button href="/" variant="primary" size="md">
            Volver al inicio
          </Button>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
