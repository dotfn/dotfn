'use client';

import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { FileText, Mail } from 'lucide-react';
import { Button } from '@/components/button';
import { CopyEmailButton } from '@/components/copy-email-button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { SpotlightCard } from '@/components/motion/spotlight-card';
import { playClick } from '@/lib/sound';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ContactSection() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-contact-band]', {
          y: 24,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-contact-band]',
            start: 'top 86%',
            once: true,
          },
        });
      });
    },
    { scope: scopeRef },
  );

  const pillClass =
    'inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-primary)] no-underline transition-[border-color,color,transform] duration-[var(--dur-fast)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] hover:-translate-y-0.5 active:scale-[0.96]';

  return (
    <section
      ref={scopeRef}
      id="contacto"
      className="mx-auto max-w-[1160px] px-4 pb-16 pt-8 sm:px-6 sm:pb-24 lg:px-12"
    >
      <div data-contact-band>
        <SpotlightCard
          as="div"
          className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-6 sm:p-10 lg:p-12"
        >
          <span className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
            Disponible para nuevos proyectos
          </span>

          <h2 className="mt-6 max-w-[20ch] text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]">
            ¿Tenés un problema real que necesita llegar a producción?{' '}
            <span className="text-[var(--accent-ink)]">Escribime.</span>
          </h2>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              href="mailto:dotfn.contact@gmail.com"
              variant="primary"
              magnetic
              id="contactEmailLink"
            >
              <Mail size={16} aria-hidden="true" />
              <span>Hablemos de tu proyecto</span>
            </Button>
            <CopyEmailButton />
            <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              Respuesta en menos de 24hs
            </span>
          </div>

          <div
            id="contactFooter"
            className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-6"
          >
            <div className="flex items-center gap-2">
              <a
                href="https://www.linkedin.com/in/dotfn"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className={pillClass}
                aria-label="LinkedIn"
              >
                <LinkedInIcon size={18} aria-hidden="true" />
              </a>
              <a
                href="https://github.com/dotfn"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className={pillClass}
                aria-label="GitHub"
              >
                <GithubIcon size={18} aria-hidden="true" />
              </a>
              <a
                href="https://x.com/dotfn_"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playClick()}
                className={pillClass}
                aria-label="X (Twitter)"
              >
                <XIcon size={18} aria-hidden="true" />
              </a>
              <Link
                href="/cv"
                onClick={() => playClick()}
                className={pillClass}
                aria-label="Curriculum Vitae"
              >
                <FileText size={18} aria-hidden="true" />
              </Link>
            </div>

            <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-secondary)]">
              Escribiendo código desde{' '}
              <strong className="font-semibold text-[var(--ink-primary)]">Argentina</strong>
            </span>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
