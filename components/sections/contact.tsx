'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Check, FileText } from 'lucide-react';
import { Button } from '@/components/button';
import { CopyEmailButton } from '@/components/copy-email-button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { SpotlightCard } from '@/components/motion/spotlight-card';
import { playClick, playSuccess } from '@/lib/sound';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CONTACT_EMAIL = 'dotfn.contact@gmail.com';
const DEFAULT_MESSAGE = 'Hola Nico, quiero contarte sobre un proyecto...';

export function ContactSection() {
  const scopeRef = useRef<HTMLElement>(null);
  const feedbackTimerRef = useRef<number | null>(null);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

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

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();
    const body = trimmed || DEFAULT_MESSAGE;
    const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Proyecto con dotfn')}&body=${encodeURIComponent(body)}`;

    playSuccess();
    setSubmitted(true);

    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setSubmitted(false);
      feedbackTimerRef.current = null;
    }, 3000);

    window.location.href = mailtoUrl;
  };

  const pillClass =
    'inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-primary)] no-underline transition-[border-color,color,transform] duration-[var(--dur-fast)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] hover:-translate-y-0.5 active:scale-[0.96]';

  return (
    <section
      ref={scopeRef}
      id="contacto"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 pb-16 pt-8 sm:px-6 sm:pb-24 lg:px-12"
    >
      <div data-contact-band>
        <SpotlightCard
          as="div"
          className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-6 sm:p-10 lg:p-12"
        >
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <Image
              src="/contact-profile.jpg"
              alt="Nicolás Jiménez"
              width={88}
              height={88}
              className="h-[88px] w-[88px] shrink-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] object-cover"
            />
            <div className="flex flex-col gap-2">
              <span className="inline-flex w-fit items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
                Disponible para nuevos proyectos
              </span>
              <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-secondary)]">
                Hablá directo conmigo · Respondo en menos de 24 h
              </span>
            </div>
          </div>

          <h2 className="mt-6 max-w-[18ch] text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]">
            ¿Tenés un proyecto en mente?{' '}
            <span className="italic text-[var(--accent-ink)]">Hablemos.</span>
          </h2>

          <form
            onSubmit={handleSubmit}
            className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center"
          >
            <label htmlFor="quickContactInput" className="sr-only">
              Contame en una línea tu proyecto
            </label>
            <input
              id="quickContactInput"
              name="message"
              type="text"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Contame en 1 línea qué querés construir…"
              autoComplete="off"
              className="min-h-12 flex-1 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-4 py-3 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-[border-color] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:border-[var(--accent-ink)] focus:border-[var(--accent-ink)]"
            />
            <Button
              type="submit"
              variant="primary"
              magnetic
              id="contactEmailLink"
              className="min-h-12 shrink-0 px-6"
            >
              <span>Enviar mensaje</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
          </form>

          <div
            aria-live="polite"
            className="mt-3 min-h-5 font-[family-name:var(--font-mono)] text-xs text-[var(--accent-ink)]"
          >
            {submitted ? (
              <span className="inline-flex items-center gap-2">
                <Check size={14} aria-hidden="true" />
                <span>Abriendo tu cliente de correo… también podés copiar el email abajo.</span>
              </span>
            ) : null}
          </div>

          <div
            id="contactFooter"
            className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <CopyEmailButton email={CONTACT_EMAIL} />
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
