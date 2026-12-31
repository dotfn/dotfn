'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { m, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, FileText, Mail, MapPin, RotateCcw } from 'lucide-react';
import { enterFrom, enterStart, MOTION_SPRING } from '@/lib/motion';
import { PUBLIC_LOCATION } from '@/lib/site';
import { CopyEmailButton } from '@/components/copy-email-button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { SpotlightCard } from '@/components/motion/spotlight-card';
import { TimezoneComparator } from '@/components/sections/timezone-comparator';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { playSuccess, playTick } from '@/lib/sound';
import { localizePath, type Locale } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const CONTACT_EMAIL = 'dotfn.contact@gmail.com';
const LINKEDIN_URL = 'https://www.linkedin.com/in/dotfn/';
const X_RECIPIENT_ID = '2050586767380643840';

interface IntentOption {
  id: 'project' | 'hire' | 'hello';
  label: string;
  subject: string;
  message: string;
}

const INTENT_OPTIONS: Record<Locale, readonly IntentOption[]> = {
  es: [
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
  ],
  en: [
    {
      id: 'project',
      label: 'I have a project',
      subject: 'Project with dotfn',
      message:
        'Hi Nico, I saw your portfolio and I have a project in mind to design and ship. Can we talk?',
    },
    {
      id: 'hire',
      label: 'I want to hire you',
      subject: 'Team opportunity · dotfn',
      message:
        "Hi Nico, I saw your work on dotfn.dev and I'd like to talk about an opportunity to join the team.",
    },
    {
      id: 'hello',
      label: 'Just saying hi',
      subject: 'Hello from dotfn.dev',
      message: 'Hi Nico, I came across dotfn.dev and wanted to say hi and connect.',
    },
  ],
};

