import { ViewTransition } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import { getRouteLastmod } from '@/lib/lastmod';
import { personRef, WEBSITE_ID } from '@/lib/schemas';
import { canonical, pageMetadata, PUBLIC_CITY, SITE_URL } from '@/lib/site';
import { getProjects } from '@/lib/content';
import { HTML_LANG, localizePath, type Locale } from '@/lib/i18n/config';
import { getLocale } from '@/lib/i18n/server';
import { GithubIcon } from '@/components/icons';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { AticmaBadge } from '@/components/award/aticma-badge';
import { YouTubeFacade } from '@/components/ui/youtube-facade';
import { ProjectCard, type ProjectItem } from '@/components/ui/project-card';
import {
  PROJECT_MORPH_OFF,
  projectHeroImageProps,
  projectMediaName,
  projectMorphShare,
} from '@/lib/project-morph';
import { preload } from 'react-dom';

function publishedProjects(locale: Locale): ProjectItem[] {
  return getProjects(locale).filter((project) => !project.archive && project.caseStudy);
}

const PROJECT_PUBLISHED_ISO: Record<string, string> = {
  bondimdp: '2026-04-29T12:00:00-03:00',
  'dotfn-macroblank': '2026-02-10T12:00:00-03:00',
  dotphin: '2026-03-01T12:00:00-03:00',
  'lumus-control': '2025-10-15T12:00:00-03:00',
  brewmenu: '2025-08-15T12:00:00-03:00',
  'hackathon-cursor-mdp': '2026-03-15T12:00:00-03:00',
  'merry-shipmas-nerdconf': '2026-12-16T12:00:00-03:00',
};

// Start date of event cases (Event.startDate is required by schema.org consumers).
const EVENT_START_DATE: Record<string, string> = {
  'merry-shipmas-nerdconf': '2026-12-12',
};

const HACKATHON_IDS = new Set(['hackathon-cursor-mdp', 'merry-shipmas-nerdconf']);

interface GalleryShot {
  src: string;
  alt: string;
  caption: string;
  /** English alt and caption; the Spanish pair above is the original. */
  en: { alt: string; caption: string };
  width: number;
  height: number;
  /** Takes the full row even when it is not the first shot. */
  full?: boolean;
  /** Tall phone screenshot: shown whole at phone width, centered on the canvas. */
  portrait?: boolean;
}

