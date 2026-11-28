import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/button';
import { GithubIcon, LinkedInIcon } from '@/components/icons';

export function Hero() {
  return (
    <section className="hero-section">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-bg-base" />
        <div className="hero-bg-blur" />
        <div className="hero-bg-glow" />
        <div className="hero-bg-vignette" />
        <div className="hero-bg-fade" />
        <div className="hero-bg-noise" />
      </div>

      <div className="hero-inner">
        <span className="hero-tagline">Nicolás Jiménez (dotfn)</span>
        <h1 className="hero-title">
          Full Stack Engineer con mentalidad Forward Deployed. Entiendo el problema real, construyo la solución con IA y la llevo a producción.
        </h1>
        <p className="hero-desc">
          Hoy soy Full Stack Engineer en Grupo Becon. Co-creé BondiMDP, usada por más de 21.000 personas en Mar del Plata. Diseño, código e IA, de punta a punta.
        </p>

        <div className="hero-actions">
          <Button href="#contacto" variant="primary">
            Agendar llamada estratégica
            <ArrowRight size={16} className="btn-icon" />
          </Button>
          <Button href="#proyectos" variant="tertiary">
            Ver casos de impacto
          </Button>
          <div className="hero-socials">
            <Link href="https://www.linkedin.com/in/dotfn" target="_blank" rel="noopener noreferrer">
              <LinkedInIcon size={14} className="social-icon" /> LinkedIn
            </Link>
            <Link href="https://github.com/dotfn" target="_blank" rel="noopener noreferrer">
              <GithubIcon size={14} className="social-icon" /> GitHub
            </Link>
          </div>
        </div>

        <span className="hero-microcopy">Respuesta en menos de 24hs · Disponible para nuevos proyectos</span>

        <div className="hero-stats">
          <div className="hero-stat">
            <span className="hero-stat-value">21k+</span>
            <span className="hero-stat-label">Usuarios únicos en BondiMDP</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">100%</span>
            <span className="hero-stat-label">De la idea a producción, sin handoff</span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-value">&lt;24h</span>
            <span className="hero-stat-label">Tiempo de respuesta</span>
          </div>
        </div>
      </div>
    </section>
  );
}
