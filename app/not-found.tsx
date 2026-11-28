import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/button';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = {
  title: { absolute: '404 · Página no encontrada · dotfn' },
  description:
    'La página que buscás no existe. Encontrá el sitemap, el CV y los links de Nicolás Jiménez (dotfn) desde acá.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const linkClass =
    'font-[family-name:var(--font-mono)] text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]';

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
        <ul className="mt-3 space-y-2 text-sm text-[var(--ink-secondary)]">
          <li>
            <Link href="/" className={linkClass}>
              Inicio
            </Link>
            : perfil, proyectos y cómo trabajo
          </li>
          <li>
            <Link href="/cv" className={linkClass}>
              CV
            </Link>
            : experiencia, educación y stack técnico
          </li>
          <li>
            <Link href="/links" className={linkClass}>
              Links
            </Link>
            : tarjeta digital con todos los enlaces
          </li>
          <li>
            <Link href="/about" className={linkClass}>
              About
            </Link>
            : quién es Nicolás Jiménez (dotfn)
          </li>
          <li>
            <Link href="/contact" className={linkClass}>
              Contact
            </Link>
            : cómo escribirme
          </li>
          <li>
            <Link href="/privacy" className={linkClass}>
              Privacy
            </Link>
            : qué datos se recolectan en este sitio
          </li>
        </ul>

        <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
          Para agentes y crawlers
        </h2>
        <ul className="mt-3 space-y-2 text-sm text-[var(--ink-secondary)]">
          <li>
            <a href="/sitemap-index.xml" className={linkClass}>
              /sitemap-index.xml
            </a>
            : mapa completo del sitio
          </li>
          <li>
            <a href="/llms.txt" className={linkClass}>
              /llms.txt
            </a>
            : resumen estructurado para modelos de IA
          </li>
          <li>
            <a href="/robots.txt" className={linkClass}>
              /robots.txt
            </a>
            : reglas de acceso para crawlers
          </li>
        </ul>

        <div className="mt-10">
          <Button href="/" variant="primary">
            Volver al inicio
          </Button>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
