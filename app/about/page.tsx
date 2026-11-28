import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { aboutSchema } from '@/lib/schemas';
import { Button } from '@/components/button';
import { JsonLd } from '@/components/json-ld';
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

      <main className="page">
        <span className="eyebrow">About</span>
        <h1>Nicolás Jiménez (dotfn)</h1>

        <p className="lead">
          Soy Nico, Full Stack Engineer con mentalidad Forward Deployed: me acerco al problema real,
          construyo la solución de punta a punta con IA en el proceso y la llevo a producción. Hoy soy
          Full Stack Engineer en Grupo Becon. Vengo del diseño multimedial, así que la misma persona
          piensa la experiencia, la diseña y la construye, sin handoff.
        </p>

        <h2 className="section-title">En qué te puedo ayudar</h2>
        <p>
          Tomo un problema de punta a punta: hablo con quien lo sufre antes de escribir código, diseño
          la experiencia en Figma y la construyo con React, Next.js o Astro hasta el deploy. Uso agentes
          de IA (Claude, Cursor) para prototipar, programar y automatizar más rápido, pero cada línea
          que sale a producción la reviso y la decido yo. En la primera Cursor Hackathon de Mar del
          Plata, con un equipo de 4, convertimos un problema real de la agroindustria en una solución
          funcional en menos de 6 horas.
        </p>

        <h2 className="section-title">Un caso real: BondiMDP</h2>
        <p>
          Co-creé{' '}
          <a href="https://bondimdp.com.ar" target="_blank" rel="noopener noreferrer">
            BondiMDP
          </a>
          , una PWA de transporte público en tiempo real para Mar del Plata. La app de colectivos que
          había fallaba donde más importa: pasos de más, una interfaz confusa y colectivos &ldquo;llegando&rdquo;
          que ya habían pasado. Rediseñamos la experiencia desde ese problema, con feedback mientras
          cargan los datos y aviso cuando la información puede estar desactualizada. Sin gastar en
          marketing, hoy la usan más de 21.000 personas y tuvo cobertura en diarios, radio y TV.
        </p>

        <h2 className="section-title">Por qué pienso distinto</h2>
        <p>
          Antes de dedicarme de lleno a programar pasé por la Facultad de Informática, por Artes
          Audiovisuales y por Diseño Multimedial, todas en la UNLP, y hoy estoy terminando la
          Tecnicatura en Programación en la UTN. No fue un plan prolijo, fue ir probando cosas
          distintas, pero terminó siendo mi ventaja: entiendo tanto el negocio y la experiencia de
          usuario como la línea de código que los sostiene.
        </p>

        <h2 className="section-title">Datos de contacto</h2>
        <ul className="nap-list">
          <li>
            <strong>Nombre:</strong> Nicolás Jiménez (dotfn)
          </li>
          <li>
            <strong>Ubicación:</strong> Buenos Aires, Argentina
          </li>
          <li>
            <strong>Email:</strong>{' '}
            <a href="mailto:dotfn.contact@gmail.com">dotfn.contact@gmail.com</a>
          </li>
          <li>
            <strong>Sitio web:</strong> <a href="https://dotfn.dev">https://dotfn.dev</a>
          </li>
        </ul>

        <div className="about-actions">
          <Button href="/contact" variant="primary">
            Ir a Contact
          </Button>
          <Button href="/cv" variant="secondary">
            Ver CV completo
          </Button>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
