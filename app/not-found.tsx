import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/button';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = {
  title: { absolute: '404 · Página no encontrada · dotfn' },
  description:
    'La página que buscás no existe. Encontrá el sitemap, el CV y los links de Nicolás Jiménez (dotfn) desde acá.',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />

      <main className="page">
        <span className="not-found-code">404</span>
        <h1>Página no encontrada</h1>
        <p className="lead">
          La URL a la que intentaste acceder no existe en dotfn.dev. Puede que se haya movido, que el
          link tenga un error de tipeo, o que nunca haya existido. Esto es lo que sí existe:
        </p>

        <h2 className="section-title">Dónde mirar</h2>
        <ul className="not-found-links">
          <li>
            <Link href="/">Inicio</Link>: perfil, proyectos y cómo trabajo
          </li>
          <li>
            <Link href="/cv">CV</Link>: experiencia, educación y stack técnico
          </li>
          <li>
            <Link href="/links">Links</Link>: tarjeta digital con todos los enlaces
          </li>
          <li>
            <Link href="/about">About</Link>: quién es Nicolás Jiménez (dotfn)
          </li>
          <li>
            <Link href="/contact">Contact</Link>: cómo escribirme
          </li>
          <li>
            <Link href="/privacy">Privacy</Link>: qué datos se recolectan en este sitio
          </li>
        </ul>

        <h2 className="section-title">Para agentes y crawlers</h2>
        <ul className="not-found-links">
          <li>
            <a href="/sitemap-index.xml">/sitemap-index.xml</a>: mapa completo del sitio
          </li>
          <li>
            <a href="/llms.txt">/llms.txt</a>: resumen estructurado para modelos de IA
          </li>
          <li>
            <a href="/robots.txt">/robots.txt</a>: reglas de acceso para crawlers
          </li>
        </ul>

        <div className="not-found-cta">
          <Button href="/" variant="primary">
            Volver al inicio
          </Button>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