const CONTACT_COPY = {
  es: {
    customSubject: 'Consulta desde dotfn.dev',
    customMessage: (q: string) => `Hola Nico, quería consultarte algo puntual: ${q}`,
    copied: 'Mensaje copiado. Pegalo en LinkedIn',
    openingLinkedIn: 'Abriendo LinkedIn…',
    openingX: 'Abriendo DM en X con el mensaje listo',
    available: 'Disponible · Respuesta <24 h',
    titleLead: '¿Tenés un proyecto en mente?',
    titleAccent: 'Hablemos.',
    lead: 'Elegí un motivo y escribime en un toque.',
    intents: 'Elegí el motivo de tu mensaje',
    prefilled: 'Pregunta precargada',
    reset: 'Restablecer',
    linkedin: 'Hablemos por LinkedIn',
    xDm: 'Mandame un DM en X',
    aside: 'Datos directos de contacto',
    openEmail: 'Abrir email',
    cv: 'Ver CV',
  },
  en: {
    customSubject: 'Question from dotfn.dev',
    customMessage: (q: string) => `Hi Nico, I wanted to ask you something specific: ${q}`,
    copied: 'Message copied. Paste it on LinkedIn',
    openingLinkedIn: 'Opening LinkedIn…',
    openingX: 'Opening an X DM with the message ready',
    available: 'Available · Reply in <24 h',
    titleLead: 'Got a project in mind?',
    titleAccent: "Let's talk.",
    lead: 'Pick a reason and message me in one tap.',
    intents: 'Pick the reason for your message',
    prefilled: 'Prefilled question',
    reset: 'Reset',
    linkedin: "Let's talk on LinkedIn",
    xDm: 'DM me on X',
    aside: 'Direct contact details',
    openEmail: 'Open email',
    cv: 'See CV',
  },
};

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
  const locale = useLocale();
  const t = CONTACT_COPY[locale];
  const intents = INTENT_OPTIONS[locale];
  const scopeRef = useRef<HTMLElement>(null);
  const tabListRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotion() ?? false;
  const [selectedIntentId, setSelectedIntentId] = useState<IntentOption['id']>('project');
  const [customQuestion, setCustomQuestion] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [indicator, setIndicator] = useState<{ left: number; top: number; width: number; ready: boolean }>({
    left: 0,
    top: 0,
    width: 0,
    ready: false,
  });

  const selectedIntentIndex = Math.max(
    0,
    intents.findIndex((item) => item.id === selectedIntentId),
  );
  const selectedIntent = intents[selectedIntentIndex] ?? intents[0];

  const syncIndicator = useCallback(() => {
    const activeBtn = tabRefs.current[selectedIntentIndex];
    if (!activeBtn) return;
    setIndicator({
      left: activeBtn.offsetLeft,
      top: activeBtn.offsetTop + activeBtn.offsetHeight - 1,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [selectedIntentIndex]);

  useIsomorphicLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator, locale]);

  useEffect(() => {
    const listEl = tabListRef.current;
    if (!listEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => syncIndicator());
    ro.observe(listEl);
    tabRefs.current.forEach((btn) => {
      if (btn) ro.observe(btn);
    });
    return () => ro.disconnect();
  }, [syncIndicator, locale]);

  const activeSubject = customQuestion ? t.customSubject : selectedIntent.subject;
  const activeMessage = customQuestion
    ? t.customMessage(customQuestion)
    : selectedIntent.message;

  const xDmHref = `https://x.com/messages/compose?recipient_id=${X_RECIPIENT_ID}&text=${encodeURIComponent(activeMessage)}`;
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(activeSubject)}&body=${encodeURIComponent(activeMessage)}`;

  useEffect(() => {
    const applyFromUrl = () => {
      const search = new URLSearchParams(window.location.search);
      const fromSearch = search.get('pregunta') ?? search.get('question');
      const hashQuery = window.location.hash.includes('?')
        ? (() => {
            const params = new URLSearchParams(window.location.hash.split('?')[1]);
            return params.get('pregunta') ?? params.get('question');
          })()
        : null;
      const q = (fromSearch ?? hashQuery ?? '').trim();
      if (q) setCustomQuestion(q);
    };
    applyFromUrl();

    const onPrefill = (event: Event) => {
      const detail = (event as CustomEvent<{ question?: string }>).detail;
      const q = detail?.question?.trim();
      if (q) {
        setCustomQuestion(q);
      }
    };
    window.addEventListener('dotfn:prefill-contact', onPrefill);
    return () => window.removeEventListener('dotfn:prefill-contact', onPrefill);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-contact-band]', {
          ...enterFrom(),
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-contact-band]',
            start: enterStart(),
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
    const copied = await copyToClipboard(activeMessage);
    playSuccess();
    showToast(copied ? t.copied : t.openingLinkedIn);
  };

  const handleXClick = () => {
    playSuccess();
    showToast(t.openingX);
  };

  return (
    <section
      ref={scopeRef}
      id="contacto"
      className="mx-auto mt-[var(--section-y)] max-w-[1160px] scroll-mt-24 px-4 pb-[var(--section-y)] sm:px-6 lg:px-12"
    >
      <div data-contact-band>
        {/* Single outer card with hairline column divider (zero nested boxes, clear 1-2-3 hierarchy) */}
        <SpotlightCard
          as="div"
          className="relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
            {/* Left 7 columns: primary pitch, lightweight hairline intent tabs, zero-shift quote, 1 primary CTA */}
            <div className="flex flex-col justify-between lg:col-span-7">
              <div>
                {/* Level 3 quiet status line (no competing pill border) */}
                <p className="inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]">
                  <span
                    className="inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
                    aria-hidden="true"
                  />
                  <span>{t.available}</span>
                </p>

                {/* Level 1 commanding pitch */}
                <h2 className="mt-4 max-w-[16ch] text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]">
                  {t.titleLead}{' '}
                  <span className="italic text-[var(--accent-ink)]">{t.titleAccent}</span>
                </h2>

                <p className="mt-2 text-sm text-[var(--ink-muted)] sm:text-[15px]">
                  {t.lead}
                </p>

                {/* Level 2 lightweight hairline intent tabs with spring-translated bottom bar */}
                <div
                  ref={tabListRef}
                  role="radiogroup"
                  aria-label={t.intents}
                  className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-[var(--hairline)]"
                >
                  {intents.map((option, idx) => {
                    const selected = !customQuestion && option.id === selectedIntent.id;
                    return (
                      <button
                        key={option.id}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected || (customQuestion && idx === 0) ? 0 : -1}
                        onClick={() => {
                          playTick();
                          setCustomQuestion(null);
                          setSelectedIntentId(option.id);
                        }}
                        onKeyDown={(event) => {
                          const total = intents.length;
                          let next: number | null = null;
                          if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                            next = (idx + 1) % total;
                          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                            next = (idx - 1 + total) % total;
                          }
                          if (next !== null) {
                            event.preventDefault();
                            playTick();
                            setCustomQuestion(null);
                            setSelectedIntentId(intents[next].id);
                            const radios =
                              event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                                '[role="radio"]',
                              );
                            radios?.[next]?.focus();
                          }
                        }}
                        className={cn(
                          'relative -mb-px inline-flex min-h-11 cursor-pointer items-center pb-3 text-sm transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-9',
                          selected
                            ? 'font-semibold text-[var(--ink-primary)]'
                            : 'font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)]',
                        )}
                      >
                        <span>{option.label}</span>
                      </button>
                    );
                  })}

                  {/* Spring-translated active underline (works cleanly under LazyMotion domAnimation) */}
                  <m.span
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      x: indicator.left,
                      y: indicator.top,
                      width: indicator.width,
                      opacity: indicator.ready && !customQuestion ? 1 : 0,
                    }}
                    transition={reducedMotion ? { duration: 0 } : MOTION_SPRING.snap}
                    className="pointer-events-none absolute top-0 left-0 h-[2px] rounded-full bg-[var(--accent-fill)] will-change-transform"
                  />
                </div>

                {/* Zero-CLS live message preview: CSS Grid stack locks height to tallest preset */}
                <div className="mt-4 border-l-2 border-[var(--accent-fill)] pl-4">
                  {customQuestion ? (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--accent-ink)]">
                          {t.prefilled}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            playTick();
                            setCustomQuestion(null);
                          }}
                          className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-[var(--radius-xs)] px-2 text-xs font-medium text-[var(--ink-muted)] transition-colors duration-[var(--dur-micro)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                        >
                          <RotateCcw size={14} strokeWidth={1.75} aria-hidden="true" />
                          <span>{t.reset}</span>
                        </button>
                      </div>
                      <p className="text-[15px] leading-[1.5] text-[var(--ink-secondary)]">
                        “{activeMessage}”
                      </p>
                    </div>
                  ) : (
                    <div className="grid">
                      {intents.map((option) => {
                        const isCurrent = option.id === selectedIntent.id;
                        return (
                          <p
                            key={option.id}
                            aria-hidden={!isCurrent ? 'true' : undefined}
                            className={cn(
                              'col-start-1 row-start-1 text-[15px] leading-[1.5] text-[var(--ink-secondary)] transition-opacity duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                              isCurrent
                                ? 'opacity-100'
                                : 'pointer-events-none select-none opacity-0',
                            )}
                          >
                            “{option.message}”
                          </p>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Sole Primary CTA + quiet Ghost secondary CTA + fixed-height status slot */}
              <div className="mt-6 pt-2">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="lg"
                    onClick={handleLinkedInClick}
                  >
                    <LinkedInIcon size={16} aria-hidden="true" />
                    <span>{t.linkedin}</span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
                    />
                  </Button>

                  <Button
                    href={xDmHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="ghost"
                    size="lg"
                    onClick={handleXClick}
                  >
                    <XIcon size={14} aria-hidden="true" />
                    <span>{t.xDm}</span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
                    />
                  </Button>
                </div>

                {/* Constant-height confirmation slot (0.00px layout shift on click) */}
                <div aria-live="polite" className="mt-2 flex h-5 items-center">
                  <span
                    className={cn(
                      'inline-flex items-center gap-2 text-xs font-medium text-[var(--accent-ink)] transition-opacity duration-[var(--dur-micro)]',
                      toastMessage ? 'opacity-100' : 'pointer-events-none opacity-0',
                    )}
                  >
                    <Check size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{toastMessage ?? '\u00A0'}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right 5 columns: quiet architectural spec sheet (stepped down in visual weight) */}
            <aside
              id="contactFooter"
              aria-label={t.aside}
              className="flex flex-col justify-between gap-5 border-t border-[var(--hairline)] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
            >
              <div>
                <div>
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    Nicolás Jiménez
                  </p>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                    Full Stack Engineer · Forward Deployed
                  </p>
                  {/* TODO(nicolas): confirmar ciudad pública */}
                  <p className="mt-2 inline-flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                    <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{PUBLIC_LOCATION}</span>
                  </p>
                </div>

                <TimezoneComparator />
              </div>

              <div className="flex flex-col gap-2 border-t border-[var(--hairline)] pt-4">
                <CopyEmailButton email={CONTACT_EMAIL} variant="quiet" />

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Button
                    href={mailtoHref}
                    variant="link"
                    size="sm"
                    id="contactEmailLink"
                    className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    <Mail size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{t.openEmail}</span>
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                  <Button
                    href={localizePath('/cv', locale)}
                    variant="link"
                    size="sm"
                    className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    <FileText size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{t.cv}</span>
                  </Button>
                  <Button
                    href="https://github.com/dotfn"
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="link"
                    size="sm"
                    className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    <GithubIcon size={14} aria-hidden="true" />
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
