'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowUpRight, Check, FileText, Mail, MapPin } from 'lucide-react';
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
    showToast(copied ? 'Mensaje copiado. Pegalo en LinkedIn' : 'Abriendo LinkedIn…');
  };

  const handleXClick = () => {
    playSuccess();
    showToast('Abriendo DM en X con el mensaje listo');
  };

  return (
    <section
      ref={scopeRef}
      id="contacto"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 pt-[var(--section-y)] pb-[var(--section-y)] sm:px-6 lg:px-12"
    >
      <div data-contact-band>
        {/* Architectural registration marks replace the outer border (single boundary method) */}
        <SpotlightCard
          as="div"
          className="registration-marks relative overflow-hidden rounded-[var(--radius-lg)] bg-[var(--surface-subtle)] p-4 sm:p-10 lg:p-12"
        >
          <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
            {/* Left 7 columns: pitch, 1-tap intent chips, message preview, primary channels */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                <Chip variant="accent" shape="pill" className="w-fit">
                  <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
                    aria-hidden="true"
                  />
                  <span>Disponible · Respuesta &lt;24 h</span>
                </Chip>

                <h2 className="mt-5 max-w-[16ch] text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--ink-primary)]">
                  ¿Tenés un proyecto en mente?{' '}
                  <span className="italic text-[var(--accent-ink)]">Hablemos.</span>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Elegí el motivo y escribime en 1 toque. Diseño, código e IA de punta a punta, sin handoff.
                </p>

                {/* 1-tap intent chips (WAI-ARIA radiogroup roving tabindex) */}
                <div
                  role="radiogroup"
                  aria-label="Elegí el motivo de tu mensaje"
                  className="mt-5 flex flex-wrap items-center gap-2 sm:mt-6"
                >
                  {INTENT_OPTIONS.map((option, idx) => {
                    const selected = option.id === selectedIntent.id;
                    return (
                      <InteractiveChip
                        key={option.id}
                        role="radio"
                        aria-checked={selected}
                        aria-pressed={undefined}
                        tabIndex={selected ? 0 : -1}
                        selected={selected}
                        onClick={() => {
                          playTick();
                          setSelectedIntentId(option.id);
                        }}
                        onKeyDown={(event) => {
                          const total = INTENT_OPTIONS.length;
                          let next: number | null = null;
                          if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                            next = (idx + 1) % total;
                          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                            next = (idx - 1 + total) % total;
                          }
                          if (next !== null) {
                            event.preventDefault();
                            playTick();
                            setSelectedIntentId(INTENT_OPTIONS[next].id);
                            const radios =
                              event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                                '[role="radio"]',
                              );
                            radios?.[next]?.focus();
                          }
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

                {/* Live message preview */}
                <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 py-3">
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
              </div>

              <div className="mt-6">
                {/* Primary channels: LinkedIn & X side by side */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

                {/* Animated toast confirmation */}
                <div aria-live="polite" className={toastMessage ? 'mt-3 min-h-7' : 'min-h-0'}>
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
              </div>
            </div>

            {/* Right 5 columns: uncropped portrait + direct channels */}
            <aside
              id="contactFooter"
              aria-label="Datos directos de contacto"
              className="flex flex-col justify-between gap-5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5 lg:col-span-5"
            >
              <div>
                <div className="overflow-hidden rounded-[var(--radius-sm)] bg-[var(--surface-subtle)]">
                  <Image
                    src="/contact-profile.jpg"
                    alt="Retrato de Nicolás Jiménez"
                    width={480}
                    height={360}
                    sizes="(max-width: 1024px) 100vw, 380px"
                    className="aspect-[16/10] w-full object-cover object-top sm:aspect-[4/3]"
                  />
                </div>

                <div className="mt-4">
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    Nicolás Jiménez
                  </p>
                  <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                    Full Stack Engineer · Mentalidad Forward Deployed
                  </p>
                  {/* TODO(nicolas): confirmar ciudad pública */}
                  <p className="mt-2 inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)]">
                    <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{PUBLIC_LOCATION}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-[var(--hairline)] pt-4">
                <CopyEmailButton email={CONTACT_EMAIL} className="w-full justify-between" />

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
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
              </div>
            </aside>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
