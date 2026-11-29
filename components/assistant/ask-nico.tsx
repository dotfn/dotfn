'use client';

import { useEffect, useRef, useSyncExternalStore, type FormEvent } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, ArrowUpRight, MessageCircleQuestion, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import {
  OFFTOPIC_REPLY,
  SUGGESTIONS,
  type Lang,
} from '@/lib/assistant/core';
import { useAssistant, type AssistantAnswer } from '@/components/assistant/assistant-context';

const MONO = 'font-[family-name:var(--font-mono)] text-xs font-medium';

function privacyLine(lang: Lang) {
  return lang === 'es'
    ? 'Respondido en tu navegador · nada sale de tu dispositivo'
    : 'Answered in your browser · nothing leaves your device';
}

function handoffLabel(lang: Lang) {
  return lang === 'es' ? 'Preguntáselo a Nico en persona' : 'Ask Nico directly';
}

function AnswerBody({
  answer,
  notice,
  onPickSuggestion,
  onNavigateSource,
  onHandoff,
}: {
  answer: AssistantAnswer;
  notice: string | null;
  onPickSuggestion: (s: string) => void;
  onNavigateSource: () => void;
  onHandoff: (q: string) => void;
}) {
  const lang = answer.lang;
  const isOfftopic = answer.decision.status === 'offtopic' && !answer.streaming;
  const isUnknown = !answer.streaming && /no lo s[eé]|don.t know/i.test(answer.text);

  if (isOfftopic) {
    return (
      <div>
        <p className="text-[15px] leading-[1.5] text-[var(--ink-primary)]">
          {OFFTOPIC_REPLY[lang]}
        </p>
        <SuggestionRow lang={lang} onPick={onPickSuggestion} />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="primary" size="sm" onClick={() => onHandoff(answer.query)}>
            <span>{handoffLabel(lang)}</span>
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
        <p className={cn(MONO, 'mt-3 text-[var(--ink-muted)]')}>{privacyLine(lang)}</p>
      </div>
    );
  }

  // One chip per section: several entries can share "Proyectos · BondiMDP".
  const sourceChips =
    answer.decision.status === 'answer'
      ? [answer.decision.top, ...answer.decision.related].filter(
          (hit, idx, arr) =>
            arr.findIndex((other) => other.entry.section === hit.entry.section) === idx,
        )
      : [];

  return (
    <div>
      {answer.streaming && !answer.text ? (
        <p className={cn(MONO, 'text-[var(--ink-muted)]')}>
          {lang === 'es'
            ? 'Redactando en tu navegador y verificando con las fuentes'
            : 'Writing in your browser and checking it against the sources'}
        </p>
      ) : null}
      <p className="whitespace-pre-line text-[15px] leading-[1.5] text-[var(--ink-primary)]">
        {answer.text}
        {answer.streaming ? (
          <span
            className="ml-1 inline-block h-4 w-2 animate-pulse bg-[var(--accent-fill)] align-middle motion-reduce:animate-none"
            aria-hidden="true"
          />
        ) : null}
      </p>

      {sourceChips.length > 0 && !answer.streaming ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {sourceChips.slice(0, 3).map((h, idx) => (
            <SourceChip
              key={`${h.entry.id}-${idx}`}
              href={h.entry.href}
              label={h.entry.section}
              onNavigate={onNavigateSource}
              muted={idx > 0}
            />
          ))}
        </div>
      ) : null}

      {!answer.streaming ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3">
          <p className={cn(MONO, 'text-[var(--ink-muted)]')}>{privacyLine(lang)}</p>
          <Button
            variant={isUnknown ? 'primary' : 'link'}
            size="sm"
            onClick={() => onHandoff(answer.query)}
          >
            <span>{handoffLabel(lang)}</span>
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>
      ) : null}

      {notice ? <p className={cn(MONO, 'mt-2 text-[var(--accent-ink)]')}>{notice}</p> : null}
    </div>
  );
}

const noopSubscribe = () => () => {};
/** ⌘K on Apple devices, Ctrl K everywhere else (the shortcut listens to both). */
function useShortcutLabel() {
  return useSyncExternalStore(
    noopSubscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K'),
    () => '⌘K',
  );
}

