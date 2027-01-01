import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { getPublishedProjects } from '@/lib/content';
import { localizePath, type Locale } from '@/lib/i18n/config';
import { getLocale } from '@/lib/i18n/server';
import { PUBLIC_LOCATION, canonical, pageMetadata } from '@/lib/site';
import { aboutSchema } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

const META = {
  es: {
    title: 'Sobre Nicolás Jiménez · Full Stack y diseño multimedial',
    description:
      'Nicolás Jiménez (dotfn), Full Stack Engineer en Mar del Plata. Cofundador de BondiMDP y autor de dotphin, macroblank, lumus-control y brewmenu.',
  },
  en: {
    title: 'About Nicolás Jiménez · Full Stack and multimedia design',
    description:
      'Nicolás Jiménez (dotfn), Full Stack Engineer in Mar del Plata, Argentina. Co-founder of BondiMDP and maker of dotphin, macroblank, lumus-control and brewmenu.',
  },
};

const COPY = {
  es: {
    breadcrumb: 'Ruta de navegación',
    home: 'Inicio',
    here: 'Sobre mí',
    portrait: 'Retrato de Nicolás Jiménez (dotfn)',
    h1: 'Sobre Nicolás Jiménez (dotfn)',
    how: 'Quién soy y cómo trabajo',
    products: 'Productos publicados',
    background: 'Trayectoria y formación',
    nap: 'Datos de contacto',
    name: 'Nombre',
    location: 'Ubicación',
    website: 'Sitio web',
    linkedin: 'Hablemos por LinkedIn',
    cv: 'Ver CV completo',
    projects: 'Ver proyectos',
    contact: 'Ir a Contacto',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    home: 'Home',
    here: 'About',
    portrait: 'Portrait of Nicolás Jiménez (dotfn)',
    h1: 'About Nicolás Jiménez (dotfn)',
    how: 'Who I am and how I work',
    products: 'Shipped products',
    background: 'Background and education',
    nap: 'Contact details',
    name: 'Name',
    location: 'Location',
    website: 'Website',
    linkedin: "Let's talk on LinkedIn",
    cv: 'See the full CV',
    projects: 'See projects',
    contact: 'Go to Contact',
  },
};

const H2 =
  'mt-12 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]';
const P = 'max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]';
const INLINE_LINK =
  'text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]';
const ROW = 'grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center';
const DT = 'font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]';

const LA_CAPITAL_URL =
  'https://www.lacapitalmdp.com/lanzaron-bondi-mdp-la-alternativa-a-la-aplicacion-cuando-llega-para-usuarios-de-colectivos/';
const MARDEL_MAKERS_URL = 'https://mardelmakers.com.ar/app-colectivos-mar-del-plata-bondi-mdp/';

function CaseLink({ id, locale, children }: { id: string; locale: Locale; children: ReactNode }) {
  return (
    <Link href={localizePath(`/proyectos/${id}`, locale)} className={INLINE_LINK}>
      {children}
    </Link>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={INLINE_LINK}>
      {children}
    </a>
  );
}

function IntroEs() {
  return (
    <>
      Soy Nicolás Jiménez (dotfn), Full Stack Engineer con mentalidad Forward Deployed desde{' '}
      {PUBLIC_LOCATION}. Diseño, programo y llevo productos digitales a producción de punta a punta,
      combinando diseño multimedial, ingeniería de software e inteligencia artificial sin handoff
      entre equipos.
    </>
  );
}

function IntroEn() {
  return (
    <>
      I&apos;m Nicolás Jiménez (dotfn), a Full Stack Engineer with a Forward Deployed mindset, based
      in {PUBLIC_LOCATION}. I design, build and ship digital products end to end, combining
      multimedia design, software engineering and AI, with no handoff between teams.
    </>
  );
}

function HowEs() {
  return (
    <>
      <p className={`mt-3 ${P}`}>
        Mi forma de trabajar arranca cerca del problema real. Antes de escribir código hablo con quien
        lo sufre, reviso dónde se rompe la experiencia actual y defino qué tiene sentido resolver
        primero. Prototipo en Figma, construyo el frontend y la integración técnica en React, Next.js,
        TypeScript, Astro, Tauri o SwiftUI, y acompaño el producto en producción midiendo cómo se usa
        de verdad.
      </p>
      <p className={`mt-4 ${P}`}>
        Trabajo con agentes de IA como Claude y Cursor todos los días para acortar la distancia entre
        una idea y algo usable, pero bajo una regla simple: la herramienta da velocidad y el criterio
        humano decide cada línea que sale a producción. Uso Linux hace más de diez años, automatizo
        tareas desde la terminal y prefiero herramientas rápidas, claras y honestas con quien está del
        otro lado de la pantalla.
      </p>
    </>
  );
}

