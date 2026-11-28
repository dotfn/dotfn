import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { PUBLISHED_PROJECTS } from '@/lib/routes';
import { PUBLIC_LOCATION, pageMetadata } from '@/lib/site';
import { aboutSchema } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = pageMetadata({
  title: 'Sobre Nicolás Jiménez · Full Stack y diseño multimedial',
  description:
    'Nicolás Jiménez (dotfn), Full Stack Engineer en Mar del Plata. Cofundador de BondiMDP y autor de dotphin, macroblank, lumus-control y brewmenu.',
  path: '/about',
  ogType: 'profile',
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutSchema} />
      <SiteHeader />

      <PageViewTransition>
        <main id="main" className="mx-auto max-w-[680px] px-4 py-16 sm:px-6 sm:py-24">
          <nav aria-label="Ruta de navegación" className="mb-6">
            <ol className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <li>
                <Link
                  href="/"
                  className="-ml-2 inline-flex min-h-11 items-center rounded-[var(--radius-xs)] px-2 text-[var(--ink-muted)] no-underline transition-colors duration-[var(--dur-micro)] hover:text-[var(--ink-primary)] lg:min-h-8"
                >
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[var(--ink-primary)]">
                Sobre mí
              </li>
            </ol>
          </nav>

          <header className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)]">
              <Image
                src="/contact-profile.jpg"
                alt="Retrato de Nicolás Jiménez (dotfn)"
                width={96}
                height={96}
                priority
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0">
              <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                Sobre mí
              </span>
              <h1 className="mt-2 text-[clamp(2rem,4.5vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
                Sobre Nicolás Jiménez (dotfn)
              </h1>
              {/* TODO(nicolas): confirmar ciudad pública */}
              <p className="mt-2 inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>{PUBLIC_LOCATION}</span>
              </p>
            </div>
          </header>

          <p className="mt-8 max-w-[62ch] text-lg leading-[1.6] text-[var(--ink-secondary)]">
            Soy Nicolás Jiménez (dotfn), Full Stack Engineer con mentalidad Forward Deployed desde{' '}
            {PUBLIC_LOCATION}. Diseño, programo y llevo productos digitales a producción de punta a
            punta, combinando diseño multimedial, ingeniería de software e inteligencia artificial
            sin handoff entre equipos.
          </p>

          <section aria-labelledby="about-how">
            <h2
              id="about-how"
              className="mt-12 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]"
            >
              Quién soy y cómo trabajo
            </h2>
            <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Mi forma de trabajar arranca cerca del problema real. Antes de escribir código hablo
              con quien lo sufre, reviso dónde se rompe la experiencia actual y defino qué tiene
              sentido resolver primero. Prototipo en Figma, construyo el frontend y la integración
              técnica en React, Next.js, TypeScript, Astro, Tauri o SwiftUI, y acompaño el producto
              en producción midiendo cómo se usa de verdad.
            </p>
            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Trabajo con agentes de IA como Claude y Cursor todos los días para acortar la
              distancia entre una idea y algo usable, pero bajo una regla simple: la herramienta da
              velocidad y el criterio humano decide cada línea que sale a producción. Uso Linux hace
              más de diez años, automatizo tareas desde la terminal y prefiero herramientas rápidas,
              claras y honestas con quien está del otro lado de la pantalla.
            </p>
          </section>

          <section aria-labelledby="about-products">
            <h2
              id="about-products"
              className="mt-12 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]"
            >
              Productos publicados
            </h2>
            <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              En enero de 2026 cofundé{' '}
              <Link
                href="/proyectos/bondimdp"
                className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
              >
                BondiMDP
              </Link>{' '}
              (lanzada el 29 de abril de 2026), una Progressive Web App gratuita y sin registro
              (también en Google Play) de colectivos en tiempo real para Mar del Plata. Creció 100%
              de forma orgánica: 19.267 usuarios únicos en su primer mes y 22.893 usuarios activos en
              90 días (133.694 sesiones y 763k vistas en el primer trimestre), con cobertura en{' '}
              <a
                href="https://www.lacapitalmdp.com/lanzaron-bondi-mdp-la-alternativa-a-la-aplicacion-cuando-llega-para-usuarios-de-colectivos/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
              >
                Diario La Capital
              </a>
              , Mi8 y Noticias de Bariloche, y fue ganadora en los ATiCMA Awards 2026 (categoría
              Proyecto Destacado Mar del Dev).
            </p>
            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Además diseño, programo y mantengo productos propios en web, escritorio y macOS:
              archivo editorial interactivo 3D en{' '}
              <Link
                href="/proyectos/dotfn-macroblank"
                className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
              >
                dotfn-macroblank
              </Link>
              , gestor de archivos nativo con SwiftUI en{' '}
              <Link
                href="/proyectos/dotphin"
                className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
              >
                dotphin
              </Link>
              , control local de lámparas WiZ sin nube en{' '}
              <Link
                href="/proyectos/lumus-control"
                className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
              >
                lumus-control
              </Link>
              , gestor de Homebrew para la barra de menú en{' '}
              <Link
                href="/proyectos/brewmenu"
                className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
              >
                brewmenu
              </Link>
              , y una solución funcional para agroindustria armada en menos de 6 horas junto a un
              equipo de cuatro personas en la{' '}
              <Link
                href="/proyectos/hackathon-cursor-mdp"
                className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
              >
                Hackathon Cursor MdP
              </Link>
              .
            </p>

            <ul className="grouped-list mt-6">
              {PUBLISHED_PROJECTS.map((project) => (
                <li key={project.id} className="grouped-row">
                  <Link
                    href={`/proyectos/${project.id}`}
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
            <h2
              id="about-background"
              className="mt-12 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]"
            >
              Trayectoria y formación
            </h2>
            <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Hoy me desempeño full-time como Full Stack Engineer en Grupo Becon desde Mar del
              Plata, en paralelo a la evolución de BondiMDP y mis herramientas personales.
            </p>
            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Entre 2023 y 2024 trabajé en gastronomía (camarero, caja y cocina), trato directo con
              clientes y ritmo bajo presión. Desde 2023 también desarrollo sitios web freelance para
              pequeños comercios locales, como{' '}
              <a
                href="https://gracielasoria.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
              >
                Graciela Soria
              </a>{' '}
              (Joyería y Orfebrería en Mar del Plata) y otros sitios de comercios de la ciudad. Todo
              ese recorrido se apoya en autoformación continua desde 2018 (Frontend Mentor, Astro,
              sistemas de diseño, IA y agentes). En diciembre de 2024 armé el prototipo menu-r (en
              repo privado): una idea nacida en la cocina para pedir desde una carta digital en la
              mesa con envío automático a caja y control del restaurante. Además participo en la
              comunidad{' '}
              <a
                href="https://mardelplata.dev.ar"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
              >
                Mardelplata.dev
              </a>
              , donde fui parte de la primera Cursor Hackathon de Mar del Plata y BondiMDP ganó en
              los ATiCMA Awards 2026 como Proyecto Destacado Mar del Dev.
            </p>
            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Antes de esa etapa también fui el único programador en un equipo universitario
              interdisciplinario de seis personas, donde desarrollamos un videojuego interactivo
              controlado con una alfombra sensorizada física que probaron más de 100 personas en
              muestra pública.
            </p>
            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              En lo académico, mi recorrido cruza ingeniería y arte visual desde el inicio: cursé
              Licenciatura en Informática en la Facultad de Informática de la UNLP (2018),
              Licenciatura en Artes Audiovisuales (2018) y tres años de la Licenciatura en Diseño
              Multimedial en la Facultad de Artes de la UNLP (2019 a 2022). Desde 2025 curso la
              Tecnicatura Universitaria en Programación en la Universidad Tecnológica Nacional (UTN)
              de Mar del Plata. Ese cruce es el que me permite unir negocio, experiencia de usuario y
              código en un mismo proceso.
            </p>
          </section>

          <section aria-labelledby="about-nap">
            <h2
              id="about-nap"
              className="mt-12 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]"
            >
              Datos de contacto
            </h2>
            <dl className="grouped-list mt-3">
              <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
                <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  Nombre
                </dt>
                <dd className="text-sm font-medium text-[var(--ink-primary)]">
                  Nicolás Jiménez (dotfn)
                </dd>
              </div>
              <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
                <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  Ubicación
                </dt>
                {/* TODO(nicolas): confirmar ciudad pública */}
                <dd className="text-sm font-medium text-[var(--ink-primary)]">{PUBLIC_LOCATION}</dd>
              </div>
              <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
                <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  LinkedIn
                </dt>
                <dd className="text-sm font-medium">
                  <Button
                    href="https://www.linkedin.com/in/dotfn"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="link"
                    size="sm"
                    className="font-[family-name:var(--font-sans)] text-sm font-medium underline decoration-[var(--accent-border)] hover:decoration-[var(--accent-ink)]"
                  >
                    linkedin.com/in/dotfn
                  </Button>
                </dd>
              </div>
              <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
                <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  Email
                </dt>
                <dd className="text-sm font-medium">
                  <Button
                    href="mailto:dotfn.contact@gmail.com"
                    variant="link"
                    size="sm"
                    className="font-[family-name:var(--font-sans)] text-sm font-medium underline decoration-[var(--accent-border)] hover:decoration-[var(--accent-ink)]"
                  >
                    dotfn.contact@gmail.com
                  </Button>
                </dd>
              </div>
              <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center">
                <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                  Sitio web
                </dt>
                <dd className="text-sm font-medium">
                  <Button
                    href="https://dotfn.dev"
                    variant="link"
                    size="sm"
                    className="font-[family-name:var(--font-sans)] text-sm font-medium underline decoration-[var(--accent-border)] hover:decoration-[var(--accent-ink)]"
                  >
                    https://dotfn.dev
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
              <span>Hablemos por LinkedIn</span>
              <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Button>
            <Button href="/cv" variant="secondary" size="md">
              Ver CV completo
            </Button>
            <Button href="/proyectos" variant="secondary" size="md">
              Ver proyectos
            </Button>
            <Button href="/contact" variant="ghost" size="md">
              Ir a Contacto
            </Button>
          </div>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
