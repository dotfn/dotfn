import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMetadata } from '@/lib/site';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

const LAST_UPDATED = '2026-11-28';

export const metadata: Metadata = pageMetadata({
  title: 'Privacidad · dotfn',
  description:
    'Política de privacidad de dotfn.dev: qué datos se recolectan, qué servicios se usan (Vercel Analytics, Speed Insights y GitHub API) y tus preferencias.',
  path: '/privacy',
});

export default function PrivacyPage() {
  const codeClass =
    'rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-primary)]';

  return (
    <>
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
                Privacidad
              </li>
            </ol>
          </nav>

          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Privacidad
          </span>
          <h1 className="mt-3 text-[clamp(2rem,4.5vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
            Política de privacidad
          </h1>
          <p className="mt-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
            Última actualización: {LAST_UPDATED}
          </p>

          <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            dotfn.dev es el sitio personal de Nicolás Jiménez. Es un sitio simple, sin cuentas de
            usuario, sin formularios que guarden datos en un servidor propio y sin venta de datos a
            terceros. Esta página explica, en términos concretos, qué se recolecta y por qué.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Qué se recolecta
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            Este sitio usa{' '}
            <strong className="font-semibold text-[var(--ink-primary)]">
              Vercel Web Analytics
            </strong>{' '}
            y{' '}
            <strong className="font-semibold text-[var(--ink-primary)]">
              Vercel Speed Insights
            </strong>{' '}
            para entender visitas y rendimiento de forma agregada y anónima. Ambos servicios están
            diseñados para no usar cookies de seguimiento ni identificar visitantes individuales; no
            recolectan direcciones IP completas ni construyen perfiles personales. No se usa Google
            Analytics ni ningún otro rastreador publicitario de terceros.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Almacenamiento local (localStorage)
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            El sitio guarda únicamente preferencias locales en el{' '}
            <code className={codeClass}>localStorage</code> de tu navegador: el modo de tema (claro u
            oscuro) y si activaste el sonido opcional de interfaz (apagado por defecto). Esos valores
            nunca salen de tu dispositivo, no se envían a ningún servidor y podés borrarlos en
            cualquier momento desde la configuración de tu navegador.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Preguntale a Nico
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            El asistente corre{' '}
            <strong className="font-semibold text-[var(--ink-primary)]">100% en tu navegador</strong>: tus
            preguntas no se envían a ningún servidor ni se guardan. En computadoras con WebGPU, cuando llegás a
            la sección «Quién hace el trabajo» o abrís el asistente, tu navegador descarga los modelos desde Hugging Face (<code className={codeClass}>huggingface.co</code>),
            que recibe esa solicitud como cualquier descarga, y los guarda en la caché local para la próxima
            visita. Podés borrarlos desde la configuración de tu navegador.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            API de GitHub
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            La sección de actividad de GitHub en la home consulta un endpoint propio (
            <code className={codeClass}>/api/github</code>) que a su vez lee datos{' '}
            <strong className="font-semibold text-[var(--ink-primary)]">públicos</strong> de
            contribuciones de la cuenta <code className={codeClass}>dotfn</code> en GitHub, para
            mostrar el calendario de commits. Esa consulta no depende de ni recolecta ningún dato
            tuyo como visitante: solo trae información pública sobre la actividad del autor del
            sitio.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Si me escribís
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            Los enlaces de contacto de este sitio te llevan a{' '}
            <a
              href="https://www.linkedin.com/in/dotfn"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
            >
              LinkedIn
            </a>
            ,{' '}
            <a
              href="https://x.com/dotfn_"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
            >
              X (@dotfn_)
            </a>{' '}
            o abren tu cliente de email (<code className={codeClass}>mailto:</code>) hacia{' '}
            <a
              href="mailto:dotfn.contact@gmail.com"
              className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
            >
              dotfn.contact@gmail.com
            </a>
            . Esos mensajes se manejan fuera de este sitio según la política de cada plataforma o de
            tu proveedor de correo: no quedan guardados en ninguna base de datos de dotfn.dev.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Hosting
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            El sitio está alojado en{' '}
            <strong className="font-semibold text-[var(--ink-primary)]">Vercel</strong>, que procesa
            las solicitudes HTTP necesarias para servir las páginas (incluyendo la dirección IP de la
            solicitud, como cualquier proveedor de hosting) según su propia política de privacidad.
            dotfn.dev no comparte esos datos con nadie más ni los usa para publicidad.
          </p>

          <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
            Cambios a esta política
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            Si esta política cambia de forma relevante, se actualizará la fecha de arriba. Para
            consultas sobre privacidad, escribí a{' '}
            <a
              href="mailto:dotfn.contact@gmail.com"
              className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
            >
              dotfn.contact@gmail.com
            </a>
            .
          </p>
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
