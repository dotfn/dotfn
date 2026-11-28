'use client';

import { useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/button';
import { HeroWorkshopStage } from '@/components/three/hero-workshop-stage';

gsap.registerPlugin(useGSAP);

const PROOF_SIGNALS = [
  { metric: '21k+', label: 'usuarios en BondiMDP' },
  { metric: '6', label: 'productos publicados' },
  { metric: '<6 h', label: 'Hackathon Cursor MdP' },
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
          y: 14,
          opacity: 0,
          duration: 0.6,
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
      className="mx-auto max-w-[1160px] px-4 pt-8 pb-12 sm:px-6 sm:pt-12 sm:pb-16 lg:px-12 lg:pt-12 lg:pb-16"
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
            <span className="tabular-nums inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]">
              Disponible · Respuesta &lt;24 h
            </span>
          </div>

          <h1 className="mt-5 max-w-[19ch] text-[clamp(2.25rem,4.3vw,3.85rem)] font-extrabold leading-[1.04] tracking-[-0.032em] text-[var(--ink-primary)]">
            Full Stack Engineer con mentalidad{' '}
            <em className="italic text-[var(--accent-ink)]">Forward Deployed.</em>
          </h1>

          <p className="mt-5 max-w-[46ch] text-[clamp(1.0625rem,1.25vw,1.1875rem)] leading-[1.5] tracking-[-0.01em] text-[var(--ink-secondary)]">
            Diseño, programo y llevo a producción productos digitales con IA — sin handoff.
          </p>

          <div data-hero-stagger className="mt-7 flex flex-wrap items-center gap-3">
            <Button href="#contacto" variant="primary" magnetic>
              <span>Agendar llamada</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
            <Button href="#proyectos" variant="secondary">
              <span>Ver proyectos</span>
            </Button>
          </div>

          <div
            data-hero-stagger
            className="mt-8 flex items-center gap-4 border-t border-[var(--hairline)] pt-5"
          >
            <Image
              src="/contact-profile.jpg"
              alt="Nicolás Jiménez"
              width={40}
              height={40}
              priority
              className="h-10 w-10 shrink-0 rounded-full border border-[var(--border-strong)] object-cover"
            />
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-snug text-[var(--ink-secondary)]">
              {PROOF_SIGNALS.map((signal, idx) => (
                <li key={signal.label} className="inline-flex items-center gap-2">
                  {idx > 0 ? (
                    <span aria-hidden="true" className="text-[var(--ink-muted)]">
                      ·
                    </span>
                  ) : null}
                  <span>
                    <strong className="tabular-nums font-[family-name:var(--font-mono)] font-semibold text-[var(--ink-primary)]">
                      {signal.metric}
                    </strong>{' '}
                    {signal.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="min-w-0">
          <HeroWorkshopStage />
        </div>
      </div>
    </section>
  );
}
