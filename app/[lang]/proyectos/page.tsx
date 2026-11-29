import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import { getProjects } from '@/lib/content';
import { HTML_LANG, localizePath, type Locale } from '@/lib/i18n/config';
import { getLocale } from '@/lib/i18n/server';
import { personRef, WEBSITE_ID } from '@/lib/schemas';
import { canonical, pageMetadata } from '@/lib/site';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { ProjectCard } from '@/components/ui/project-card';

const META = {
  es: {
    title: 'Proyectos · Nicolás Jiménez (dotfn)',
    description:
      'Índice de los 6 productos publicados por Nicolás Jiménez (dotfn): BondiMDP, dotphin, Macroblank, lumus-control, brewmenu y Hackathon Cursor MdP.',
  },
  en: {
    title: 'Projects · Nicolás Jiménez (dotfn)',
    description:
      'Index of the 6 products shipped by Nicolás Jiménez (dotfn): BondiMDP, dotphin, Macroblank, lumus-control, brewmenu and Hackathon Cursor MdP.',
  },
};

const COPY = {
  es: {
    home: 'Inicio',
    here: 'Proyectos',
    collection: 'Proyectos publicados · Nicolás Jiménez (dotfn)',
    collectionDescription:
      'Índice de productos web, apps nativas para macOS, software de escritorio y prototipos construidos por Nicolás Jiménez (dotfn).',
    list: 'Proyectos de Nicolás Jiménez (dotfn)',
    eyebrow: '01 / Índice de casos',
    h1: 'Proyectos publicados',
    lead: 'Seis productos y casos reales llevados de la idea a producción: web, apps nativas para macOS, escritorio multiplataforma y prototipos con IA.',
    count: (n: number) => `0${n} casos publicados`,
    back: 'Volver a inicio',
    listLabel: 'Listado de proyectos publicados',
    archiveEyebrow: '02 / Archivo',
    archiveTitle: 'Experimentos y proyectos académicos',
    archiveLabel: 'Archivo de experimentos',
    related: 'Navegación relacionada',
    next: 'Siguiente paso',
    pitch: '¿Tenés un producto para llevar a producción?',
    pitchLead: 'Recorré mi perfil completo, descargá mi CV o escribime directo por LinkedIn.',
    linkedin: 'Hablemos por LinkedIn',
    contact: 'Contacto',
    internal: 'Enlaces internos',
    about: 'Sobre mí',
  },
  en: {
    home: 'Home',
    here: 'Projects',
    collection: 'Shipped projects · Nicolás Jiménez (dotfn)',
    collectionDescription:
      'Index of web products, native macOS apps, desktop software and prototypes built by Nicolás Jiménez (dotfn).',
    list: 'Projects by Nicolás Jiménez (dotfn)',
    eyebrow: '01 / Case index',
    h1: 'Shipped projects',
    lead: 'Six real products and cases taken from idea to production: web, native macOS apps, cross-platform desktop and AI prototypes.',
    count: (n: number) => `0${n} published cases`,
    back: 'Back to home',
    listLabel: 'List of shipped projects',
    archiveEyebrow: '02 / Archive',
    archiveTitle: 'Experiments and academic projects',
    archiveLabel: 'Experiments archive',
    related: 'Related navigation',
    next: 'Next step',
    pitch: 'Got a product to take to production?',
    pitchLead: 'Browse my full profile, download my CV or message me directly on LinkedIn.',
    linkedin: "Let's talk on LinkedIn",
    contact: 'Contact',
    internal: 'Internal links',
    about: 'About',
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({ locale, ...META[locale], path: '/proyectos' });
}

function schemas(locale: Locale) {
  const t = COPY[locale];
  const published = getProjects(locale).filter((project) => !project.archive);
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.home, item: canonical('/', locale) },
      { '@type': 'ListItem', position: 2, name: t.here, item: canonical('/proyectos', locale) },
    ],
  };
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: t.collection,
    description: t.collectionDescription,
    url: canonical('/proyectos', locale),
    inLanguage: HTML_LANG[locale],
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@type': 'ItemList',
      name: t.list,
      numberOfItems: published.length,
      itemListElement: published.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: project.name,
        url: canonical(`/proyectos/${project.id}`, locale),
        item: {
          '@type': 'CreativeWork',
          name: project.name,
          description: project.description,
          url: canonical(`/proyectos/${project.id}`, locale),
          image: canonical(`/proyectos/${project.id}/opengraph-image`, locale),
          creator: personRef,
        },
      })),
    },
    breadcrumb: breadcrumbSchema,
  };
  return { breadcrumbSchema, collectionSchema };
}

