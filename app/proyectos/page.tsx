import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import projectsData from '@/data/projects.json';
import { canonical, pageMetadata, SITE_URL } from '@/lib/site';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { ProjectCard, type ProjectItem } from '@/components/ui/project-card';

const ALL_PROJECTS = projectsData as ProjectItem[];
const PUBLISHED_PROJECTS = ALL_PROJECTS.filter((project) => !project.archive);
const ARCHIVE_PROJECTS = ALL_PROJECTS.filter((project) => project.archive);

export const metadata: Metadata = pageMetadata({
  title: 'Proyectos · Nicolás Jiménez (dotfn)',
  description:
    'Índice de los 6 productos publicados por Nicolás Jiménez (dotfn): BondiMDP, dotphin, Macroblank, lumus-control, brewmenu y Hackathon Cursor MdP.',
  path: '/proyectos',
});

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Proyectos', item: canonical('/proyectos') },
  ],
};

const collectionSchema = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Proyectos publicados · Nicolás Jiménez (dotfn)',
  description:
    'Índice de productos web, apps nativas para macOS, software de escritorio y prototipos construidos por Nicolás Jiménez (dotfn).',
  url: canonical('/proyectos'),
  inLanguage: 'es-AR',
  mainEntity: {
    '@type': 'ItemList',
    name: 'Proyectos de Nicolás Jiménez (dotfn)',
    numberOfItems: PUBLISHED_PROJECTS.length,
    itemListElement: PUBLISHED_PROJECTS.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: project.name,
      url: canonical(`/proyectos/${project.id}`),
      item: {
        '@type': project.caseStudy?.schemaType ?? 'CreativeWork',
        name: project.name,
        description: project.description,
        url: canonical(`/proyectos/${project.id}`),
        ...(project.image ? { image: canonical(project.image) } : {}),
        creator: {
          '@type': 'Person',
          name: 'Nicolás Jiménez',
          alternateName: 'dotfn',
          url: SITE_URL,
        },
      },
    })),
  },
  breadcrumb: breadcrumbSchema,
};

export default function ProjectsIndexPage() {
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
                  href="/"
                  className="inline-flex min-h-11 items-center transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--ink-primary)] lg:min-h-8"
                >
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={14} strokeWidth={1.75} />
              </li>
              <li aria-current="page" className="font-semibold text-[var(--ink-primary)]">
                Proyectos
              </li>
            </ol>
          </nav>

          {/* Editorial Header */}
          <header className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                01 / Índice de casos
              </span>
              <h1 className="mt-2 text-[clamp(2.25rem,4.6vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-[var(--ink-primary)]">
                Proyectos publicados
              </h1>
              <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                Seis productos y casos reales llevados de la idea a producción: web, apps nativas
                para macOS, escritorio multiplataforma y prototipos con IA.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                0{PUBLISHED_PROJECTS.length} casos publicados
              </span>
              <Button href="/#trabajo" variant="link" size="sm">
                <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Volver a inicio</span>
              </Button>
            </div>
          </header>

          {/* 2-Column Grid of All 6 Published Projects */}
          <section aria-label="Listado de proyectos publicados">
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
                02 / Archivo
              </span>
              <h2
                id="archivo-heading"
                className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
              >
                Experimentos y proyectos académicos
              </h2>

              <ul className="grouped-list mt-6" aria-label="Archivo de experimentos">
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

          {/* Internal Navigation & Contact Band */}
          <aside
            aria-label="Navegación relacionada"
            className="registration-marks card-material mt-14 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 sm:p-8"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Siguiente paso
                </span>
                <h2 className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]">
                  ¿Tenés un producto para llevar a producción?
                </h2>
                <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Recorré mi perfil completo, descargá mi CV o escribime directo por LinkedIn.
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
                  <span>Hablemos por LinkedIn</span>
                  <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
                <Button href="/contact" variant="secondary" size="md">
                  <span>Contacto</span>
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>
            </div>

            <nav
              aria-label="Enlaces internos"
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-5"
            >
              <Button href="/" variant="link" size="sm">
                Inicio
              </Button>
              <Button href="/about" variant="link" size="sm">
                Sobre mí
              </Button>
              <Button href="/cv" variant="link" size="sm">
                CV
              </Button>
              <Button href="/contact" variant="link" size="sm">
                Contacto
              </Button>
            </nav>
          </aside>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