// TODO(nicolas): sumar capturas en uso de macroblank y hackathon
const IN_USE_GALLERY: Record<string, readonly GalleryShot[]> = {
  'hackathon-cursor-mdp': [
    {
      src: '/assets/hackathon-cursor-mdp-pitch.webp',
      alt: 'Pitch del equipo en la Cursor Hackathon Mar del Plata: Control agronómico de campo a dashboard, sin depender de la señal',
      caption: 'Pitch: control agronómico de campo a dashboard, sin depender de la señal.',
      en: {
        alt: 'The team pitching at the Cursor Hackathon Mar del Plata: agronomic control from the field to a dashboard, no signal needed',
        caption: 'Pitch: agronomic control from the field to a dashboard, no signal needed.',
      },
      width: 1600,
      height: 1067,
    },
    {
      src: '/assets/hackathon-cursor-mdp-trabajando.webp',
      alt: 'El equipo trabajando en sus notebooks durante la Cursor Hackathon Mar del Plata; Nicolás Jiménez, de barba, al centro',
      caption: 'Construyendo la demo contra reloj.',
      en: {
        alt: 'The team working on their laptops during the Cursor Hackathon Mar del Plata; Nicolás Jiménez, bearded, in the center',
        caption: 'Building the demo against the clock.',
      },
      width: 1600,
      height: 1067,
    },
    {
      src: '/assets/hackathon-cursor-mdp-demo.webp',
      alt: 'Demo del dashboard El campo en vivo proyectado en pantalla grande durante la Cursor Hackathon Mar del Plata',
      caption: 'Demo en vivo del dashboard El campo en vivo frente al jurado.',
      en: {
        alt: 'Demo of the El campo en vivo dashboard on the big screen during the Cursor Hackathon Mar del Plata',
        caption: 'Live demo of the El campo en vivo dashboard in front of the judges.',
      },
      width: 1600,
      height: 1067,
    },
  ],
  'merry-shipmas-nerdconf': [
    {
      src: '/assets/merry-shipmas-chat-imessage.webp',
      alt: 'Captura de iMessage: el agente de bondis responde cómo llegar de Luro y Jara a Colón e Independencia con el 552, dónde subirse y en cuántos minutos pasa',
      caption: 'El agente respondiendo por iMessage',
      en: {
        alt: 'iMessage screenshot: the bus agent replies how to get from Luro and Jara to Colón and Independencia on the 552, where to get on and how many minutes until it arrives',
        caption: 'The agent replying over iMessage',
      },
      width: 800,
      height: 1735,
      portrait: true,
    },
    {
      full: true,
      src: '/assets/merry-shipmas-grupal.webp',
      alt: 'Foto grupal de participantes y organizadores de la hackatón Merry Shipmas de NERDCONF frente al mural de UCIP en Mar del Plata',
      caption: 'Participantes y organización en UCIP. Foto: Luigi Canoro.',
      en: {
        alt: 'Group photo of participants and organizers of the NERDCONF Merry Shipmas hackathon in front of the UCIP mural in Mar del Plata',
        caption: 'Participants and organizers at UCIP. Photo: Luigi Canoro.',
      },
      width: 1400,
      height: 1051,
    },
    {
      src: '/assets/merry-shipmas-trabajando-1.webp',
      alt: 'Participantes trabajando en sus notebooks en las mesas de UCIP durante la hackatón Merry Shipmas',
      caption: 'Mesas de trabajo durante la hackatón. Foto: NERDCONF.',
      en: {
        alt: 'Participants working on their laptops at the UCIP tables during the Merry Shipmas hackathon',
        caption: 'Work tables during the hackathon. Photo: NERDCONF.',
      },
      width: 1300,
      height: 897,
    },
    {
      src: '/assets/merry-shipmas-trabajando-2.webp',
      alt: 'Equipos programando en notebooks mientras un fotógrafo registra la hackatón Merry Shipmas en UCIP',
      caption: 'Equipos programando en UCIP. Foto: NERDCONF.',
      en: {
        alt: 'Teams coding on laptops while a photographer covers the Merry Shipmas hackathon at UCIP',
        caption: 'Teams coding at UCIP. Photo: NERDCONF.',
      },
      width: 1340,
      height: 924,
    },
  ],
  bondimdp: [
    {
      src: '/assets/aticma-awards-2026-equipo.webp',
      alt: 'BondiMDP en la recepción del premio Proyecto Destacado Mar del Dev en los ATiCMA Awards 2026',
      caption:
        'ATiCMA Awards 2026 · Proyecto Destacado Mar del Dev · Recepción del premio por BondiMDP.',
      en: {
        alt: 'BondiMDP receiving the Proyecto Destacado Mar del Dev award at the ATiCMA Awards 2026',
        caption:
          'ATiCMA Awards 2026 · Proyecto Destacado Mar del Dev · BondiMDP receiving the award.',
      },
      width: 928,
      height: 522,
    },
  ],
  dotphin: [
    {
      src: '/assets/dotphin-app.png',
      alt: 'Interfaz de dotphin en macOS con paneles divididos, estado de Git y terminal integrada',
      caption: 'Paneles divididos en macOS con terminal SwiftTerm sincronizada al directorio activo.',
      en: {
        alt: 'dotphin on macOS with split panes, Git status and a built-in terminal',
        caption: 'Split panes on macOS with a SwiftTerm terminal synced to the active folder.',
      },
      width: 2560,
      height: 1638,
    },
  ],
  'lumus-control': [
    {
      src: '/assets/lumus-control-app.webp',
      alt: 'Ventana de Lumus Control en modo demo: lista de lámparas, brillo al 75 % y temperatura de blanco en 4000 K',
      caption: 'La app real en modo demo, con lámparas virtuales: brillo, color, escenas y automatización por lámpara.',
      en: {
        alt: 'Lumus Control window in demo mode: lamp list, brightness at 75% and white temperature at 4000 K',
        caption: 'The real app in demo mode, with virtual lamps: brightness, color, scenes and automation per lamp.',
      },
      width: 1324,
      height: 1168,
    },
  ],
  brewmenu: [
    {
      src: '/assets/brewmenu-dashboard.webp',
      alt: 'Ventana Dashboard de BrewMenu en macOS con colecciones, apps populares y herramientas de línea de comandos de Homebrew',
      caption: 'El Dashboard nativo en SwiftUI: explorar, instalar y actualizar Homebrew sin la terminal.',
      en: {
        alt: 'BrewMenu’s Dashboard window on macOS with Homebrew collections, popular apps and command-line tools',
        caption: 'The native SwiftUI Dashboard: browse, install and update Homebrew without the terminal.',
      },
      width: 1495,
      height: 1032,
    },
  ],
};

