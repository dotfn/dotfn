import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import projectsData from '@/data/projects.json';
import { Button } from '@/components/ui/button';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = {
  title: { absolute: '404 · Página no encontrada · dotfn' },
  description:
    'La página que buscás no existe. Volvé al inicio o explorá los proyectos, el CV y los enlaces de Nicolás Jiménez (dotfn).',
  robots: { index: false, follow: true },
};

const FEATURED_IDS = ['bondimdp', 'dotfn-macroblank', 'dotphin', 'lumus-control'] as const;

const FEATURED_PROJECTS = FEATURED_IDS.map((id) =>
  projectsData.find((project) => project.id === id),
).filter((project): project is (typeof projectsData)[number] => Boolean(project));

const ROUTES = [
  { href: '/proyectos', label: 'Proyectos', description: 'casos de estudio y productos publicados' },
  { href: '/about', label: 'Sobre mí', description: 'quién es Nicolás Jiménez (dotfn)' },
  { href: '/cv', label: 'CV', description: 'experiencia, educación y stack técnico' },
  { href: '/links', label: 'Links', description: 'tarjeta digital con todos los enlaces' },
  { href: '/contact', label: 'Contacto', description: 'cómo escribirme por LinkedIn, X o email' },
  { href: '/privacy', label: 'Privacidad', description: 'qué datos se recolectan en este sitio' },
];

const CRAWLER_LINKS = [
  { href: '/sitemap-index.xml', label: '/sitemap-index.xml', description: 'mapa completo del sitio' },
  { href: '/llms.txt', label: '/llms.txt', description: 'resumen estructurado para modelos de IA' },
  { href: '/robots.txt', label: '/robots.txt', description: 'reglas de acceso para crawlers' },
];

export default function NotFound() {
  const rowLinkClass =
    'flex min-h-12 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-micro)] hover:bg-[var(--surface-subtle)]';

  return (
    <>
      <SiteHeader />

      <main id="main" className="mx-auto max-w-[680px] px-4 py-16 sm:px-6 sm:py-24">
        <span className="tabular-nums block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          Error 404
        </span>
        <h1 className="mt-3 text-[clamp(2rem,4.5vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
          Página no encontrada
        </h1>
        <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
          La URL a la que intentaste acceder no existe en dotfn.dev. Puede que se haya movido, que
          el link tenga un error de tipeo o que nunca haya existido.
        </p>

        <div className="mt-6">
          <Button href="/" variant="primary" size="md">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>Volver al inicio</span>
          </Button>
        </div>

        <section aria-labelledby="not-found-projects" className="mt-12">
          <h2
            id="not-found-projects"
            className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]"
          >
            O mirá estos proyectos
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {FEATURED_PROJECTS.map((project) => (
              <Link
                key={project.id}
                href={`/proyectos/${project.id}`}
                className="group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-2 no-underline transition-colors duration-[var(--dur-micro)] hover:border-[var(--border-strong)]"
              >
                {'image' in project && project.image ? (
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[var(--surface-subtle)]">
                    <Image
                      src={project.image}
                      alt={`Vista previa de ${project.name}`}
                      width={640}
                      height={400}
                      sizes="(max-width: 640px) 100vw, 320px"
                      className="h-full w-full object-cover transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
                    />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col gap-1 px-3 pt-3 pb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink-primary)]">
                      {project.name}
                    </span>
                    <ArrowRight
                      size={16}
                      strokeWidth={1.75}
                      className="shrink-0 text-[var(--ink-muted)] transition-transform duration-[var(--dur-micro)] group-hover:translate-x-0.5 group-hover:text-[var(--ink-primary)]"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                    {project.highlight}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="not-found-routes" className="mt-12">
          <h2
            id="not-found-routes"
            className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]"
          >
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
                  <ArrowRight
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="not-found-crawlers" className="mt-10">
          <h2
            id="not-found-crawlers"
            className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]"
          >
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
                    strokeWidth={1.75}
                    className="shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
