'use client';

import { useState, useSyncExternalStore, type FormEvent } from 'react';
import Image from 'next/image';
import { m, useReducedMotion } from 'motion/react';
import { Contrast, Moon, Sun } from 'lucide-react';
import { useAssistant } from '@/components/assistant/assistant-context';
import { useTheme } from '@/components/theme-provider';
import { useLocale } from '@/components/i18n/locale-provider';
import { cn } from '@/lib/cn';
import { MOTION_SPRING } from '@/lib/motion';
import { playClick, playSuccess, playTick } from '@/lib/sound';

const subscribe = () => () => {};

const FOOTER_CTRL_COPY = {
  es: {
    askLabel: 'Preguntale al asistente',
    prompts: [
      '¿Qué es BondiMDP?',
      '¿Qué stack usa en producción?',
      '¿Está disponible para proyectos?',
    ],
    quickLabel: '¿Sin tiempo para escribir?',
    quickPlaceholder: 'Contame tu idea en una línea…',
    quickCta: 'Escribirme',
    quickSent: 'Abriendo tu correo…',
    quickNote: 'Un mensaje directo conmigo. Sin listas ni spam.',
    quickSubject: 'Consulta rápida desde dotfn.dev',
    themeLabel: 'Tema',
    themeNames: {
      system: 'Automático',
      light: 'Claro',
      dark: 'Oscuro',
    },
  },
  en: {
    askLabel: 'Ask the agent',
    prompts: [
      'What is BondiMDP?',
      'What stack does he ship with?',
      'Is he available for projects?',
    ],
    quickLabel: 'No time to write?',
    quickPlaceholder: 'Tell me your idea in one line…',
    quickCta: 'Write to me',
    quickSent: 'Opening your email…',
    quickNote: 'One direct message to me. Not a mailing list.',
    quickSubject: 'Quick note from dotfn.dev',
    themeLabel: 'Theme',
    themeNames: {
      system: 'Auto',
      light: 'Light',
      dark: 'Dark',
    },
  },
} as const;

export function FooterAskAgent() {
  const locale = useLocale();
  const t = FOOTER_CTRL_COPY[locale];
  const { setPanelOpen, ask } = useAssistant();

  const handlePrompt = (question: string) => {
    playClick();
    setPanelOpen(true);
    void ask(question);
  };

  return (
    <div className="mt-8">
      <p className="text-xs font-medium text-[var(--ink-muted)]">{t.askLabel}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {t.prompts.map((question, idx) => (
          <button
            key={question}
            type="button"
            onClick={() => handlePrompt(question)}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-raised)] px-4 text-left text-xs font-medium text-[var(--ink-primary)] transition-[border-color,background-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-9"
          >
            {idx === 0 ? (
              <Image
                src="/contact-profile.jpg"
                alt=""
                width={18}
                height={18}
                aria-hidden="true"
                className="h-4 w-4 shrink-0 rounded-full object-cover"
              />
            ) : null}
            <span>{question}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FooterQuickMessage() {
  const locale = useLocale();
  const t = FOOTER_CTRL_COPY[locale];
  const [note, setNote] = useState('');
  const [opened, setOpened] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = note.trim();
    playSuccess();

    if (!trimmed) {
      const contact = document.getElementById('contacto');
      if (contact) {
        contact.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
    }

    const body = trimmed || (locale === 'es' ? 'Hola Nico, quería consultarte por un proyecto.' : 'Hi Nico, I wanted to ask about a project.');
    window.location.href = `mailto:dotfn.contact@gmail.com?subject=${encodeURIComponent(t.quickSubject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
    window.setTimeout(() => setOpened(false), 3000);
  };

  return (
    <div className="mt-8 max-w-[380px]">
      <label htmlFor="footer-quick-note" className="block text-xs font-medium text-[var(--ink-muted)]">
        {t.quickLabel}
      </label>
      <form
        onSubmit={handleSubmit}
        className="footer-pill-form input-recessed mt-3 flex items-center gap-2 rounded-full p-1 pl-4"
      >
        <input
          id="footer-quick-note"
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t.quickPlaceholder}
          autoComplete="off"
          className="h-9 min-w-0 flex-1 bg-transparent text-sm pointer-coarse:h-11 pointer-coarse:text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--ink-primary)] pointer-coarse:h-11 px-4 text-xs font-semibold text-[var(--surface-canvas)] transition-opacity duration-[var(--dur-micro)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        >
          {t.quickCta}
        </button>
      </form>
      <p className="mt-2 min-h-4 text-xs text-[var(--ink-muted)]">
        {opened ? t.quickSent : t.quickNote}
      </p>
    </div>
  );
}

const THEME_OPTIONS = [
  { id: 'system', Icon: Contrast },
  { id: 'light', Icon: Sun },
  { id: 'dark', Icon: Moon },
] as const;

export function FooterThemePill() {
  const locale = useLocale();
  const t = FOOTER_CTRL_COPY[locale];
  const { theme, setTheme } = useTheme();
  const reducedMotion = useReducedMotion() ?? false;
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  const activeMode: 'system' | 'light' | 'dark' =
    mounted && (theme === 'light' || theme === 'dark' || theme === 'system') ? theme : 'system';
  const activeIdx = Math.max(
    0,
    THEME_OPTIONS.findIndex((opt) => opt.id === activeMode),
  );

  return (
    <div className="inline-flex items-center gap-3">
      <span className="text-xs font-medium text-[var(--ink-muted)]">
        {t.themeNames[activeMode]}
      </span>
      <div
        role="radiogroup"
        aria-label={t.themeLabel}
        className="theme-segmented-track relative inline-flex items-center rounded-full p-1"
      >
        {/* Sculpted tactile emerald thumb sliding smoothly between Auto / Light / Dark */}
        <m.span
          aria-hidden="true"
          initial={false}
          animate={{ x: `${activeIdx * 100}%` }}
          transition={reducedMotion ? { duration: 0 } : MOTION_SPRING.snap}
          className="theme-segmented-thumb pointer-events-none absolute top-1 left-1 h-7 w-7 rounded-full pointer-coarse:h-11 pointer-coarse:w-11 will-change-transform"
        />

        {THEME_OPTIONS.map(({ id, Icon }) => {
          const active = activeMode === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={t.themeNames[id]}
              onClick={() => {
                playTick();
                setTheme(id);
              }}
              className={cn(
                'relative z-10 inline-flex h-7 w-7 pointer-coarse:h-11 pointer-coarse:w-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
                active
                  ? 'text-[var(--accent-on-fill)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
              )}
            >
              <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
