import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import projectsData from '@/data/projects.json';
import { canonical, pageMetadata, PUBLIC_CITY, SITE_URL } from '@/lib/site';
import { GithubIcon } from '@/components/icons';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { ProjectCard, type ProjectItem } from '@/components/ui/project-card';

const PUBLISHED_PROJECTS = (projectsData as ProjectItem[]).filter(
  (project) => !project.archive && project.caseStudy,
);

function getPublishedProject(slug: string): ProjectItem | undefined {
  return PUBLISHED_PROJECTS.find((project) => project.id === slug);
}

function getSiblingProjects(slug: string): ProjectItem[] {
  const index = PUBLISHED_PROJECTS.findIndex((project) => project.id === slug);
  if (index === -1) return PUBLISHED_PROJECTS.slice(0, 2);
  const total = PUBLISHED_PROJECTS.length;
  return [
    PUBLISHED_PROJECTS[(index + 1) % total],
    PUBLISHED_PROJECTS[(index + 2) % total],
  ];
}

export function generateStaticParams() {
  return PUBLISHED_PROJECTS.map((project) => ({ slug: project.id }));
}

interface ProjectCaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectCaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getPublishedProject(slug);

  if (!project || !project.caseStudy) {
    return {};
  }

  return pageMetadata({
    title: project.caseStudy.seoTitle,
    description: project.caseStudy.seoDescription,
    path: `/proyectos/${project.id}`,
    ogType: 'article',
    ogImage: `/proyectos/${project.id}/opengraph-image`,
    ogAlt: `${project.name} · ${project.category} por Nicolás Jiménez (dotfn)`,
  });
}