interface CaseVideo {
  youtubeId: string;
  poster: string;
  /** Spanish copy; `en` overrides it on the English page. */
  title: string;
  posterAlt: string;
  source: string;
  /** Publisher of the video, for VideoObject. */
  publisher: { name: string; url: string };
  /** From the YouTube watch page (uploadDate and duration as published there). */
  uploadDate: string;
  duration: string;
  inLanguage: string;
  description: string;
  en: { title: string; posterAlt: string; source: string; description: string };
}

// Interviews embedded on a case, played in place (YouTubeFacade) before the press list.
const CASE_VIDEO: Record<string, CaseVideo> = {
  bondimdp: {
    youtubeId: 'YG0y_2o0uzI',
    poster: '/assets/bondimdp-entrevista-mardel-makers.webp',
    title: 'Bondi MDP | la app para usuarios de colectivos de Mar del Plata | Tech Makers',
    posterAlt:
      'Miniatura de la entrevista de Mardel Makers: los creadores de BondiMDP frente a un colectivo y un celular con la app',
    source: 'Mardel Makers · 30 dic 2026',
    publisher: { name: 'Mardel Makers', url: 'https://mardelmakers.com.ar' },
    uploadDate: '2026-12-30T08:45:06-08:00',
    duration: 'PT19M10S',
    inLanguage: 'es',
    description: 'Entrevista de Mardel Makers a los creadores de BondiMDP.',
    en: {
      description: 'Mardel Makers interview with the creators of BondiMDP (in Spanish).',
      title: 'Bondi MDP | la app para usuarios de colectivos de Mar del Plata | Tech Makers',
      posterAlt:
        'Thumbnail of the Mardel Makers interview: the BondiMDP creators in front of a bus and a phone showing the app',
      source: 'Mardel Makers · Dec 30, 2026 · in Spanish',
    },
  },
};

