import { FileText, Mail } from 'lucide-react';
import { Button } from '@/components/button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';

export function ContactSection() {
  return (
    <section className="contact-section" id="contacto">
      <div className="contact-inner">
        <span className="contact-badge">
          <span className="contact-badge-dot" aria-hidden="true" />
          Disponible para nuevos proyectos
        </span>

        <h2 className="contact-title">
          ¿Tenés un problema real
          <br />
          que necesita llegar a producción?
          <br />
          <span className="contact-title-accent">Escribime.</span>
        </h2>

        <div className="contact-cta-row">
          <Button href="mailto:dotfn.contact@gmail.com" variant="primary" id="contactEmailLink">
            <Mail size={18} className="btn-icon" /> Hablemos de tu proyecto
          </Button>
          <span className="contact-response-time">Respuesta en menos de 24hs</span>
        </div>

        <div className="contact-social-row" id="contactFooter">
          <a href="https://www.linkedin.com/in/dotfn" target="_blank" rel="noopener noreferrer" className="social-pill" aria-label="LinkedIn">
            <LinkedInIcon size={18} />
          </a>
          <a href="https://github.com/dotfn" target="_blank" rel="noopener noreferrer" className="social-pill" aria-label="GitHub">
            <GithubIcon size={18} />
          </a>
          <a href="https://x.com/dotfn_" target="_blank" rel="noopener noreferrer" className="social-pill" aria-label="X (Twitter)">
            <XIcon size={18} />
          </a>
          <a href="/cv" className="social-pill" aria-label="Curriculum">
            <FileText size={18} />
          </a>
          <span className="contact-location-chip">
            Escribiendo código desde <strong>Argentina</strong>
          </span>
        </div>
      </div>

      <div className="contact-illustration" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/Growth.svg" alt="" />
      </div>
    </section>
  );
}
