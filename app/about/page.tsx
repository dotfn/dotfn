import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { aboutSchema } from '@/lib/schemas';
import { Button } from '@/components/button';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = pageMetadata({
  title: 'Sobre Nicolás Jiménez (dotfn) · About',
  description:
    'Quién es Nicolás Jiménez (dotfn): Full Stack Engineer con mentalidad Forward Deployed en Grupo Becon y co-creador de BondiMDP, usada por más de 21.000 personas.',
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

        <p className="mt-6 max-w-[62ch] text-lg leading-[1.6] text-[var(--ink-secondary)]">
          Soy Nico, Full Stack Engineer con mentalidad Forward Deployed: me acerco al problema real,
          construyo la solución de punta a punta con IA en el proceso y la llevo a producción. Hoy
          soy Full Stack Engineer en Grupo Becon. Vengo del diseño multimedial, así que la misma
          persona piensa la experiencia, la diseña y la construye, sin handoff.
        </p>

        <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
          En qué te puedo ayudar
        </h2>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
          Tomo un problema de punta a punta: hablo con quien lo sufre antes de escribir código,
          diseño la experiencia en Figma y la construyo con React, Next.js o Astro hasta el deploy.
          Uso agentes de IA (Claude, Cursor) para prototipar, programar y automatizar más rápido,
          pero cada línea que sale a producción la reviso y la decido yo. En la primera Cursor
          Hackathon de Mar del Plata, con un equipo de 4, convertimos un problema real de la
          agroindustria en una solución funcional en menos de 6 horas.
        </p>

        <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
          Un caso real: BondiMDP
        </h2>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
          Co-creé{' '}
          <a
            href="https://bondimdp.com.ar"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
          >
            BondiMDP
          </a>
          , una PWA de transporte público en tiempo real para Mar del Plata. La app de colectivos
          que había fallaba donde más importa: pasos de más, una interfaz confusa y colectivos
          &ldquo;llegando&rdquo; que ya habían pasado. Rediseñamos la experiencia desde ese
          problema, con feedback mientras cargan los datos y aviso cuando la información puede estar
          desactualizada. Sin gastar en marketing, hoy la usan más de 21.000 personas y tuvo
          cobertura en diarios, radio y TV.
        </p>

        <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
          Por qué pienso distinto
        </h2>
        <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
          Antes de dedicarme de lleno a programar pasé por la Facultad de Informática, por Artes
          Audiovisuales y por Diseño Multimedial, todas en la UNLP, y hoy estoy terminando la
          Tecnicatura en Programación en la UTN. No fue un plan prolijo, fue ir probando cosas
          distintas, pero terminó siendo mi ventaja: entiendo tanto el negocio y la experiencia de
          usuario como la línea de código que los sostiene.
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
          <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-2 sm:flex-row sm:items-center">
            <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              Email
            </dt>
            <dd className="text-sm font-medium">
              <a
                href="mailto:dotfn.contact@gmail.com"
                className="inline-flex min-h-11 items-center text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)] lg:min-h-8"
              >
                dotfn.contact@gmail.com
              </a>
            </dd>
          </div>
          <div className="grouped-row flex flex-col justify-between gap-1 px-4 py-2 sm:flex-row sm:items-center">
            <dt className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              Sitio web
            </dt>
            <dd className="text-sm font-medium">
              <a
                href="https://dotfn.dev"
                className="inline-flex min-h-11 items-center text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)] lg:min-h-8"
              >
                https://dotfn.dev
              </a>
            </dd>
          </div>
        </dl>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/contact" variant="primary" magnetic>
            Ir a Contact
          </Button>
          <Button href="/cv" variant="secondary">
            Ver CV completo
          </Button>
        </div>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
