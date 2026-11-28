'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight, FileText } from 'lucide-react';
import { Button } from '@/components/button';
import { GithubIcon, LinkedInIcon } from '@/components/icons';
import { HeroWorkshopStage } from '@/components/three/hero-workshop-stage';

gsap.registerPlugin(useGSAP);

const PROOF_ITEMS = [
  { value: '21k+', label: 'Usuarios únicos en BondiMDP' },
  { value: '100%', label: 'De la idea a producción, sin handoff' },
  { value: '<24h', label: 'Tiempo de respuesta' },
];

export function Hero() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Keep H1 visible at opacity: 1 from first paint so LCP is never delayed;
        // animate crisp upward settle on secondary elements only.
        gsap.from('[data-hero-stagger]', {
          y: 16,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      className="mx-auto max-w-[1160px] px-4 pt-12 pb-16 sm:px-6 sm:pt-16 sm:pb-24 lg:px-12 lg:pt-16"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:items-center lg:gap-12">
        <div className="min-w-0">
          <div data-hero-stagger className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
              <span
                className="inline-block h-2 w-2 rounded-full bg-[var(--accent-fill)]"
                aria-hidden="true"
              />
              Nicolás Jiménez · dotfn
            </span>
            <span className="inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]">
              Full Stack Engineer @ Grupo Becon
            </span>
          </div>

          <h1 className="mt-6 max-w-[20ch] text-[clamp(2.25rem,4.1vw,3.75rem)] font-extrabold leading-[1.05] tracking-[-0.032em] text-[var(--ink-primary)]">
            Full Stack Engineer con mentalidad Forward Deployed.
          </h1>

          <p className="mt-6 max-w-[58ch] text-[clamp(1.0625rem,1.25vw,1.1875rem)] leading-[1.55] tracking-[-0.01em] text-[var(--ink-secondary)]">
            Entiendo el problema real, construyo la solución con IA y la llevo a producción. Hoy soy
            Full Stack Engineer en Grupo Becon. Co-creé BondiMDP, usada por más de 21.000 personas
            en Mar del Plata. Diseño, código e IA, de punta a punta.
          </p>

          <div data-hero-stagger className="mt-8 flex flex-wrap items-center gap-3">
            <Button href="#contacto" variant="primary" magnetic>
              <span>Agendar llamada estratégica</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
            <Button href="#proyectos" variant="secondary">
              <span>Ver casos de impacto</span>
            </Button>
            <Button href="/cv" variant="tertiary">
              <FileText size={16} aria-hidden="true" />
              <span>Ver CV</span>
            </Button>
          </div>

          <div
            data-hero-stagger
            className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--ink-muted)]"
          >
            <span>Respuesta en menos de 24hs · Disponible para nuevos proyectos</span>
            <div className="flex items-center gap-3 font-[family-name:var(--font-mono)] text-xs">
              <a
                href="https://www.linkedin.com/in/dotfn"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-[var(--ink-secondary)] no-underline transition-colors duration-[var(--dur-fast)] hover:text-[var(--accent-ink)] lg:min-h-8"
              >
                <LinkedInIcon size={14} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
              <a
                href="https://github.com/dotfn"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 text-[var(--ink-secondary)] no-underline transition-colors duration-[var(--dur-fast)] hover:text-[var(--accent-ink)] lg:min-h-8"
              >
                <GithubIcon size={14} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <HeroWorkshopStage />
        </div>
      </div>

      <dl
        data-hero-stagger
        className="mt-10 grid grid-cols-1 gap-6 border-t border-[var(--hairline)] pt-6 sm:grid-cols-3"
      >
        {PROOF_ITEMS.map((item) => (
          <div key={item.label} className="flex flex-col gap-1">
            <dt className="order-2 text-sm text-[var(--ink-secondary)]">{item.label}</dt>
            <dd className="tabular-nums order-1 font-[family-name:var(--font-mono)] text-2xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--accent-ink)]">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
