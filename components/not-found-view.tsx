import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { getProject } from '@/lib/content';
import { localizePath, type Locale } from '@/lib/i18n/config';
import { Button } from '@/components/ui/button';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const NOT_FOUND_META = {
  es: {
    title: '404 · Página no encontrada · dotfn',
    description:
      'La página que buscás no existe. Volvé al inicio o explorá los proyectos, el CV y los enlaces de Nicolás Jiménez (dotfn).',
  },
  en: {
    title: '404 · Page not found · dotfn',
    description:
      "The page you're looking for doesn't exist. Head back home or browse the projects, CV and links of Nicolás Jiménez (dotfn).",
  },
};

const FEATURED_IDS = ['bondimdp', 'dotfn-macroblank', 'dotphin', 'lumus-control'] as const;

const COPY = {
  es: {
    eyebrow: 'Error 404',
    h1: 'Página no encontrada',
    lead: 'La URL a la que intentaste acceder no existe en dotfn.dev. Puede que se haya movido, que el link tenga un error de tipeo o que nunca haya existido.',
    back: 'Volver al inicio',
    projects: 'O mirá estos proyectos',
    preview: (name: string) => `Vista previa de ${name}`,
    where: 'Dónde mirar',
    agents: 'Para agentes y crawlers',
    routes: [
      { href: '/proyectos', label: 'Proyectos', description: 'casos de estudio y productos publicados' },
      { href: '/about', label: 'Sobre mí', description: 'quién es Nicolás Jiménez (dotfn)' },
      { href: '/cv', label: 'CV', description: 'experiencia, educación y stack técnico' },
      { href: '/links', label: 'Links', description: 'tarjeta digital con todos los enlaces' },
      { href: '/contact', label: 'Contacto', description: 'cómo escribirme por LinkedIn, X o email' },
      { href: '/privacy', label: 'Privacidad', description: 'qué datos se recolectan en este sitio' },
    ],
    crawlers: [
      { href: '/sitemap-index.xml', label: '/sitemap-index.xml', description: 'mapa completo del sitio' },
      { href: '/llms.txt', label: '/llms.txt', description: 'resumen estructurado para modelos de IA' },
      { href: '/robots.txt', label: '/robots.txt', description: 'reglas de acceso para crawlers' },
    ],
  },
  en: {
    eyebrow: 'Error 404',
    h1: 'Page not found',
    lead: "The URL you tried to reach doesn't exist on dotfn.dev. It may have moved, the link may have a typo, or it never existed.",
    back: 'Back to home',
    projects: 'Or look at these projects',
    preview: (name: string) => `${name} preview`,
    where: 'Where to look',
    agents: 'For agents and crawlers',
    routes: [
      { href: '/proyectos', label: 'Projects', description: 'case studies and shipped products' },
      { href: '/about', label: 'About', description: 'who Nicolás Jiménez (dotfn) is' },
      { href: '/cv', label: 'CV', description: 'experience, education and tech stack' },
      { href: '/links', label: 'Links', description: 'digital card with every link' },
      { href: '/contact', label: 'Contact', description: 'how to reach me on LinkedIn, X or email' },
      { href: '/privacy', label: 'Privacy', description: 'what data this site collects' },
    ],
    crawlers: [
      { href: '/sitemap-index.xml', label: '/sitemap-index.xml', description: 'full site map' },
      { href: '/en/llms.txt', label: '/en/llms.txt', description: 'structured summary for AI models' },
      { href: '/robots.txt', label: '/robots.txt', description: 'access rules for crawlers' },
    ],
  },
} satisfies Record<Locale, Record<string, unknown>>;

/** The 404 page body, rendered by `app/[lang]/not-found.tsx` and `app/global-not-found.tsx`. */
export function NotFoundView({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const FEATURED_PROJECTS = FEATURED_IDS.map((id) => getProject(locale, id)).filter(
    (project) => project !== undefined,
  );
  const rowLinkClass =
    'flex min-h-12 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-micro)] hover:bg-[var(--surface-subtle)]';

  return (
    <>
      <SiteHeader />

      <main id="main" className="mx-auto max-w-[680px] px-4 py-16 sm:px-6 sm:py-24">
        <span className="tabular-nums block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">
          {t.eyebrow}
        </span>
        <h1 className="mt-3 text-[clamp(2rem,4.5vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
          {t.h1}
        </h1>
        <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
          {t.lead}
        </p>

        <div className="mt-6">
          <Button href={localizePath('/', locale)} variant="primary" size="md">
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{t.back}</span>
          </Button>
        </div>

        <section aria-labelledby="not-found-projects" className="mt-12">
          <h2
            id="not-found-projects"
            className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]"
          >
            {t.projects}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {FEATURED_PROJECTS.map((project) => (
              <Link
                key={project.id}
                href={localizePath(`/proyectos/${project.id}`, locale)}
                className="group flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] no-underline transition-colors duration-[var(--dur-micro)] hover:border-[var(--border-strong)]"
              >
                {project.image ? (
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-[var(--hairline)] bg-[var(--surface-subtle)]">
                    <Image
                      src={project.image}
                      alt={t.preview(project.name)}
                      width={640}
                      height={400}
                      sizes="(max-width: 640px) 100vw, 320px"
                      className="h-full w-full object-cover transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)] group-hover:scale-[1.02]"
                    />
                  </div>
                ) : null}
                <div className="flex flex-1 flex-col gap-1 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-[family-name:var(--font-sans)] text-base font-bold text-[var(--ink-primary)]">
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
            {t.where}
          </h2>
          <ul className="grouped-list mt-3">
            {t.routes.map((route) => (
              <li key={route.href} className="grouped-row">
                <Link href={localizePath(route.href, locale)} className={rowLinkClass}>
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
            {t.agents}
          </h2>
          <ul className="grouped-list mt-3">
            {t.crawlers.map((item) => (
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

      <SiteFooter locale={locale} />
    </>
  );
}