const COPY = {
  es: {
    ogAlt: (name: string, category: string) => `${name} · ${category} por Nicolás Jiménez (dotfn)`,
    home: 'Inicio',
    projects: 'Proyectos',
    mainView: (name: string) => `Vista principal de ${name}`,
    placeholderMeta: 'Mar del Plata · Agroindustria · Equipo de 4',
    placeholderLine: 'De problema real a solución funcional navegable con agentes IA.',
    problem: 'El problema',
    approach: 'Enfoque y decisiones',
    decisions: 'Decisiones de diseño e ingeniería',
    galleryTitle: (id: string) =>
      id === 'bondimdp' ? 'ATiCMA Awards 2026' : HACKATHON_IDS.has(id) ? 'En el evento' : 'En uso',
    outcome: 'Resultado',
    press: 'Prensa y reconocimiento',
    interview: 'Entrevista',
    playInterview: (title: string) => `Reproducir entrevista: ${title}`,
    pressFeatures: 'Notas y entrevistas',
    pressMentions: 'Menciones',
    links: 'Enlaces',
    openSiteNamed: (label: string) => `Abrir sitio (${label})`,
    github: 'Ver en GitHub',
    sheet: (name: string) => `Ficha técnica de ${name}`,
    measured: 'Impacto medido',
    role: 'Rol',
    team: 'Equipo',
    award: 'Premio',
    period: 'Período',
    stackOf: (name: string) => `Stack de ${name}`,
    openSite: 'Abrir sitio',
    available: 'Disponible · Respuesta <24 h',
    similar: '¿Querés charlar sobre un proyecto similar?',
    linkedin: 'Hablemos por LinkedIn',
    explore: 'Seguir explorando',
    others: 'Otros proyectos',
    allSix: 'Ver los 7 proyectos',
    internal: 'Enlaces internos del caso',
    backWork: 'Volver a Trabajo en inicio',
    all: 'Todos los proyectos',
    cv: 'Ver CV',
    contact: 'Contacto',
  },
  en: {
    ogAlt: (name: string, category: string) => `${name} · ${category} by Nicolás Jiménez (dotfn)`,
    home: 'Home',
    projects: 'Projects',
    mainView: (name: string) => `Main view of ${name}`,
    placeholderMeta: 'Mar del Plata · Agribusiness · Team of 4',
    placeholderLine: 'From a real problem to a clickable working solution, built with AI agents.',
    problem: 'The problem',
    approach: 'Approach and decisions',
    decisions: 'Design and engineering decisions',
    galleryTitle: (id: string) =>
      id === 'bondimdp' ? 'ATiCMA Awards 2026' : HACKATHON_IDS.has(id) ? 'At the event' : 'In use',
    outcome: 'Outcome',
    press: 'Press and recognition',
    interview: 'Interview',
    playInterview: (title: string) => `Play interview: ${title}`,
    pressFeatures: 'Articles and interviews',
    pressMentions: 'Mentions',
    links: 'Links',
    openSiteNamed: (label: string) => `Open site (${label})`,
    github: 'View on GitHub',
    sheet: (name: string) => `${name} fact sheet`,
    measured: 'Measured impact',
    role: 'Role',
    team: 'Team',
    award: 'Award',
    period: 'Timeline',
    stackOf: (name: string) => `${name} stack`,
    openSite: 'Open site',
    available: 'Available · Reply in <24 h',
    similar: 'Want to talk about a similar project?',
    linkedin: "Let's talk on LinkedIn",
    explore: 'Keep exploring',
    others: 'Other projects',
    allSix: 'See all 7 projects',
    internal: 'Case study internal links',
    backWork: 'Back to Work on the home page',
    all: 'All projects',
    cv: 'See CV',
    contact: 'Contact',
  },
};

function getPublishedProject(locale: Locale, slug: string): ProjectItem | undefined {
  return publishedProjects(locale).find((project) => project.id === slug);
}

function getSiblingProjects(locale: Locale, slug: string): ProjectItem[] {
  const PUBLISHED_PROJECTS = publishedProjects(locale);
  const index = PUBLISHED_PROJECTS.findIndex((project) => project.id === slug);
  if (index === -1) return PUBLISHED_PROJECTS.slice(0, 2);
  const total = PUBLISHED_PROJECTS.length;
  return [
    PUBLISHED_PROJECTS[(index + 1) % total],
    PUBLISHED_PROJECTS[(index + 2) % total],
  ];
}

export function generateStaticParams() {
  return publishedProjects('es').map((project) => ({ slug: project.id }));
}

interface ProjectCaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectCaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const project = getPublishedProject(locale, slug);

  if (!project || !project.caseStudy) {
    return {};
  }

  return pageMetadata({
    locale,
    title: project.caseStudy.seoTitle,
    description: project.caseStudy.seoDescription,
    path: `/proyectos/${project.id}`,
    ogType: 'article',
    ogImage: `/proyectos/${project.id}/opengraph-image`,
    ogAlt: COPY[locale].ogAlt(project.name, project.category),
  });
}