function HowEn() {
  return (
    <>
      <p className={`mt-3 ${P}`}>
        My work starts close to the real problem. Before writing code I talk to the people who live
        with it, look at where the current experience breaks and decide what is worth solving first. I
        prototype in Figma, build the frontend and the technical integration in React, Next.js,
        TypeScript, Astro, Tauri or SwiftUI, and stay with the product in production, measuring how it
        actually gets used.
      </p>
      <p className={`mt-4 ${P}`}>
        I work with AI agents like Claude and Cursor every day to shorten the distance between an idea
        and something usable, under one simple rule: the tool brings speed, and human judgment decides
        every line that ships. I&apos;ve been on Linux for more than ten years, I automate tasks from
        the terminal, and I prefer tools that are fast, clear and honest with whoever is on the other
        side of the screen.
      </p>
    </>
  );
}

function ProductsEs({ locale }: { locale: Locale }) {
  return (
    <>
      <p className={`mt-3 ${P}`}>
        En enero de 2026 cofundé{' '}
        <CaseLink id="bondimdp" locale={locale}>
          BondiMDP
        </CaseLink>{' '}
        (lanzada el 29 de abril de 2026), una Progressive Web App gratuita y sin registro (también en
        Google Play) de colectivos en tiempo real para Mar del Plata. Creció 100% de forma orgánica:
        19.267 usuarios únicos en su primer mes y 22.893 usuarios activos en 90 días (133.694 sesiones
        y 763k vistas en el primer trimestre), con cobertura en{' '}
        <ExternalLink href={LA_CAPITAL_URL}>Diario La Capital</ExternalLink>, Mi8, Noticias de
        Bariloche y <ExternalLink href={MARDEL_MAKERS_URL}>Mardel Makers</ExternalLink> (nota y
        entrevista en video), y fue ganadora en los ATiCMA Awards 2026 (categoría Proyecto Destacado
        Mar del Dev), premio que reportaron 0223, ATICMA y El Portal de Magdalena.
      </p>
      <p className={`mt-4 ${P}`}>
        Además diseño, programo y mantengo productos propios en web, escritorio y macOS: archivo
        editorial interactivo 3D en{' '}
        <CaseLink id="dotfn-macroblank" locale={locale}>
          dotfn-macroblank
        </CaseLink>
        , gestor de archivos nativo con SwiftUI en{' '}
        <CaseLink id="dotphin" locale={locale}>
          dotphin
        </CaseLink>
        , control local de lámparas WiZ sin nube en{' '}
        <CaseLink id="lumus-control" locale={locale}>
          lumus-control
        </CaseLink>
        , gestor de Homebrew para la barra de menú en{' '}
        <CaseLink id="brewmenu" locale={locale}>
          brewmenu
        </CaseLink>
        , y una solución funcional para agroindustria armada en menos de 6 horas junto a un equipo de
        cuatro personas en la{' '}
        <CaseLink id="hackathon-cursor-mdp" locale={locale}>
          Hackathon Cursor MdP
        </CaseLink>
        .
      </p>
    </>
  );
}

function ProductsEn({ locale }: { locale: Locale }) {
  return (
    <>
      <p className={`mt-3 ${P}`}>
        In January 2026 I co-founded{' '}
        <CaseLink id="bondimdp" locale={locale}>
          BondiMDP
        </CaseLink>{' '}
        (launched April 29, 2026): a free, no-sign-up Progressive Web App (also
        on Google Play) with live bus arrivals for Mar del Plata. It grew 100% organically: 19,267
        unique users in its first month and 22,893 active users in 90 days (133,694 sessions and 763k
        views in the first quarter), with coverage in{' '}
        <ExternalLink href={LA_CAPITAL_URL}>Diario La Capital</ExternalLink>, Mi8, Noticias de
        Bariloche and <ExternalLink href={MARDEL_MAKERS_URL}>Mardel Makers</ExternalLink> (article
        and video interview), and it won at the ATiCMA Awards 2026 (Proyecto Destacado Mar del Dev
        category), as reported by 0223, ATICMA and El Portal de Magdalena.
      </p>
      <p className={`mt-4 ${P}`}>
        I also design, build and maintain my own products for the web, desktop and macOS: a 3D
        interactive editorial archive in{' '}
        <CaseLink id="dotfn-macroblank" locale={locale}>
          dotfn-macroblank
        </CaseLink>
        , a native SwiftUI file manager in{' '}
        <CaseLink id="dotphin" locale={locale}>
          dotphin
        </CaseLink>
        , local WiZ lamp control with no cloud in{' '}
        <CaseLink id="lumus-control" locale={locale}>
          lumus-control
        </CaseLink>
        , a Homebrew manager for the menu bar in{' '}
        <CaseLink id="brewmenu" locale={locale}>
          brewmenu
        </CaseLink>
        , and a working agribusiness solution built in under 6 hours with a team of four at the{' '}
        <CaseLink id="hackathon-cursor-mdp" locale={locale}>
          Hackathon Cursor MdP
        </CaseLink>
        .
      </p>
    </>
  );
}

