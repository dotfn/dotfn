import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { aboutSchema } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = pageMetadata({
  title: 'Sobre Nicolás Jiménez (dotfn) · About',
  description:
    'Quién es Nicolás Jiménez (dotfn): Full Stack Engineer con mentalidad Forward Deployed y co-creador de BondiMDP (21k+ usuarios).',
  path: '/about',
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutSchema} />
      <SiteHeader />

      <PageViewTransition>
        <main className="mx-auto max-w-[680px] px-4 py-16 sm:px-6 sm:py-24">
          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
            About
          </span>
          <h1 className="mt-3 text-[clamp(2rem,4.5vw,2.75rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
            Nicolás Jiménez (dotfn)
          </h1>

          <p className="mt-6 max-w-[58ch] text-lg leading-[1.6] text-[var(--ink-secondary)]">
            Soy Nico, Full Stack Engineer con mentalidad Forward Deployed: diseño, programo y llevo
            a producción productos digitales con IA, sin handoff.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Cómo trabajo
          </h2>
          <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            Valido el problema real, prototipo en Figma y construyo en React, Next.js o Astro hasta
            el deploy. Uso agentes IA para ir rápido, con criterio humano en cada línea.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Un caso real: BondiMDP
          </h2>
          <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            Co-creé{' '}
            <a
              href="https://bondimdp.com.ar"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
            >
              BondiMDP
            </a>
            , una PWA de transporte en tiempo real para Mar del Plata que superó los 21.000 usuarios
            orgánicos sin marketing, enfocada en feedback claro y datos honestos.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Por qué pienso distinto
          </h2>
          <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            Pasé por Informática, Artes Audiovisuales y Diseño Multimedial (UNLP), y hoy curso
            Programación en la UTN. Esa mezcla une negocio, UX y código en una sola persona.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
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
              <dd className="text-sm font-medium text-[var(--ink-primary)]">
                Buenos Aires, Argentina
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

          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/contact" variant="primary" size="md" magnetic>
              Ir a Contact
            </Button>
            <Button href="/cv" variant="secondary" size="md">
              Ver CV completo
            </Button>
          </div>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
