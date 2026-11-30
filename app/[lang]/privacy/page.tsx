import type { Metadata } from 'next';
import Link from 'next/link';
import { pageMetadata } from '@/lib/site';
import { localizePath } from '@/lib/i18n/config';
import { getLocale } from '@/lib/i18n/server';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

const LAST_UPDATED = '2026-11-29';

const META = {
  es: {
    title: 'Privacidad · dotfn',
    description:
      'Política de privacidad de dotfn.dev: qué datos se recolectan, qué servicios se usan (Vercel Analytics, Speed Insights y GitHub API) y tus preferencias.',
  },
  en: {
    title: 'Privacy · dotfn',
    description:
      'dotfn.dev privacy policy: what data is collected, which services are used (Vercel Analytics, Speed Insights and the GitHub API) and your preferences.',
  },
};

const COPY = {
  es: { breadcrumb: 'Ruta de navegación', home: 'Inicio', here: 'Privacidad', h1: 'Política de privacidad', updated: 'Última actualización' },
  en: { breadcrumb: 'Breadcrumb', home: 'Home', here: 'Privacy', h1: 'Privacy policy', updated: 'Last updated' },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({ locale, ...META[locale], path: '/privacy' });
}

export default async function PrivacyPage() {
  const locale = await getLocale();
  const t = COPY[locale];
  const codeClass =
    'rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-primary)]';

  return (
    <>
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

          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            {t.here}
          </span>
          <h1 className="mt-3 text-[clamp(2rem,4.5vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
            {t.h1}
          </h1>
          <p className="mt-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
            {t.updated}: {LAST_UPDATED}
          </p>

{locale === 'es' ? (
  <>
              <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                dotfn.dev es el sitio personal de Nicolás Jiménez. Es un sitio simple, sin cuentas de
                usuario, sin formularios que guarden datos en un servidor propio y sin venta de datos a
                terceros. Esta página explica, en términos concretos, qué se recolecta y por qué.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                Qué se recolecta
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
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
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                El sitio guarda únicamente preferencias locales en el{' '}
                <code className={codeClass}>localStorage</code> de tu navegador: el modo de tema (claro u
                oscuro) y si activaste el sonido opcional de interfaz (apagado por defecto). Esos valores
                nunca salen de tu dispositivo, no se envían a ningún servidor y podés borrarlos en
                cualquier momento desde la configuración de tu navegador.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                Idioma
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                Una cookie propia, <code className={codeClass}>dotfn-lang</code>, guarda si leés el sitio
                en español o en inglés durante un año. Se crea en tu primera visita a partir del idioma de
                tu navegador o cuando elegís un idioma en el selector. No identifica a nadie y no se
                comparte con terceros.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                Preguntale a Nico
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                Los saludos y las preguntas sugeridas se responden en tu navegador. El resto de las
                preguntas se envía al servidor de este sitio y de ahí a{' '}
                <strong className="font-semibold text-[var(--ink-primary)]">Google Gemini</strong>, junto con las
                últimas preguntas y respuestas de la conversación, para que la IA pueda responder. El sitio no
                guarda tus preguntas: solo cuenta en memoria cuántas llegan por dirección IP durante una hora,
                para limitar el uso. La conversación queda en la pestaña (<code className={codeClass}>sessionStorage</code>)
                hasta que la cerrás o tocás «Nueva conversación». Google procesa lo que se envía según los{' '}
                <a href="https://ai.google.dev/gemini-api/terms" className="link-underline text-[var(--accent-ink)]" target="_blank" rel="noopener noreferrer">
                  términos de la API de Gemini
                </a>
                ; en el plan gratuito puede usarlo para mejorar sus productos, así que no escribas datos personales.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                API de GitHub
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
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
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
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
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                El sitio está alojado en{' '}
                <strong className="font-semibold text-[var(--ink-primary)]">Vercel</strong>, que procesa
                las solicitudes HTTP necesarias para servir las páginas (incluyendo la dirección IP de la
                solicitud, como cualquier proveedor de hosting) según su propia política de privacidad.
                dotfn.dev no comparte esos datos con nadie más ni los usa para publicidad.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                Cambios a esta política
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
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
  </>
) : (
  <>
              <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                dotfn.dev is Nicolás Jiménez&apos;s personal site. It is a simple site: no user
                accounts, no forms that store data on a server of its own, and no selling data to
                anyone. This page explains, in concrete terms, what gets collected and why.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                What gets collected
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                This site uses{' '}
                <strong className="font-semibold text-[var(--ink-primary)]">
                  Vercel Web Analytics
                </strong>{' '}
                and{' '}
                <strong className="font-semibold text-[var(--ink-primary)]">
                  Vercel Speed Insights
                </strong>{' '}
                to understand visits and performance, aggregated and anonymous. Both services are
                designed not to use tracking cookies or identify individual visitors; they do not
                collect full IP addresses or build personal profiles. No Google Analytics and no other
                third-party ad tracker is used.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                Local storage (localStorage)
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                The site only keeps local preferences in your browser&apos;s{' '}
                <code className={codeClass}>localStorage</code>: the theme (light or dark) and whether
                you turned on the optional interface sound (off by default). Those values never leave
                your device, are never sent to a server, and you can delete them at any time from your
                browser settings.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                Language
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                A first-party cookie, <code className={codeClass}>dotfn-lang</code>, remembers whether
                you read the site in Spanish or English for one year. It is set on your first visit from
                your browser&apos;s language, or when you pick a language in the switcher. It identifies
                no one and is not shared with anyone.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                Ask Nico
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                Greetings and the suggested questions are answered in your browser. Every other question
                is sent to this site&apos;s server and from there to{' '}
                <strong className="font-semibold text-[var(--ink-primary)]">Google Gemini</strong>, together with the
                latest questions and answers of the conversation, so the AI can answer. The site does not store
                your questions: it only counts in memory how many arrive per IP address in an hour, to limit
                use. The conversation stays in the tab (<code className={codeClass}>sessionStorage</code>) until
                you close it or press &ldquo;New conversation&rdquo;. Google processes what is sent under the{' '}
                <a href="https://ai.google.dev/gemini-api/terms" className="link-underline text-[var(--accent-ink)]" target="_blank" rel="noopener noreferrer">
                  Gemini API terms
                </a>
                ; on the free tier it may use it to improve its products, so do not write personal data.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                GitHub API
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                The GitHub activity section on the home page calls the site&apos;s own endpoint (
                <code className={codeClass}>/api/github</code>), which in turn reads{' '}
                <strong className="font-semibold text-[var(--ink-primary)]">public</strong>{' '}
                contribution data for the <code className={codeClass}>dotfn</code> GitHub account to show
                the commit calendar. That request neither depends on nor collects any data about you as
                a visitor: it only fetches public information about the site author&apos;s activity.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                If you write to me
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                The contact links on this site take you to{' '}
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
                or open your email client (<code className={codeClass}>mailto:</code>) addressed to{' '}
                <a
                  href="mailto:dotfn.contact@gmail.com"
                  className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                >
                  dotfn.contact@gmail.com
                </a>
                . Those messages are handled outside this site under each platform&apos;s or email
                provider&apos;s policy: none of them end up in a dotfn.dev database.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                Hosting
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                The site is hosted on{' '}
                <strong className="font-semibold text-[var(--ink-primary)]">Vercel</strong>, which
                processes the HTTP requests needed to serve the pages (including the request IP address,
                like any hosting provider) under its own privacy policy. dotfn.dev does not share that
                data with anyone else or use it for advertising.
              </p>

              <h2 className="mt-10 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--ink-primary)]">
                Changes to this policy
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[var(--ink-secondary)]">
                If this policy changes in a meaningful way, the date above will be updated. For privacy
                questions, write to{' '}
                <a
                  href="mailto:dotfn.contact@gmail.com"
                  className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                >
                  dotfn.contact@gmail.com
                </a>
                .
              </p>
  </>
)}
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