function BackgroundEs() {
  return (
    <>
      <p className={`mt-3 ${P}`}>
        Hoy me desempeño full-time como Full Stack Engineer en Grupo Becon desde Mar del Plata, en
        paralelo a la evolución de BondiMDP y mis herramientas personales.
      </p>
      <p className={`mt-4 ${P}`}>
        Desde mediados de 2021 hasta 2024 trabajé en gastronomía (camarero, caja y cocina), trato directo con clientes
        y ritmo bajo presión. Desde 2023 también desarrollo sitios web freelance para pequeños
        comercios locales, como <ExternalLink href="https://gracielasoria.com">Graciela Soria</ExternalLink>{' '}
        (Joyería y Orfebrería en Mar del Plata) y otros sitios de comercios de la ciudad. Todo ese
        recorrido se apoya en autoformación continua desde 2018 (Frontend Mentor, Astro, sistemas de
        diseño, IA y agentes). En diciembre de 2024 armé el prototipo menu-r (en repo privado): una
        idea nacida en la cocina para pedir desde una carta digital en la mesa con envío automático a
        caja y control del restaurante. Además participo en la comunidad{' '}
        <ExternalLink href="https://mardelplata.dev.ar">Mardelplata.dev</ExternalLink>, donde fui parte
        de la primera Cursor Hackathon de Mar del Plata y BondiMDP ganó en los ATiCMA Awards 2026 como
        Proyecto Destacado Mar del Dev.
      </p>
      <p className={`mt-4 ${P}`}>
        Antes de esa etapa también fui el único programador en un equipo universitario
        interdisciplinario de seis personas, donde desarrollamos un videojuego interactivo controlado
        con una alfombra sensorizada física que probaron más de 100 personas en muestra pública.
      </p>
      <p className={`mt-4 ${P}`}>
        En lo académico, mi recorrido cruza ingeniería y arte visual desde el inicio: cursé
        Licenciatura en Informática en la Facultad de Informática de la UNLP (2018), Licenciatura en
        Artes Audiovisuales (2018) y tres años de la Licenciatura en Diseño Multimedial en la Facultad
        de Artes de la UNLP (2019 a 2022). Entre 2025 y 2026 estudié la Tecnicatura Universitaria en
        Programación en la Universidad Tecnológica Nacional (UTN) de Mar del Plata. Ese cruce es el que
        me permite unir negocio, experiencia de usuario y código en un mismo proceso.
      </p>
    </>
  );
}

