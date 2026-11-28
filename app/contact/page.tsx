import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { pageMetadata } from '@/lib/site';
import { contactSchema } from '@/lib/schemas';
import { Button } from '@/components/button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { JsonLd } from '@/components/json-ld';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = pageMetadata({
  title: 'Contact · dotfn',
  description:
    'Cómo contactar a Nicolás Jiménez (dotfn): email, LinkedIn, GitHub y X. Respuesta en menos de 24hs.',
  path: '/contact',
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={contactSchema} />
      <SiteHeader />

      <main className="page">
        <span className="eyebrow">Contact</span>
        <h1>Hablemos de tu proyecto</h1>

        <p className="lead">
          Estoy disponible para nuevos proyectos como Forward Deployed Engineer &amp; AI Developer:
          desarrollo de producto full stack, UX/UI y automatización con IA. Escribime directo y te
          respondo en menos de 24hs.
        </p>

        <h2 className="section-title">Contacto directo</h2>
        <ul className="contact-list">
          <li>
            <Mail size={16} className="contact-icon" aria-hidden="true" />
            <a href="mailto:dotfn.contact@gmail.com">dotfn.contact@gmail.com</a>
          </li>
          <li>
            <LinkedInIcon size={16} className="contact-icon" aria-hidden="true" />
            <a href="https://www.linkedin.com/in/dotfn" target="_blank" rel="noopener noreferrer">
              linkedin.com/in/dotfn
            </a>
          </li>
          <li>
            <GithubIcon size={16} className="contact-icon" aria-hidden="true" />
            <a href="https://github.com/dotfn" target="_blank" rel="noopener noreferrer">
              github.com/dotfn
            </a>
          </li>
          <li>
            <XIcon size={16} className="contact-icon" aria-hidden="true" />
            <a href="https://x.com/dotfn_" target="_blank" rel="noopener noreferrer">
              x.com/dotfn_
            </a>
          </li>
        </ul>

        <h2 className="section-title">Datos de contacto (NAP)</h2>
        <ul className="nap-list">
          <li>
            <strong>Nombre:</strong> Nicolás Jiménez (dotfn)
          </li>
          <li>
            <strong>Ubicación:</strong> Buenos Aires, Argentina
          </li>
          <li>
            <strong>Email:</strong> dotfn.contact@gmail.com
          </li>
          <li>
            <strong>Tiempo de respuesta:</strong> menos de 24hs
          </li>
        </ul>

        <p className="footnote">
          También podés ver la sección de contacto completa en la{' '}
          <Link href="/#contacto">página de inicio</Link>, o revisar{' '}
          <Link href="/about">quién soy</Link> y mi <Link href="/cv">CV</Link> antes de escribirme.
        </p>

        <div className="contact-actions">
          <Button href="mailto:dotfn.contact@gmail.com" variant="primary">
            <Mail size={18} className="btn-icon" aria-hidden="true" /> Escribime un email
          </Button>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