export default async function ProjectCaseStudyPage({ params }: ProjectCaseStudyPageProps) {
  const { slug } = await params;
  const project = getPublishedProject(slug);

  if (!project || !project.caseStudy) {
    notFound();
  }

  const { caseStudy } = project;
  const isWarmBadge = project.id === 'bondimdp' || project.id === 'hackathon-cursor-mdp';
  const siblings = getSiblingProjects(project.id);
  const pageUrl = canonical(`/proyectos/${project.id}`);
  const ogImageUrl = canonical(`/proyectos/${project.id}/opengraph-image`);
  const stackList = project.stack && project.stack.length > 0 ? project.stack : project.tech;

  const creatorSchema = {
    '@type': 'Person',
    name: 'Nicolás Jiménez',
    alternateName: 'dotfn',
    url: SITE_URL,
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Proyectos', item: canonical('/proyectos') },
      { '@type': 'ListItem', position: 3, name: project.name, item: pageUrl },
    ],
  };

  const mainEntitySchema =
    caseStudy.schemaType === 'SoftwareApplication'
      ? {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: project.name,
          description: caseStudy.seoDescription,
          url: project.url ?? pageUrl,
          mainEntityOfPage: pageUrl,
          applicationCategory: caseStudy.applicationCategory ?? 'UtilitiesApplication',
          operatingSystem: caseStudy.operatingSystem ?? 'Web',
          datePublished: project.year,
          inLanguage: 'es-AR',
          image: project.image ? canonical(project.image) : ogImageUrl,
          author: creatorSchema,
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: project.name,
          headline: caseStudy.h1,
          description: caseStudy.seoDescription,
          url: project.url ?? pageUrl,
          mainEntityOfPage: pageUrl,
          datePublished: project.year,
          inLanguage: 'es-AR',
          image: project.image ? canonical(project.image) : ogImageUrl,
          keywords: stackList.join(', '),
          creator: creatorSchema,
        };

  const eventSchema = caseStudy.isEvent
    ? {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: project.name,
        description: caseStudy.seoDescription,
        url: pageUrl,
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: {
          '@type': 'Place',
          name: PUBLIC_CITY,
          address: {
            '@type': 'PostalAddress',
            addressLocality: PUBLIC_CITY,
            addressCountry: 'AR',
          },
        },
        performer: creatorSchema,
      }
    : null;

  return (
    <>
      <JsonLd data={mainEntitySchema} />
      {eventSchema ? <JsonLd data={eventSchema} /> : null}
      <JsonLd data={breadcrumbSchema} />
      <SiteHeader />

      <PageViewTransition>
        <main
          id="main"
          className="mx-auto max-w-[920px] px-4 pt-12 pb-[var(--section-y)] sm:px-6 lg:px-12"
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
              <li>
                <Link
                  href="/proyectos"
                  className="inline-flex min-h-11 items-center transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--ink-primary)] lg:min-h-8"
                >
                  Proyectos
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={14} strokeWidth={1.75} />
              </li>
              <li aria-current="page" className="font-semibold text-[var(--ink-primary)]">
                {project.name}
              </li>
            </ol>
          </nav>

          {/* Header Meta + Display H1 */}
          <header>
            <div className="flex flex-wrap items-center gap-3">
              <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                {project.category} · {project.year}
              </span>
              <Chip
                variant={isWarmBadge ? 'warm' : 'accent'}
                shape="pill"
                className="font-semibold"
              >
                {project.highlight}
              </Chip>
            </div>

            <h1 className="mt-4 text-[clamp(2.125rem,4.5vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-[var(--ink-primary)]">
              {caseStudy.h1}
            </h1>

            <p className="mt-4 max-w-[60ch] text-lg leading-[1.55] text-[var(--ink-secondary)]">
              {project.description}
            </p>

            {project.url || project.repoUrl ? (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {project.url ? (
                  <Button
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="md"
                    magnetic
                  >
                    <span>Abrir sitio</span>
                    <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                ) : null}

                {project.repoUrl ? (
                  <Button
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    size="md"
                  >
                    <GithubIcon size={16} aria-hidden="true" />
                    <span>Ver en GitHub</span>
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                ) : null}
              </div>
            ) : null}
          </header>

          {/* Hero Visual (Single concentric frame: 20 -> 12) */}
          <figure className="card-material mt-8 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-2">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-[var(--surface-canvas)]">
              {project.image ? (
                <Image
                  src={project.image}
                  alt={`Vista principal de ${project.name}`}
                  fill
                  priority
                  sizes="(max-width: 960px) 100vw, 860px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between bg-[var(--warm-soft)] p-6 sm:p-8">
                  <span className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--warm-ink)]">
                    Mar del Plata · Agroindustria · Equipo de 4
                  </span>
                  <div>
                    <span className="tabular-nums block font-[family-name:var(--font-mono)] text-5xl font-bold leading-none tracking-[-0.04em] text-[var(--warm-ink)] sm:text-6xl">
                      &lt;6h
                    </span>
                    <span className="mt-3 block max-w-[44ch] text-sm font-medium text-[var(--warm-ink)] sm:text-base">
                      De problema real a solución funcional navegable con agentes IA.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </figure>

          {/* Optional Stats Strip */}
          {project.stats && project.stats.length > 0 ? (
            <div
              aria-label={`Métricas de ${project.name}`}
              className="mt-8 border-y border-[var(--hairline)] py-6"
            >
              <dl className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[var(--hairline)]">
                {project.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex flex-col sm:px-6 sm:first:pl-0 sm:last:pr-0"
                  >
                    <dt className="order-2 mt-1 text-sm text-[var(--ink-secondary)]">
                      {stat.label}
                    </dt>
                    <dd className="order-1 tabular-nums font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,2.75rem)] font-extrabold leading-none tracking-[-0.04em] text-[var(--ink-primary)]">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {/* Role / Timeline / Stack Summary */}
          <dl className="grouped-list mt-8">
            <div className="grouped-row flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center">
              <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                Rol
              </dt>
              <dd className="text-sm font-medium text-[var(--ink-primary)] sm:text-right">
                {caseStudy.role}
              </dd>
            </div>
            <div className="grouped-row flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center">
              <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                Período
              </dt>
              <dd className="tabular-nums text-sm font-medium text-[var(--ink-primary)] sm:text-right">
                {caseStudy.timeline}
              </dd>
            </div>
            <div className="grouped-row flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center">
              <dt className="shrink-0 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                Stack
              </dt>
              <dd>
                <ul
                  className="flex flex-wrap gap-2 sm:justify-end"
                  aria-label={`Stack de ${project.name}`}
                >
                  {stackList.map((tool) => (
                    <li key={tool}>
                      <Chip variant="neutral" shape="tag">
                        {tool}
                      </Chip>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>

          {/* Structured Case Study Narrative */}
          <article className="mt-12 space-y-12">
            <section aria-labelledby="problema-heading">
              <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                01 / Contexto
              </span>
              <h2
                id="problema-heading"
                className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
              >
                El problema
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
                {caseStudy.problem}
              </p>
            </section>

            <section aria-labelledby="enfoque-heading">
              <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                02 / Solución
              </span>
              <h2
                id="enfoque-heading"
                className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
              >
                Enfoque y decisiones
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
                {caseStudy.approach}
              </p>

              <ol className="grouped-list mt-6" aria-label="Decisiones de diseño e ingeniería">
                {caseStudy.decisions.map((decision, idx) => (
                  <li
                    key={decision}
                    className="grouped-row flex items-start gap-4 px-5 py-4"
                  >
                    <span className="tabular-nums mt-1 shrink-0 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
                      0{idx + 1}
                    </span>
                    <p className="text-sm leading-relaxed text-[var(--ink-primary)]">
                      {decision}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="resultado-heading">
              <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                03 / Impacto
              </span>
              <h2
                id="resultado-heading"
                className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
              >
                Resultado
              </h2>
              <p className="mt-4 max-w-[64ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
                {caseStudy.outcome}
              </p>

              {project.url || project.repoUrl ? (
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  {project.url ? (
                    <Button
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="link"
                      size="md"
                    >
                      <span>Abrir sitio ({project.urlLabel ?? project.name})</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                  ) : null}

                  {project.repoUrl ? (
                    <Button
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="link"
                      size="md"
                      className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      <GithubIcon size={14} aria-hidden="true" />
                      <span>Ver en GitHub</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </section>
          </article>

          {/* Sibling Projects */}
          <section
            aria-labelledby="otros-proyectos-heading"
            className="mt-16 border-t border-[var(--hairline)] pt-12"
          >
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Seguir explorando
                </span>
                <h2
                  id="otros-proyectos-heading"
                  className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
                >
                  Otros proyectos
                </h2>
              </div>

              <Button href="/proyectos" variant="link" size="sm">
                <span>Ver los 6 proyectos</span>
                <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {siblings.map((sibling) => (
                <ProjectCard key={sibling.id} project={sibling} />
              ))}
            </div>
          </section>

          {/* Internal Linking & LinkedIn Conversion Footer */}
          <aside
            aria-label="Contacto y navegación"
            className="registration-marks card-material mt-12 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 sm:p-8"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Disponible · Respuesta &lt;24h
                </span>
                <h2 className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]">
                  ¿Querés charlar sobre un proyecto?
                </h2>
              </div>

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
            </div>

            <nav
              aria-label="Enlaces internos del caso"
              className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-5"
            >
              <Button href="/#trabajo" variant="link" size="sm">
                <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Volver a Trabajo en inicio</span>
              </Button>
              <Button href="/proyectos" variant="link" size="sm">
                <span>Todos los proyectos</span>
              </Button>
              <Button href="/cv" variant="link" size="sm">
                <span>Ver CV</span>
              </Button>
            </nav>
          </aside>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