/**
 * Header trigger + global ⌘K modal dialog for "Preguntale a Nico".
 * Text + ⌘K shortcut become visible from `lg` (1024px) up.
 */
export function AskNico() {
  const {
    dialogOpen,
    setDialogOpen,
    query,
    setQuery,
    answer,
    notice,
    pctLoaded,
    isDownloading,
    statusText,
    prepare,
    ask,
    handoffToContact,
  } = useAssistant();

  const shortcut = useShortcutLabel();

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void ask(query, 'dialog');
  };

  return (
    <Dialog.Root
      open={dialogOpen}
      onOpenChange={(open) => {
        if (open) prepare();
        setDialogOpen(open);
      }}
    >
      <Dialog.Trigger asChild>
        <Button
          variant="secondary"
          size="sm"
          aria-label={`Preguntale a Nico (${shortcut})`}
          onPointerEnter={prepare}
          onFocus={prepare}
          className="w-11 gap-2 px-0 lg:w-auto lg:px-3"
        >
          <MessageCircleQuestion size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="hidden lg:inline">Preguntale a Nico</span>
          <kbd className={cn(MONO, 'hidden text-[var(--ink-muted)] lg:inline')}>{shortcut}</kbd>
        </Button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[oklch(0.10_0.008_75_/_0.52)] backdrop-blur-xs" />
        <Dialog.Content
          className="dialog-sheet fixed left-1/2 top-[10vh] z-50 flex max-h-[80dvh] w-[min(640px,calc(100%-32px))] -translate-x-1/2 flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] shadow-[var(--shadow-float)]"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (document.getElementById('ask-nico-dialog-input') as HTMLInputElement | null)?.focus();
          }}
        >
          <div className="flex items-center justify-between gap-4 border-b border-[var(--hairline)] px-5 py-3">
            <Dialog.Title className="text-base font-semibold text-[var(--ink-primary)]">
              Preguntale a Nico
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="sm" iconOnly aria-label="Cerrar">
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Asistente que responde solo sobre Nicolás Jiménez y su trabajo. Corre completo en tu
            navegador.
          </Dialog.Description>

          <form onSubmit={onSubmit} className="flex gap-2 px-5 pt-4">
            <label htmlFor="ask-nico-dialog-input" className="sr-only">
              Tu pregunta
            </label>
            <input
              id="ask-nico-dialog-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={prepare}
              autoComplete="off"
              placeholder="¿Qué es BondiMDP? · What is his stack?"
              className="h-11 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-3 text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            />
            <Button type="submit" variant="primary" size="md" iconOnly aria-label="Preguntar">
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </form>

          <div className="min-h-[144px] flex-1 overflow-y-auto px-5 py-4" aria-live="polite">
            {!answer ? (
              <div>
                <p className="text-[15px] text-[var(--ink-secondary)]">
                  Respondo sobre Nicolás, sus proyectos, stack, trayectoria y cómo contactarlo. En
                  español o inglés.
                </p>
                <SuggestionRow
                  lang="es"
                  onPick={(s) => {
                    void ask(s, 'dialog');
                  }}
                />
              </div>
            ) : (
              <AnswerBody
                answer={answer}
                notice={notice}
                onPickSuggestion={(s) => {
                  void ask(s, 'dialog');
                }}
                onNavigateSource={() => setDialogOpen(false)}
                onHandoff={handoffToContact}
              />
            )}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--hairline)] px-5 py-3">
            <p className={cn(MONO, 'tabular-nums text-[var(--ink-muted)]')} aria-live="polite">
              {statusText}
            </p>
            {isDownloading ? (
              <span
                aria-hidden="true"
                className="relative h-[2px] w-20 shrink-0 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--hairline)]"
              >
                <span
                  className="absolute inset-y-0 left-0 bg-[var(--accent-fill)] transition-[width] duration-[var(--dur-micro)]"
                  style={{ width: `${pctLoaded}%` }}
                />
              </span>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/**
 * Inline "Preguntale a Nico" door inside the "Quién hace el trabajo" band.
 * Opens an anchored popover directly below the input so the person and answer stay together.
 */
export function AskNicoInline() {
  const {
    inlineOpen,
    setInlineOpen,
    query,
    setQuery,
    answer,
    notice,
    pctLoaded,
    isDownloading,
    statusText,
    prepare,
    ask,
    handoffToContact,
  } = useAssistant();

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!inlineOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setInlineOpen(false);
    };
    // Popover semantics: a click anywhere outside the door closes the answer.
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setInlineOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [inlineOpen, setInlineOpen]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void ask(query, 'inline');
  };

  return (
    <div ref={containerRef} className="relative" onPointerEnter={prepare}>
      <form onSubmit={onSubmit}>
        <label
          htmlFor="ask-nico-inline-input"
          className="block font-[family-name:var(--font-sans)] text-[15px] font-semibold text-[var(--ink-primary)]"
        >
          ¿Algo que no está en la página? Preguntale a Nico
        </label>

        <div className="relative mt-3 flex gap-2">
          <input
            id="ask-nico-inline-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={prepare}
            autoComplete="off"
            placeholder="¿Trabaja con equipos remotos?"
            className="h-11 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-3 text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          />
          <Button
            type="submit"
            variant="primary"
            size="md"
            iconOnly
            aria-label="Preguntar a Nico"
            onFocus={prepare}
          >
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>

          {/* Anchored response popover directly below the input */}
          {inlineOpen && answer ? (
            <div
              role="region"
              aria-label="Respuesta de Preguntale a Nico"
              data-mode={answer.streaming ? 'streaming' : answer.mode}
              aria-live="polite"
              className="popover-in absolute inset-x-0 top-[calc(100%+8px)] z-30 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-4 shadow-[var(--shadow-float)]"
            >
              <div className="mb-2 flex items-start justify-between gap-3">
                <p className="text-xs font-medium text-[var(--ink-muted)]">{answer.query}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  aria-label="Cerrar respuesta"
                  onClick={() => setInlineOpen(false)}
                  className="-mr-2 -mt-2 shrink-0"
                >
                  <X size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>

              <AnswerBody
                answer={answer}
                notice={notice}
                onPickSuggestion={(s) => {
                  void ask(s, 'inline');
                }}
                onNavigateSource={() => setInlineOpen(false)}
                onHandoff={handoffToContact}
              />
            </div>
          ) : null}
        </div>
      </form>

      <SuggestionRow
        lang="es"
        onPick={(s) => {
          void ask(s, 'inline');
        }}
      />

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className={cn(MONO, 'tabular-nums text-[var(--ink-muted)]')}>{statusText}</p>
        {isDownloading ? (
          <span
            aria-hidden="true"
            className="relative h-[2px] w-16 shrink-0 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--hairline)]"
          >
            <span
              className="absolute inset-y-0 left-0 bg-[var(--accent-fill)] transition-[width] duration-[var(--dur-micro)]"
              style={{ width: `${pctLoaded}%` }}
            />
          </span>
        ) : null}
      </div>
    </div>
  );
}

function SuggestionRow({ lang, onPick }: { lang: Lang; onPick: (s: string) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {SUGGESTIONS[lang].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onPick(s)}
          className="inline-flex min-h-11 cursor-pointer items-center rounded-[var(--radius-xs)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-3 text-xs font-medium text-[var(--ink-secondary)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--accent-ink)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-8"
        >
          {s}
        </button>
      ))}
    </div>
  );
}

function SourceChip({
  href,
  label,
  onNavigate,
  muted = false,
}: {
  href: string;
  label: string;
  onNavigate: () => void;
  muted?: boolean;
}) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      onClick={external ? undefined : onNavigate}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        'inline-flex min-h-11 items-center gap-1 rounded-[var(--radius-xs)] border px-2 py-1 text-xs font-semibold no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-7',
        muted
          ? 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
          : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)] hover:border-[var(--accent-ink)]',
      )}
    >
      <span>{label}</span>
      {external ? <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" /> : null}
    </a>
  );
}
