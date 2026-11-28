'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowUpRight, Check, FileText, Mail } from 'lucide-react';
import { GSAP_ENTER, MOTION_DUR, MOTION_EASE } from '@/lib/motion';
import { PUBLIC_LOCATION } from '@/lib/site';
import { CopyEmailButton } from '@/components/copy-email-button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { SpotlightCard } from '@/components/motion/spotlight-card';
import { Button } from '@/components/ui/button';
import { Chip, InteractiveChip } from '@/components/ui/chip';
import { playSuccess, playTick } from '@/lib/sound';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CONTACT_EMAIL = 'dotfn.contact@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/dotfn/';
const X_RECIPIENT_ID = '2050586767380643840';

interface IntentOption {
  id: 'project' | 'hire' | 'hello';
  label: string;
  subject: string;
  message: string;
}

const INTENT_OPTIONS: readonly IntentOption[] = [
  {
    id: 'project',
    label: 'Tengo un proyecto',
    subject: 'Proyecto con dotfn',
    message:
      'Hola Nico, vi tu portfolio y tengo un proyecto en mente para diseñar y llevar a producción. ¿Podemos hablar?',
  },
  {
    id: 'hire',
    label: 'Quiero contratarte',
    subject: 'Oportunidad en equipo · dotfn',
    message:
      'Hola Nico, vi tu trabajo en dotfn.dev y me gustaría conversar sobre una oportunidad para sumarte al equipo.',
  },
  {
    id: 'hello',
    label: 'Solo saludar',
    subject: 'Saludo desde dotfn.dev',
    message: 'Hola Nico, pasé por dotfn.dev y quería saludarte y conectar por acá.',
  },
];

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  try {
    return document.execCommand('copy');
  } finally {
    textarea.remove();
  }
}

export function ContactSection() {
  const scopeRef = useRef<HTMLElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [selectedIntentId, setSelectedIntentId] = useState<IntentOption['id']>('project');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const selectedIntent =
    INTENT_OPTIONS.find((item) => item.id === selectedIntentId) ?? INTENT_OPTIONS[0];

  const xDmHref = `https://x.com/messages/compose?recipient_id=${X_RECIPIENT_ID}&text=${encodeURIComponent(selectedIntent.message)}`;
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(selectedIntent.subject)}&body=${encodeURIComponent(selectedIntent.message)}`;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-contact-band]', {
          ...GSAP_ENTER,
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
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3600);
  };

  const handleLinkedInClick = async () => {
    const copied = await copyToClipboard(selectedIntent.message);
    playSuccess();
    showToast(
      copied
        ? 'Mensaje copiado. Pegalo en LinkedIn'
        : 'Abriendo LinkedIn…',
    );
  };

  const handleXClick = () => {
    playSuccess();
    showToast('Abriendo DM en X con el mensaje listo');
  };

  return (
    <section
      ref={scopeRef}
      id="contacto"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 py-[var(--section-y)] sm:px-6 lg:px-12"
    >
      <div data-contact-band>
        <SpotlightCard
          as="div"
          className="registration-marks relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-6 sm:p-10 lg:p-12"
        >
          {/* Identity & availability */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <Image
              src="/contact-profile.jpg"
              alt="Nicolás Jiménez"
              width={88}
              height={88}
              className="h-[88px] w-[88px] shrink-0 rounded-[var(--radius-md)] border border-[var(--border-subtle)] object-cover"
            />
            <div className="flex flex-col gap-2">
              <Chip variant="accent" shape="pill" className="w-fit font-semibold">
                <span
                  className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
                  aria-hidden="true"
                />
                <span>Disponible · Respuesta &lt;24 h</span>
              </Chip>
              <span className="font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-secondary)]">
                Elegí el motivo y escribime en 1 toque
              </span>
            </div>
          </div>

          <h2 className="mt-6 max-w-[18ch] text-[clamp(2rem,3.4vw,3rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-[var(--ink-primary)]">
            ¿Tenés un proyecto en mente?{' '}
            <span className="italic text-[var(--accent-ink)]">Hablemos.</span>
          </h2>

          {/* 1-tap intent chips */}
          <div
            role="group"
            aria-label="Elegí el motivo de tu mensaje"
            className="mt-8 flex flex-wrap items-center gap-2"
          >
            {INTENT_OPTIONS.map((option) => {
              const selected = option.id === selectedIntent.id;
              return (
                <InteractiveChip
                  key={option.id}
                  selected={selected}
                  onClick={() => {
                    playTick();
                    setSelectedIntentId(option.id);
                  }}
                >
                  <span
                    aria-hidden="true"
                    className={
                      selected
                        ? 'inline-block h-2 w-2 rounded-full bg-[var(--accent-fill)]'
                        : 'inline-block h-2 w-2 rounded-full bg-[var(--border-strong)]'
                    }
                  />
                  <span>{option.label}</span>
                </InteractiveChip>
              );
            })}
          </div>

          {/* Transparent live message preview */}
          <div className="mt-4 max-w-2xl rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-3">
            <AnimatePresence mode="wait" initial={false}>
              <m.p
                key={selectedIntent.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
                className="text-sm leading-relaxed text-[var(--ink-secondary)]"
              >
                “{selectedIntent.message}”
              </m.p>
            </AnimatePresence>
          </div>

          {/* Primary channels: LinkedIn & X side by side, full 50/50 grid width */}
          <div className="mt-6 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
            <Button
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="lg"
              onClick={handleLinkedInClick}
              className="min-h-14 w-full justify-between px-5"
            >
              <span className="inline-flex items-center gap-3">
                <LinkedInIcon size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>Hablemos por LinkedIn</span>
              </span>
              <ArrowUpRight
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className="shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Button>

            <Button
              href={xDmHref}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="lg"
              onClick={handleXClick}
              className="min-h-14 w-full justify-between px-5"
            >
              <span className="inline-flex items-center gap-3">
                <XIcon size={20} aria-hidden="true" />
                <span>Mandame un DM en X</span>
              </span>
              <ArrowUpRight
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className="shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Button>
          </div>

          {/* Smooth animated toast confirmation */}
          <div aria-live="polite" className="mt-4 min-h-8">
            <AnimatePresence mode="wait">
              {toastMessage ? (
                <m.div
                  key={toastMessage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
                  className="inline-flex"
                >
                  <Chip variant="accent" shape="pill" className="font-semibold">
                    <Check size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{toastMessage}</span>
                  </Chip>
                </m.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Secondary bar: Email (copy + prefilled mailto), CV, GitHub (no duplicate LinkedIn/X) */}
          <div
            id="contactFooter"
            className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-6"
          >
            <div className="flex flex-wrap items-center gap-3">
              <CopyEmailButton email={CONTACT_EMAIL} />
              <Button href={mailtoHref} variant="link" size="sm" id="contactEmailLink">
                <Mail size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Abrir email</span>
                <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </Button>
              <Button
                href="/cv"
                variant="link"
                size="sm"
                className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <FileText size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Ver CV</span>
              </Button>
              <Button
                href="https://github.com/dotfn"
                target="_blank"
                rel="noopener noreferrer"
                variant="link"
                size="sm"
                className="text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <GithubIcon size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>GitHub</span>
              </Button>
            </div>

            {/* TODO(nicolas): confirmar ciudad pública */}
            <span className="font-[family-name:var(--font-mono)] text-xs text-[var(--ink-secondary)]">
              Escribiendo código desde{' '}
              <strong className="font-semibold text-[var(--ink-primary)]">{PUBLIC_LOCATION}</strong>
            </span>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