function BackgroundEn() {
  return (
    <>
      <p className={`mt-3 ${P}`}>
        Today I work full-time as a Full Stack Engineer at Grupo Becon in Mar del Plata, while BondiMDP
        and my own tools keep evolving alongside.
      </p>
      <p className={`mt-4 ${P}`}>
        From mid-2021 to 2024 I worked in hospitality (waiter, register and kitchen): customers face to
        face and a fast pace under pressure. Since 2023 I&apos;ve also built freelance websites for small
        local businesses, like{' '}
        <ExternalLink href="https://gracielasoria.com">Graciela Soria</ExternalLink> (jewelry and
        goldsmithing in Mar del Plata) and other shops in the city. All of it rests on steady
        self-directed learning since 2018 (Frontend Mentor, Astro, design systems, AI and agents). In
        December 2024 I built the menu-r prototype (private repo): an idea born in the kitchen to order
        from a digital menu at the table, with orders sent straight to the register and controls for
        the restaurant. I&apos;m also part of the{' '}
        <ExternalLink href="https://mardelplata.dev.ar">Mardelplata.dev</ExternalLink> community,
        where I took part in the first Cursor Hackathon in Mar del Plata and BondiMDP won at the ATiCMA
        Awards 2026 as Proyecto Destacado Mar del Dev.
      </p>
      <p className={`mt-4 ${P}`}>
        Before that I was the only programmer on a six-person interdisciplinary university team, where
        we built an interactive video game controlled with a physical sensor mat, played by more than
        100 people at a public exhibition.
      </p>
      <p className={`mt-4 ${P}`}>
        On the academic side, my path has crossed engineering and visual arts from the start: I studied
        Computer Science (Licenciatura en Informática) at UNLP&apos;s School of Computer Science (2018),
        Audiovisual Arts (2018) and three years of Multimedia Design at UNLP&apos;s School of Arts (2019
        to 2022). Between 2025 and 2026 I studied for an Associate Degree in Programming at the
        Universidad Tecnológica Nacional (UTN) in Mar del Plata. That mix is what lets me join business,
        user experience and code in a single process.
      </p>
    </>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({ locale, ...META[locale], path: '/about', ogType: 'profile' });
}

export default async function AboutPage() {
  const locale = await getLocale();
  const t = COPY[locale];
  const projects = getPublishedProjects(locale);
  const es = locale === 'es';

  return (
    <>
      <JsonLd data={aboutSchema(locale)} />
      <SiteHeader />

      <PageViewTransition>
        <main id="main" className="mx-auto max-w-[680px] px-4 py-16 sm:px-6 sm:py-24">
          <nav aria-label={t.breadcrumb} className="mb-6">
            <ol className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <li>
                <Link
                  href={localizePath('/', locale)}
                  className="-ml-2 inline-flex min-h-11 items-center rounded-[var(--radius-xs)] px-2 text-[var(--ink-muted)] no-underline transition-colors duration-[var(--dur-micro)] hover:text-[var(--ink-primary)] lg:min-h-8"
                >
                  {t.home}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[var(--ink-primary)]">
                {t.here}
              </li>
            </ol>
          </nav>

          <header className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)]">
              <Image
                src="/contact-profile.jpg"
                alt={t.portrait}
                width={96}
                height={96}
                priority
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0">
              <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                {t.here}
              </span>
              <h1 className="mt-2 text-[clamp(2rem,4.5vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
                {t.h1}
              </h1>
              {/* TODO(nicolas): confirmar ciudad pública */}
              <p className="mt-2 inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>{PUBLIC_LOCATION}</span>
              </p>
            </div>
          </header>

          <p className="mt-8 max-w-[58ch] text-lg leading-[1.6] text-[var(--ink-secondary)]">
            {es ? <IntroEs /> : <IntroEn />}
          </p>

          <section aria-labelledby="about-how">
            <h2 id="about-how" className={H2}>
              {t.how}
            </h2>
            {es ? <HowEs /> : <HowEn />}
          </section>

          <section aria-labelledby="about-products">
            <h2 id="about-products" className={H2}>
              {t.products}
            </h2>
            {es ? <ProductsEs locale={locale} /> : <ProductsEn locale={locale} />}

            <ul className="grouped-list mt-6">
              {projects.map((project) => (
                <li key={project.id} className="grouped-row">
                  <Link
                    href={localizePath(`/proyectos/${project.id}`, locale)}
                    className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-micro)] hover:bg-[var(--surface-subtle)]"
                  >
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="flex flex-wrap items-baseline gap-2">
                        <span className="font-[family-name:var(--font-display)] text-sm font-bold text-[var(--ink-primary)]">
                          {project.name}
                        </span>
                        <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                          {project.highlight}
                        </span>
                      </span>
                      <span className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {project.description}
                      </span>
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

          <section aria-labelledby="about-background">
            <h2 id="about-background" className={H2}>
              {t.background}
            </h2>
            {es ? <BackgroundEs /> : <BackgroundEn />}
          </section>

          <section aria-labelledby="about-nap">
            <h2 id="about-nap" className={H2}>
              {t.nap}
            </h2>
            <dl className="grouped-list mt-3">
              <div className={ROW}>
                <dt className={DT}>{t.name}</dt>
                <dd className="text-sm font-medium text-[var(--ink-primary)]">Nicolás Jiménez (dotfn)</dd>
              </div>
              <div className={ROW}>
                <dt className={DT}>{t.location}</dt>
                {/* TODO(nicolas): confirmar ciudad pública */}
                <dd className="text-sm font-medium text-[var(--ink-primary)]">{PUBLIC_LOCATION}</dd>
              </div>
              <div className={ROW}>
                <dt className={DT}>LinkedIn</dt>
                <dd className="text-sm font-medium">
                  <Button
                    href="https://www.linkedin.com/in/dotfn"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="link"
                    size="sm"
                  >
                    linkedin.com/in/dotfn
                  </Button>
                </dd>
              </div>
              <div className={ROW}>
                <dt className={DT}>Email</dt>
                <dd className="text-sm font-medium">
                  <Button href="mailto:dotfn.contact@gmail.com" variant="link" size="sm">
                    dotfn.contact@gmail.com
                  </Button>
                </dd>
              </div>
              <div className={ROW}>
                <dt className={DT}>{t.website}</dt>
                <dd className="text-sm font-medium">
                  <Button href={canonical('/', locale)} variant="link" size="sm">
                    {canonical('/', locale).replace(/\/$/, '')}
                  </Button>
                </dd>
              </div>
            </dl>
          </section>

          <div className="mt-10 flex flex-wrap items-center gap-3">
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
            <Button href={localizePath('/cv', locale)} variant="secondary" size="md">
              {t.cv}
            </Button>
            <Button href={localizePath('/proyectos', locale)} variant="secondary" size="md">
              {t.projects}
            </Button>
            <Button href={localizePath('/contact', locale)} variant="ghost" size="md">
              {t.contact}
            </Button>
          </div>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
