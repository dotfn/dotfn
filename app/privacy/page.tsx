import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

const LAST_UPDATED = '2026-08-25';

export const metadata: Metadata = pageMetadata({
  title: 'Privacy Policy · dotfn',
  description:
    'Política de privacidad de dotfn.dev: qué datos se recolectan, qué servicios se usan (Vercel Analytics, Speed Insights, GitHub API) y qué no se hace con tus datos.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />

      <main className="page">
        <span className="eyebrow">Privacy</span>
        <h1>Política de privacidad</h1>
        <p className="updated">Última actualización: {LAST_UPDATED}</p>

        <p className="lead">
          dotfn.dev es el sitio personal de Nicolás Jiménez. Es un sitio simple, sin cuentas de
          usuario, sin formularios que guarden datos en un servidor propio y sin venta de datos a
          terceros. Esta página explica, en términos concretos, qué se recolecta y por qué.
        </p>

        <h2 className="section-title">Qué se recolecta</h2>
        <p>
          Este sitio usa <strong>Vercel Web Analytics</strong> y <strong>Vercel Speed Insights</strong>{' '}
          para entender visitas y rendimiento de forma agregada y anónima. Ambos servicios están
          diseñados para no usar cookies de seguimiento ni identificar visitantes individuales; no
          recolectan direcciones IP completas ni construyen perfiles personales. No se usa Google
          Analytics ni ningún otro rastreador publicitario de terceros.
        </p>

        <h2 className="section-title">Almacenamiento local (localStorage)</h2>
        <p>
          El sitio guarda una sola preferencia en el <code>localStorage</code> de tu navegador: el
          modo de tema (claro u oscuro) que elegiste. Ese valor nunca sale de tu dispositivo, no se
          envía a ningún servidor y podés borrarlo en cualquier momento desde la configuración de tu
          navegador.
        </p>

        <h2 className="section-title">API de GitHub</h2>
        <p>
          La sección de actividad de GitHub en la home consulta un endpoint propio (
          <code>/api/github</code>) que a su vez lee datos <strong>públicos</strong> de contribuciones
          de la cuenta <code>dotfn</code> en GitHub, para mostrar el calendario de commits. Esa
          consulta no depende de ni recolecta ningún dato tuyo como visitante: solo trae información
          pública sobre la actividad del autor del sitio.
        </p>

        <h2 className="section-title">Si me escribís</h2>
        <p>
          Los links de contacto de este sitio abren tu cliente de email (<code>mailto:</code>) hacia{' '}
          <a href="mailto:dotfn.contact@gmail.com">dotfn.contact@gmail.com</a>. El contenido de esos
          emails se maneja como cualquier correo electrónico normal, fuera de este sitio: no queda
          guardado en ninguna base de datos de dotfn.dev.
        </p>

        <h2 className="section-title">Hosting</h2>
        <p>
          El sitio está alojado en <strong>Vercel</strong>, que procesa las solicitudes HTTP
          necesarias para servir las páginas (incluyendo la dirección IP de la solicitud, como
          cualquier proveedor de hosting) según su propia política de privacidad. dotfn.dev no
          comparte esos datos con nadie más ni los usa para publicidad.
        </p>

        <h2 className="section-title">Cambios a esta política</h2>
        <p>
          Si esta política cambia de forma relevante, se actualizará la fecha de arriba. Para
          consultas sobre privacidad, escribí a{' '}
          <a href="mailto:dotfn.contact@gmail.com">dotfn.contact@gmail.com</a>.
        </p>
      </main>

      <SiteFooter />
    </>
  );
}