export default async function ProjectsIndexPage() {
  const locale = await getLocale();
  const t = COPY[locale];
  const ALL_PROJECTS = getProjects(locale);
  const PUBLISHED_PROJECTS = ALL_PROJECTS.filter((project) => !project.archive);
  const ARCHIVE_PROJECTS = ALL_PROJECTS.filter((project) => project.archive);
  const { breadcrumbSchema, collectionSchema } = schemas(locale);
  const home = localizePath('/', locale);
  return (
    <>
      <JsonLd data={collectionSchema} />
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />

      <PageViewTransition>
        <main
          id="main"
          className="mx-auto max-w-[1160px] px-4 pt-12 pb-[var(--section-y)] sm:px-6 lg:px-12"
        >
          {/* Visible Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <li>
                <Link
                  href={home}
                  className="inline-flex min-h-11 min-w-11 items-center transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--ink-primary)] lg:min-h-8 lg:min-w-6"
                >
                  {t.home}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={14} strokeWidth={1.75} />
              </li>
              <li aria-current="page" className="font-semibold text-[var(--ink-primary)]">
                {t.here}
              </li>
            </ol>
          </nav>

          {/* Editorial Header */}
          <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                {t.eyebrow}
              </span>
              <h1 className="mt-2 text-[clamp(2.25rem,4.6vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--ink-primary)]">
                {t.h1}
              </h1>
              <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                {t.lead}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                {t.count(PUBLISHED_PROJECTS.length)}
              </span>
              <Button href={localizePath('/#trabajo', locale)} variant="link" size="sm">
                <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>{t.back}</span>
              </Button>
            </div>
          </header>

          {/* 2-Column Grid of All 6 Published Projects */}
          <section aria-label={t.listLabel}>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {PUBLISHED_PROJECTS.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </section>

          {/* Archive Section */}
          {ARCHIVE_PROJECTS.length > 0 ? (
            <section aria-labelledby="archivo-heading" className="mt-14">
              <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                {t.archiveEyebrow}
              </span>
              <h2
                id="archivo-heading"
                className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
              >
                {t.archiveTitle}
              </h2>

              <ul className="grouped-list mt-6" aria-label={t.archiveLabel}>
                {ARCHIVE_PROJECTS.map((project) => (
                  <li
                    key={project.id}
                    className="grouped-row flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[var(--ink-primary)]">
                          {project.name}
                        </h3>
                        <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                          · {project.category} · {project.year}
                        </span>
                      </div>
                      <p className="mt-1 max-w-[62ch] text-sm text-[var(--ink-secondary)]">
                        {project.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {project.tech.map((tech) => (
                        <Chip key={tech} variant="neutral" shape="tag">
                          {tech}
                        </Chip>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Internal Navigation & Contact Band (single boundary, no double border+marks) */}
          <aside
            aria-label={t.related}
            className="card-material mt-14 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 sm:p-8"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  {t.next}
                </span>
                <h2 className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]">
                  {t.pitch}
                </h2>
                <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {t.pitchLead}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  href="https://www.linkedin.com/in/dotfn"
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="md"
                  magnetic
                >
                  <span>{t.linkedin}</span>
                  <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
                <Button href={localizePath('/contact', locale)} variant="secondary" size="md">
                  <span>{t.contact}</span>
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>
            </div>

            <nav
              aria-label={t.internal}
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-5"
            >
              <Button href={home} variant="link" size="sm">
                {t.home}
              </Button>
              <Button href={localizePath('/about', locale)} variant="link" size="sm">
                {t.about}
              </Button>
              <Button href={localizePath('/cv', locale)} variant="link" size="sm">
                CV
              </Button>
              <Button href={localizePath('/contact', locale)} variant="link" size="sm">
                {t.contact}
              </Button>
            </nav>
          </aside>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
