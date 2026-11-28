import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import projectsData from '@/data/projects.json';
import { getRouteLastmod } from '@/lib/lastmod';
import { personRef, WEBSITE_ID } from '@/lib/schemas';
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

const PROJECT_PUBLISHED_ISO: Record<string, string> = {
  bondimdp: '2026-04-29T12:00:00-03:00',
  'dotfn-macroblank': '2026-02-10T12:00:00-03:00',
  dotphin: '2026-03-01T12:00:00-03:00',
  'lumus-control': '2025-10-15T12:00:00-03:00',
  brewmenu: '2025-08-15T12:00:00-03:00',
  'hackathon-cursor-mdp': '2026-03-15T12:00:00-03:00',
};

interface GalleryShot {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

// TODO(nicolas): sumar capturas en uso de macroblank y hackathon
const IN_USE_GALLERY: Record<string, readonly GalleryShot[]> = {
  'hackathon-cursor-mdp': [
    {
      src: '/assets/hackathon-cursor-mdp-pitch.webp',
      alt: 'Pitch del equipo en la Cursor Hackathon Mar del Plata: Control agronómico de campo a dashboard, sin depender de la señal',
      caption: 'Pitch: control agronómico de campo a dashboard, sin depender de la señal.',
      width: 1600,
      height: 1067,
    },
    {
      src: '/assets/hackathon-cursor-mdp-trabajando.webp',
      alt: 'El equipo trabajando en sus notebooks durante la Cursor Hackathon Mar del Plata; Nicolás Jiménez, de barba, al centro',
      caption: 'Construyendo la demo contra reloj.',
      width: 1600,
      height: 1067,
    },
    {
      src: '/assets/hackathon-cursor-mdp-demo.webp',
      alt: 'Demo del dashboard El campo en vivo proyectado en pantalla grande durante la Cursor Hackathon Mar del Plata',
      caption: 'Demo en vivo del dashboard El campo en vivo frente al jurado.',
      width: 1600,
      height: 1067,
    },
  ],
  bondimdp: [
    {
      src: '/assets/aticma-awards-2026-equipo.webp',
      alt: 'BondiMDP en la recepción del premio Proyecto Destacado Mar del Dev en los ATiCMA Awards 2026',
      caption:
        'ATiCMA Awards 2026 · Proyecto Destacado Mar del Dev · Recepción del premio por BondiMDP.',
      width: 928,
      height: 522,
    },
  ],
  dotphin: [
    {
      src: '/assets/dotphin-app.png',
      alt: 'Interfaz de dotphin en macOS con paneles divididos, estado de Git y terminal integrada',
      caption: 'Paneles divididos en macOS con terminal SwiftTerm sincronizada al directorio activo.',
      width: 2560,
      height: 1638,
    },
  ],
  'lumus-control': [
    {
      src: '/assets/lumus-control-demo.png',
      alt: 'Vista en uso de lumus-control mostrando la escena 3D de la habitación y controles de lámparas WiZ',
      caption: 'Escena 3D interactiva en Three.js para controlar cada luminaria WiZ por UDP en red local.',
      width: 3378,
      height: 1966,
    },
  ],
  brewmenu: [
    {
      src: '/assets/brewmenu.png',
      alt: 'Popover nativo de brewmenu en la barra de menú de macOS listando fórmulas y casks de Homebrew',
      caption: 'Popover nativo en SwiftUI desde la barra de menú con actualizaciones de Homebrew en un clic.',
      width: 1920,
      height: 1440,
    },
  ],
};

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
  const routePath = `/proyectos/${project.id}`;
  const pageUrl = canonical(routePath);
  const ogImageUrl = canonical(`${routePath}/opengraph-image`);
  const stackList = project.stack && project.stack.length > 0 ? project.stack : project.tech;
  const galleryShots = IN_USE_GALLERY[project.id] ?? [];
  const datePublished = PROJECT_PUBLISHED_ISO[project.id] ?? `${project.year}-01-01T12:00:00-03:00`;
  const dateModified = getRouteLastmod(routePath);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Proyectos', item: canonical('/proyectos') },
      { '@type': 'ListItem', position: 3, name: project.name, item: pageUrl },
    ],
  };

  const aboutEntity =
    caseStudy.schemaType === 'SoftwareApplication'
      ? {
          '@type': 'SoftwareApplication',
          name: project.name,
          url: project.url ?? pageUrl,
          applicationCategory: caseStudy.applicationCategory ?? 'UtilitiesApplication',
          operatingSystem: caseStudy.operatingSystem ?? 'Web',
          ...(project.id === 'bondimdp'
            ? {
                datePublished: '2026-04-29',
                author: personRef,
              }
            : { author: personRef }),
          ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
          ...(caseStudy.award ? { award: caseStudy.award } : {}),
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: project.id === 'bondimdp' ? 'ARS' : 'USD',
          },
        }
      : {
          '@type': 'CreativeWork',
          name: project.name,
          url: project.url ?? pageUrl,
          creator: personRef,
          ...(caseStudy.award ? { award: caseStudy.award } : {}),
        };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: caseStudy.h1,
    name: project.name,
    description: caseStudy.seoDescription,
    url: pageUrl,
    image: ogImageUrl,
    inLanguage: 'es-AR',
    datePublished,
    dateModified,
    author: personRef,
    publisher: personRef,
    isPartOf: { '@id': WEBSITE_ID },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': pageUrl,
    },
    keywords: stackList.join(', '),
    about: aboutEntity,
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
        performer: personRef,
      }
    : null;

  return (
    <>
      <JsonLd data={articleSchema} />
      {eventSchema ? <JsonLd data={eventSchema} /> : null}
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
          <header className="max-w-[780px]">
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

            <h1 className="mt-4 text-[clamp(2.125rem,4.5vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--ink-primary)]">
              {caseStudy.h1}
            </h1>

            <p className="mt-4 max-w-[60ch] text-lg leading-[1.55] text-[var(--ink-secondary)]">
              {project.description}
            </p>
          </header>

          {/* 8/4 Desktop Layout: Main Visual + Narrative on Left, Sticky Meta Sidebar on Right */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            {/* Primary 8-column flow */}
            <div className="min-w-0 lg:col-span-8">
              {/* Hero Visual (full-bleed, zero nested bezel) */}
              <figure className="card-material overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)]">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-canvas)]">
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={project.imageAlt ?? `Vista principal de ${project.name}`}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 720px"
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
                  <p className="mt-4 max-w-[62ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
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
                  <p className="mt-4 max-w-[62ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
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

                {galleryShots.length > 0 ? (
                  <section aria-labelledby="en-uso-heading">
                    <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      {project.id === 'bondimdp' ? '03 / Premio' : project.id === 'hackathon-cursor-mdp' ? '03 / Evento' : '03 / Producto'}
                    </span>
                    <h2
                      id="en-uso-heading"
                      className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
                    >
                      {project.id === 'bondimdp' ? 'ATiCMA Awards 2026' : project.id === 'hackathon-cursor-mdp' ? 'En el evento' : 'En uso'}
                    </h2>
                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      {galleryShots.map((shot, index) => (
                        <figure
                          key={shot.src}
                          className={`card-material overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)]${index === 0 ? ' sm:col-span-2' : ''}`}
                        >
                          <div className="overflow-hidden border-b border-[var(--hairline)] bg-[var(--surface-canvas)]">
                            <Image
                              src={shot.src}
                              alt={shot.alt}
                              width={shot.width}
                              height={shot.height}
                              sizes={index === 0 ? '(max-width: 1024px) 100vw, 720px' : '(max-width: 640px) 100vw, 360px'}
                              className="h-auto w-full object-cover"
                            />
                          </div>
                          <figcaption className="px-4 py-3 text-sm text-[var(--ink-secondary)]">
                            {shot.caption}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  </section>
                ) : null}

                <section aria-labelledby="resultado-heading">
                  <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    {galleryShots.length > 0 ? '04 / Impacto' : '03 / Impacto'}
                  </span>
                  <h2
                    id="resultado-heading"
                    className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
                  >
                    Resultado
                  </h2>
                  <p className="mt-4 max-w-[62ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
                    {caseStudy.outcome}
                  </p>

                  {caseStudy.metricsPeriods && caseStudy.metricsPeriods.length > 0 ? (
                    <div className="mt-6 space-y-6">
                      {caseStudy.metricsPeriods.map((period) => (
                        <div
                          key={period.title}
                          className="card-material rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--hairline)] pb-3">
                            <h3 className="text-base font-bold text-[var(--ink-primary)]">
                              {period.title}
                            </h3>
                            <span className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                              {period.source}
                            </span>
                          </div>
                          <dl
                            className={
                              period.items.length === 4
                                ? 'mt-4 grid grid-cols-2 gap-4'
                                : 'mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3'
                            }
                          >
                            {period.items.map((metric) => (
                              <div key={metric.label} className="flex flex-col">
                                <dt className="order-2 mt-1 text-xs leading-snug text-[var(--ink-secondary)]">
                                  {metric.label}
                                </dt>
                                <dd className="order-1 tabular-nums font-[family-name:var(--font-sans)] text-xl font-bold leading-none tracking-[-0.03em] text-[var(--ink-primary)]">
                                  {metric.value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {caseStudy.press && caseStudy.press.length > 0 ? (
                    <div className="mt-8">
                      <h3 className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                        Prensa y reconocimiento
                      </h3>
                      <ul className="grouped-list mt-3">
                        {caseStudy.press.map((entry) => (
                          <li key={entry.outlet} className="grouped-row px-5 py-4">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-sm font-semibold text-[var(--ink-primary)]">
                                {entry.outlet}
                              </span>
                              <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                                {entry.date}
                              </span>
                            </div>
                            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
                              {entry.url ? (
                                <a
                                  href={entry.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                                >
                                  {entry.title}
                                </a>
                              ) : (
                                entry.title
                              )}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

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
            </div>

            {/* Sticky 4-column Metadata Sidebar */}
            <aside
              aria-label={`Ficha técnica de ${project.name}`}
              className="lg:sticky lg:top-24 lg:col-span-4"
            >
              <div className="card-material rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6">
                {/* Impact Stats */}
                {project.stats && project.stats.length > 0 ? (
                  <div className="mb-6 border-b border-[var(--hairline)] pb-6">
                    <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      Impacto medido
                    </span>
                    <dl className="mt-4 grid grid-cols-3 gap-3">
                      {project.stats.map((stat) => (
                        <div key={stat.label} className="flex flex-col">
                          <dt className="order-2 mt-1 text-xs text-[var(--ink-secondary)]">
                            {stat.label}
                          </dt>
                          <dd className="order-1 tabular-nums font-[family-name:var(--font-sans)] text-2xl font-bold leading-none tracking-[-0.03em] text-[var(--ink-primary)]">
                            {stat.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}

                {/* Project Metadata */}
                <dl className="space-y-4">
                  <div className="border-b border-[var(--hairline)] pb-4">
                    <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                      Rol
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                      {caseStudy.role}
                    </dd>
                  </div>

                  {caseStudy.team ? (
                    <div className="border-b border-[var(--hairline)] pb-4">
                      <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        Equipo
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                        {caseStudy.team}
                      </dd>
                    </div>
                  ) : null}

                  {caseStudy.award ? (
                    <div className="border-b border-[var(--hairline)] pb-4">
                      <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        Premio
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[var(--warm-ink)]">
                        {caseStudy.award}
                      </dd>
                    </div>
                  ) : null}

                  <div className="border-b border-[var(--hairline)] pb-4">
                    <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                      Período
                    </dt>
                    <dd className="tabular-nums mt-1 text-sm font-medium text-[var(--ink-primary)]">
                      {caseStudy.timeline}
                    </dd>
                  </div>

                  <div className="border-b border-[var(--hairline)] pb-4">
                    <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                      Stack
                    </dt>
                    <dd className="mt-2">
                      <ul
                        className="flex flex-wrap gap-2"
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

                {/* Live / Repo Action Buttons */}
                {project.url || project.repoUrl ? (
                  <div className="mt-6 flex flex-col gap-3">
                    {project.url ? (
                      <Button
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="primary"
                        size="md"
                        magnetic
                        className="w-full"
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
                        className="w-full"
                      >
                        <GithubIcon size={16} aria-hidden="true" />
                        <span>Ver en GitHub</span>
                        <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                      </Button>
                    ) : null}
                  </div>
                ) : null}

                {/* Sidebar Contact CTA */}
                <div className="mt-6 border-t border-[var(--hairline)] pt-6">
                  <span className="block font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                    Disponible · Respuesta &lt;24 h
                  </span>
                  <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
                    ¿Querés charlar sobre un proyecto similar?
                  </p>
                  <Button
                    href="https://www.linkedin.com/in/dotfn"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant={project.url ? 'secondary' : 'primary'}
                    size="md"
                    className="mt-4 w-full"
                  >
                    <span>Hablemos por LinkedIn</span>
                    <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </aside>
          </div>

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

          {/* Internal Navigation Strip */}
          <nav
            aria-label="Enlaces internos del caso"
            className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-6"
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
            <Button href="/contact" variant="link" size="sm">
              <span>Contacto</span>
            </Button>
          </nav>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