export default async function ProjectCaseStudyPage({ params }: ProjectCaseStudyPageProps) {
  const { slug } = await params;
  const locale = await getLocale();
  const t = COPY[locale];
  const project = getPublishedProject(locale, slug);

  if (!project || !project.caseStudy) {
    notFound();
  }

  const { caseStudy } = project;
  const isWarmBadge = project.id === 'bondimdp' || HACKATHON_IDS.has(project.id);
  const siblings = getSiblingProjects(locale, project.id);
  const projectIds = publishedProjects(locale).map((item) => item.id);
  const heroImage = project.image
    ? projectHeroImageProps(project.image, project.imageAlt ?? t.mainView(project.name))
    : null;
  // LCP: same preload next/image emits for `preload`, for the exact responsive candidate.
  if (heroImage) {
    preload(heroImage.src, {
      as: 'image',
      imageSrcSet: heroImage.srcSet,
      imageSizes: heroImage.sizes,
      fetchPriority: 'high',
    });
  }
  const routePath = `/proyectos/${project.id}`;
  const pageUrl = canonical(routePath, locale);
  const ogImageUrl = canonical(`${routePath}/opengraph-image`, locale);
  const stackList = project.stack && project.stack.length > 0 ? project.stack : project.tech;
  const galleryShots = (IN_USE_GALLERY[project.id] ?? []).map((shot) =>
    locale === 'es' ? shot : { ...shot, ...shot.en },
  );
  const caseVideoRaw = CASE_VIDEO[project.id];
  const caseVideo = caseVideoRaw
    ? locale === 'es'
      ? caseVideoRaw
      : { ...caseVideoRaw, ...caseVideoRaw.en }
    : null;
  // Articles written about the project vs. coverage that only names it (e.g. award lists).
  const pressItems = caseStudy.press ?? [];
  const pressFeatures = pressItems.filter((entry) => entry.kind !== 'mention');
  const pressMentions = pressItems.filter((entry) => entry.kind === 'mention');
  const pressGroups =
    pressMentions.length === 0
      ? pressFeatures.length > 0
        ? [{ key: 'all', label: null, items: pressFeatures }]
        : []
      : [
          ...(pressFeatures.length > 0
            ? [{ key: 'features', label: t.pressFeatures, items: pressFeatures }]
            : []),
          { key: 'mentions', label: t.pressMentions, items: pressMentions },
        ];
  const datePublished = PROJECT_PUBLISHED_ISO[project.id] ?? `${project.year}-01-01T12:00:00-03:00`;
  const dateModified = getRouteLastmod(routePath);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t.home, item: canonical('/', locale) },
      { '@type': 'ListItem', position: 2, name: t.projects, item: canonical('/proyectos', locale) },
      { '@type': 'ListItem', position: 3, name: project.name, item: pageUrl },
    ],
  };

  const videoUrl = caseVideo ? `https://www.youtube.com/watch?v=${caseVideo.youtubeId}` : null;
  const videoSchema =
    caseVideo && videoUrl
      ? {
          '@context': 'https://schema.org',
          '@type': 'VideoObject',
          '@id': `${pageUrl}#video`,
          name: caseVideo.title,
          description: caseVideo.description,
          thumbnailUrl: [
            `${SITE_URL}${caseVideo.poster}`,
            `https://i.ytimg.com/vi/${caseVideo.youtubeId}/hqdefault.jpg`,
          ],
          uploadDate: caseVideo.uploadDate,
          duration: caseVideo.duration,
          inLanguage: caseVideo.inLanguage,
          url: videoUrl,
          embedUrl: `https://www.youtube.com/embed/${caseVideo.youtubeId}`,
          publisher: { '@type': 'Organization', ...caseVideo.publisher },
          about: { '@type': 'SoftwareApplication', name: project.name, url: project.url ?? pageUrl },
        }
      : null;

  // Press written about the project (not award lists that only name it), as shown in
  // the "Notas y entrevistas" group. The embedded interview points at its VideoObject.
  const subjectOf = pressFeatures
    .filter((entry) => entry.url)
    .map((entry) =>
      entry.url === videoUrl
        ? { '@id': `${pageUrl}#video` }
        : {
            '@type': 'Article',
            headline: entry.title,
            url: entry.url,
            publisher: { '@type': 'Organization', name: entry.outlet },
          },
    );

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
          ...(project.repoUrl
            ? { isBasedOn: { '@type': 'SoftwareSourceCode', codeRepository: project.repoUrl } }
            : {}),
          ...(caseStudy.award ? { award: caseStudy.award } : {}),
          ...(subjectOf.length > 0 ? { subjectOf } : {}),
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
          ...(subjectOf.length > 0 ? { subjectOf } : {}),
        };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: caseStudy.h1,
    name: project.name,
    description: caseStudy.seoDescription,
    url: pageUrl,
    image: ogImageUrl,
    inLanguage: HTML_LANG[locale],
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
        ...(EVENT_START_DATE[project.id] ? { startDate: EVENT_START_DATE[project.id] } : {}),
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
      {videoSchema ? <JsonLd data={videoSchema} /> : null}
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
                  href={localizePath('/', locale)}
                  // Home opens at the top, far from the project's card: just the page transition.
                  transitionTypes={[PROJECT_MORPH_OFF]}
                  className="inline-flex min-h-11 min-w-11 items-center transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--ink-primary)] lg:min-h-8 lg:min-w-6"
                >
                  {t.home}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={14} strokeWidth={1.75} />
              </li>
              <li>
                <Link
                  href={localizePath('/proyectos', locale)}
                  className="inline-flex min-h-11 min-w-11 items-center transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--ink-primary)] lg:min-h-8 lg:min-w-6"
                >
                  {t.projects}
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
              {project.id === 'bondimdp' ? (
                <AticmaBadge />
              ) : (
                <Chip
                  variant={isWarmBadge ? 'warm' : 'accent'}
                  shape="pill"
                  className="font-semibold"
                >
                  {project.highlight}
                </Chip>
              )}
            </div>

            <h1 className="mt-4 text-[clamp(2.125rem,4.5vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--ink-primary)]">
              {caseStudy.h1}
            </h1>

            {caseStudy.lead ? (
              <p className="mt-4 max-w-[60ch] text-lg font-medium leading-[1.55] text-[var(--ink-primary)]">
                {caseStudy.lead}
              </p>
            ) : null}
            <p
              className={`${caseStudy.lead ? 'mt-2' : 'mt-4'} max-w-[60ch] text-lg leading-[1.55] text-[var(--ink-secondary)]`}
            >
              {caseStudy.subtitle ?? project.description}
            </p>
          </header>

          {/* 8/4 Desktop Layout: Main Visual + Narrative on Left, Sticky Meta Sidebar on Right */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            {/* Primary 8-column flow */}
            <div className="min-w-0 lg:col-span-8">
              {/* Hero Visual (full-bleed, zero nested bezel) */}
              <figure className="card-material overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)]">
                {/* Same name as the project card's media: it morphs into this hero */}
                <ViewTransition
                  name={projectMediaName(project.id)}
                  share={projectMorphShare(project.id, projectIds)}
                  default="none"
                >
                {/* Own radius (the figure's, inside its 1px border) so the morph flies rounded */}
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[calc(var(--radius-md)-1px)] bg-[var(--surface-canvas)]">
                  {heroImage ? (
                    // Plain <img> on purpose (see projectHeroImageProps): React waits for it
                    // before capturing the morph, which next/image's onLoad would prevent.
                    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
                    <img {...heroImage} />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-[var(--warm-soft)] p-6 sm:p-8">
                      <span className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--warm-ink)]">
                        {t.placeholderMeta}
                      </span>
                      <div>
                        <span className="tabular-nums block font-[family-name:var(--font-mono)] text-5xl font-bold leading-none tracking-[-0.04em] text-[var(--warm-ink)] sm:text-6xl">
                          &lt;6h
                        </span>
                        <span className="mt-3 block max-w-[44ch] text-sm font-medium text-[var(--warm-ink)] sm:text-base">
                          {t.placeholderLine}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
                </ViewTransition>
              </figure>

              {/* Structured Case Study Narrative */}
              <article className="mt-12 space-y-12">
                <section aria-labelledby="problema-heading">
                  <h2
                    id="problema-heading"
                    className="text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
                  >
                    {t.problem}
                  </h2>
                  <p className="mt-4 max-w-[58ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
                    {caseStudy.problem}
                  </p>
                </section>

                <section aria-labelledby="enfoque-heading">
                  <h2
                    id="enfoque-heading"
                    className="text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
                  >
                    {t.approach}
                  </h2>
                  <p className="mt-4 max-w-[58ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
                    {caseStudy.approach}
                  </p>

                  <ol className="grouped-list mt-6" aria-label={t.decisions}>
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
                    <h2
                      id="en-uso-heading"
                      className="text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
                    >
                      {t.galleryTitle(project.id)}
                    </h2>
                    <div className="mt-6 grid gap-6 sm:grid-cols-2">
                      {galleryShots.map((shot, index) => (
                        <figure
                          key={shot.src}
                          className={`card-material overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)]${index === 0 || shot.full ? ' sm:col-span-2' : ''}`}
                        >
                          <div
                            className={`overflow-hidden border-b border-[var(--hairline)] bg-[var(--surface-canvas)]${shot.portrait ? ' px-6 py-6 sm:py-8' : ''}`}
                          >
                            <Image
                              src={shot.src}
                              alt={shot.alt}
                              width={shot.width}
                              height={shot.height}
                              sizes={
                                shot.portrait
                                  ? '300px'
                                  : index === 0 || shot.full
                                    ? '(max-width: 1024px) 100vw, 720px'
                                    : '(max-width: 640px) 100vw, 360px'
                              }
                              className={
                                shot.portrait
                                  ? 'mx-auto h-auto w-full max-w-[300px] rounded-[var(--radius-md)]'
                                  : 'h-auto w-full object-cover'
                              }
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
                  <h2
                    id="resultado-heading"
                    className="text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
                  >
                    {t.outcome}
                  </h2>
                  <p className="mt-4 max-w-[58ch] text-base leading-[1.6] text-[var(--ink-secondary)]">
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

                  {caseVideo ? (
                    <div className="mt-8">
                      <h3 className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                        {t.interview}
                      </h3>
                      <figure className="card-material mt-3 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)]">
                        <YouTubeFacade
                          id={caseVideo.youtubeId}
                          title={caseVideo.title}
                          poster={caseVideo.poster}
                          posterAlt={caseVideo.posterAlt}
                          playLabel={t.playInterview(caseVideo.title)}
                          videoLang={locale === 'en' ? 'es' : undefined}
                        />
                        <figcaption className="border-t border-[var(--hairline)] px-4 py-3 text-sm text-[var(--ink-secondary)]">
                          {caseVideo.source}
                        </figcaption>
                      </figure>
                    </div>
                  ) : null}

                  {pressGroups.length > 0 ? (
                    <div className="mt-8">
                      <h3 className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                        {t.press}
                      </h3>
                      {pressGroups.map((group, groupIndex) => (
                        <div key={group.key} className={groupIndex === 0 ? 'mt-3' : 'mt-6'}>
                          {group.label ? (
                            <h4 className="text-sm font-semibold text-[var(--ink-secondary)]">
                              {group.label}
                            </h4>
                          ) : null}
                          <ul className={group.label ? 'grouped-list mt-2' : 'grouped-list'}>
                            {group.items.map((entry) => (
                              <li key={entry.url ?? entry.outlet} className="grouped-row px-5 py-4">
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
                                      // Press headlines are quoted in their original language.
                                      lang={entry.lang ?? (locale === 'en' ? 'es' : undefined)}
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
                      ))}
                    </div>
                  ) : null}

                  {caseStudy.links && caseStudy.links.length > 0 ? (
                    <div className="mt-8">
                      <h3 className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                        {t.links}
                      </h3>
                      <ul className="grouped-list mt-3">
                        {caseStudy.links.map((link) => (
                          <li key={link.url} className="grouped-row">
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex min-h-11 items-center justify-between gap-3 px-5 py-3 text-sm font-semibold text-[var(--accent-ink)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--ink-primary)]"
                            >
                              <span>{link.label}</span>
                              <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                            </a>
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
                          <span>{t.openSiteNamed(project.urlLabel ?? project.name)}</span>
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
                          <span>{t.github}</span>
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
              aria-label={t.sheet(project.name)}
              className="lg:sticky lg:top-24 lg:col-span-4"
            >
              <div className="card-material rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6">
                {/* Impact Stats */}
                {project.stats && project.stats.length > 0 ? (
                  <div className="mb-6 border-b border-[var(--hairline)] pb-6">
                    <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      {t.measured}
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
                  {caseStudy.role ? (
                    <div className="border-b border-[var(--hairline)] pb-4">
                      <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        {t.role}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                        {caseStudy.role}
                      </dd>
                    </div>
                  ) : null}

                  {caseStudy.team ? (
                    <div className="border-b border-[var(--hairline)] pb-4">
                      <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        {t.team}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[var(--ink-primary)]">
                        {caseStudy.team}
                      </dd>
                    </div>
                  ) : null}

                  {caseStudy.award ? (
                    <div className="border-b border-[var(--hairline)] pb-4">
                      <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        {t.award}
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[var(--warm-ink)]">
                        {caseStudy.award}
                      </dd>
                    </div>
                  ) : null}

                  <div className="border-b border-[var(--hairline)] pb-4">
                    <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                      {t.period}
                    </dt>
                    <dd className="tabular-nums mt-1 text-sm font-medium text-[var(--ink-primary)]">
                      {caseStudy.timeline}
                    </dd>
                  </div>

                  {/* Without site/repo buttons the contact CTA's top rule closes the list. */}
                  <div
                    className={
                      project.url || project.repoUrl ? 'border-b border-[var(--hairline)] pb-4' : undefined
                    }
                  >
                    <dt className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                      Stack
                    </dt>
                    <dd className="mt-2">
                      <ul
                        className="flex flex-wrap gap-2"
                        aria-label={t.stackOf(project.name)}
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
                        <span>{t.openSite}</span>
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
                        <span>{t.github}</span>
                        <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                      </Button>
                    ) : null}
                  </div>
                ) : null}

                {/* Sidebar Contact CTA */}
                <div className="mt-6 border-t border-[var(--hairline)] pt-6">
                  <span className="block font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                    {t.available}
                  </span>
                  <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
                    {t.similar}
                  </p>
                  <Button
                    href="https://www.linkedin.com/in/dotfn"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant={project.url ? 'secondary' : 'primary'}
                    size="md"
                    className="mt-4 w-full"
                  >
                    <span>{t.linkedin}</span>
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
                  {t.explore}
                </span>
                <h2
                  id="otros-proyectos-heading"
                  className="mt-2 text-[clamp(1.5rem,2.2vw,2rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--ink-primary)]"
                >
                  {t.others}
                </h2>
              </div>

              <Button href={localizePath('/proyectos', locale)} variant="link" size="sm">
                <span>{t.allSix}</span>
                <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {siblings.map((sibling) => (
                <ProjectCard
                  key={sibling.id}
                  project={sibling}
                  // Morph only when this card is the one clicked, never on browser back.
                  morph={{ ids: projectIds, fallback: 'none' }}
                />
              ))}
            </div>
          </section>

          {/* Internal Navigation Strip */}
          <nav
            aria-label={t.internal}
            className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[var(--hairline)] pt-6"
          >
            <Button href={localizePath('/#trabajo', locale)} variant="link" size="sm">
              <ArrowLeft size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>{t.backWork}</span>
            </Button>
            <Button href={localizePath('/proyectos', locale)} variant="link" size="sm">
              <span>{t.all}</span>
            </Button>
            <Button href={localizePath('/cv', locale)} variant="link" size="sm">
              <span>{t.cv}</span>
            </Button>
            <Button href={localizePath('/contact', locale)} variant="link" size="sm">
              <span>{t.contact}</span>
            </Button>
          </nav>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
