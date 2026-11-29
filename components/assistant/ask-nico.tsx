'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FormEvent,
} from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowRight, ArrowUp, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { cn } from '@/lib/cn';
import { OFFTOPIC_REPLY, SUGGESTIONS, sectionLabel, type Lang } from '@/lib/assistant/core';
import { useAssistant, type AssistantAnswer } from '@/components/assistant/assistant-context';
import { useLocale } from '@/components/i18n/locale-provider';
import { localizePath, parseLocalePath } from '@/lib/i18n/config';
import { playTick } from '@/lib/sound';

/** Interface copy follows the site language; answers follow the question (see detectLang). */
const UI_COPY = {
  es: {
    name: 'Preguntale a Nico',
    open: 'Abrir Preguntale a Nico, el asistente del sitio',
    close: 'Cerrar Preguntale a Nico',
    beta: 'Beta',
    source: 'Responde con lo que está en esta página, en tu navegador.',
    intro: 'Preguntá por proyectos, stack, trayectoria, disponibilidad o cómo trabaja. En español o inglés.',
    yourQuestion: 'Tu pregunta',
    placeholder: 'Preguntá lo que quieras…',
    send: 'Enviar pregunta',
    suggestions: 'Preguntas sugeridas',
    prev: 'Sugerencias anteriores',
    next: 'Más sugerencias',
    writing: 'Redactando en tu navegador y verificando con las fuentes',
    privacy: 'Nada sale de tu dispositivo',
    handoff: 'Preguntáselo a Nico en persona',
    link: 'o preguntale a Nico',
  },
  en: {
    name: 'Ask Nico',
    open: 'Open Ask Nico, the site assistant',
    close: 'Close Ask Nico',
    beta: 'Beta',
    source: 'Answers from what is on this page, in your browser.',
    intro: 'Ask about projects, stack, background, availability or how he works. In English or Spanish.',
    yourQuestion: 'Your question',
    placeholder: 'Ask anything…',
    send: 'Send question',
    suggestions: 'Suggested questions',
    prev: 'Previous suggestions',
    next: 'More suggestions',
    writing: 'Writing in your browser and checking it against the sources',
    privacy: 'Nothing leaves your device',
    handoff: 'Ask Nico in person',
    link: 'or ask Nico',
  },
};

/** Extra suggestions for the carousel; the first three are the shared SUGGESTIONS. */
const MORE_SUGGESTIONS: Record<Lang, string[]> = {
  es: ['¿Cuántos usuarios tuvo BondiMDP?', '¿Cómo trabaja con IA?', '¿Dónde trabaja hoy?', '¿Qué estudió?'],
  en: ['How many users did BondiMDP have?', 'How does he work with AI?', 'Where does he work today?', 'What did he study?'],
};

const MONO = 'font-[family-name:var(--font-mono)] text-xs font-medium';
const AVATAR = '/contact-profile.jpg';

const noopSubscribe = () => () => {};
/** ⌘K on Apple devices, Ctrl K everywhere else (the shortcut listens to both). */
function useShortcutLabel() {
  return useSyncExternalStore(
    noopSubscribe,
    () => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘K' : 'Ctrl K'),
    () => '⌘K',
  );
}

function Avatar({ size }: { size: 24 | 28 }) {
  return (
    <Image
      src={AVATAR}
      alt=""
      width={size}
      height={size}
      className={cn(
        'shrink-0 rounded-full object-cover',
        size === 24 ? 'h-6 w-6' : 'h-7 w-7',
      )}
    />
  );
}

/** Answer text revealed word by word: blur 5px → 0, 2px rise, staggered (`.stream-word`). */
function StreamText({ text, id }: { text: string; id: number }) {
  const words = text.split(/(\s+)/);
  let index = 0;
  return (
    <p key={id} className="text-[15px] leading-[1.5] text-[var(--ink-primary)]">
      {words.map((part, i) =>
        /^\s+$/.test(part) || part === '' ? (
          part
        ) : (
          <span key={i} className="stream-word" style={{ '--i': Math.min(index++, 40) } as CSSProperties}>
            {part}
          </span>
        ),
      )}
    </p>
  );
}

function SourceChip({ href, label, onNavigate, muted }: { href: string; label: string; onNavigate: () => void; muted: boolean }) {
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

function Conversation({
  answer,
  notice,
  onNavigate,
  onHandoff,
}: {
  answer: AssistantAnswer;
  notice: string | null;
  onNavigate: () => void;
  onHandoff: (q: string) => void;
}) {
  const siteLang = useLocale();
  const t = UI_COPY[siteLang];
  const lang = answer.lang;
  const offtopic = answer.decision.status === 'offtopic' && !answer.streaming;
  const unknown = !answer.streaming && /no lo s[eé]|don.t know/i.test(answer.text);
  const chips =
    answer.decision.status === 'answer' && !answer.streaming
      ? [answer.decision.top, ...answer.decision.related]
          .filter((hit, i, arr) => arr.findIndex((o) => o.entry.section === hit.entry.section) === i)
          .slice(0, 3)
      : [];

  return (
    <div className="flex flex-col gap-3">
      <p className="ml-auto max-w-[85%] rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]">
        {answer.query}
      </p>

      {answer.streaming && !answer.text ? (
        <p className={cn(MONO, 'text-[var(--ink-muted)]')}>{t.writing}</p>
      ) : offtopic ? (
        <StreamText id={answer.id} text={OFFTOPIC_REPLY[lang]} />
      ) : (
        <StreamText id={answer.id} text={answer.text} />
      )}

      {chips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {chips.map((hit, i) => (
            <SourceChip
              key={`${hit.entry.id}-${i}`}
              href={localizePath(hit.entry.href, siteLang)}
              label={sectionLabel(hit.entry.section, siteLang)}
              onNavigate={onNavigate}
              muted={i > 0}
            />
          ))}
        </div>
      ) : null}

      {!answer.streaming ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            variant={offtopic || unknown ? 'primary' : 'link'}
            size="sm"
            onClick={() => onHandoff(answer.query)}
          >
            <span>{t.handoff}</span>
            <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <span className={cn(MONO, 'text-[var(--ink-muted)]')}>{t.privacy}</span>
        </div>
      ) : null}

      {notice ? <p className={cn(MONO, 'text-[var(--accent-ink)]')}>{notice}</p> : null}
    </div>
  );
}

function SuggestionCarousel({ onPick }: { onPick: (s: string) => void }) {
  const locale = useLocale();
  const t = UI_COPY[locale];
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const items = [...SUGGESTIONS[locale], ...MORE_SUGGESTIONS[locale]];

  const update = () => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };

  const page = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="flex items-center gap-2">
      <div
        ref={trackRef}
        onScroll={update}
        role="group"
        aria-label={t.suggestions}
        className="ask-suggestions flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto"
      >
        {items.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="inline-flex min-h-11 shrink-0 snap-start items-center rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] px-3 text-sm font-medium text-[var(--ink-secondary)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-9"
          >
            {s}
          </button>
        ))}
      </div>
      <div className="hidden shrink-0 items-center gap-1 sm:flex">
        <Button variant="ghost" size="sm" iconOnly aria-label={t.prev} disabled={edges.start} onClick={() => page(-1)}>
          <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="sm" iconOnly aria-label={t.next} disabled={edges.end} onClick={() => page(1)}>
          <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

/**
 * Main door: a floating pill bottom right with Nico's photo. The panel grows out of
 * it (transform-origin bottom right) and the pill turns into its round close button.
 * Under 640px the panel is a bottom sheet over a dimmed backdrop.
 * The only floating element on the site; rendered once by DocumentShell.
 */
export function AskNicoDock() {
  const {
    open,
    setOpen,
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
  const locale = useLocale();
  const t = UI_COPY[locale];
  const pathname = usePathname();
  const titleId = useId();
  const pillRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Focus the input on open; give focus back to the pill on close (Escape, ×, backdrop).
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
      wasOpen.current = true;
      return () => window.clearTimeout(id);
    }
    if (wasOpen.current && panelRef.current?.contains(document.activeElement)) {
      pillRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = false;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        pillRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [answer?.id, answer?.text]);

  // The pill steps aside while a control it would cover (`[data-dock-avoid]`: the hero
  // rail with its Pause button, the footer signature bar) sits in the bottom band.
  const [avoid, setAvoid] = useState(false);
  useEffect(() => {
    const targets = [...document.querySelectorAll('[data-dock-avoid]')];
    if (!targets.length || typeof IntersectionObserver === 'undefined') return;
    const visible = new Set<Element>();
    let observer: IntersectionObserver | null = null;
    const observe = () => {
      observer?.disconnect();
      visible.clear();
      const band = 96;
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
          setAvoid(visible.size > 0);
        },
        { rootMargin: `-${Math.max(0, window.innerHeight - band)}px 0px 0px 0px` },
      );
      targets.forEach((el) => observer?.observe(el));
    };
    observe();
    window.addEventListener('resize', observe);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', observe);
    };
  }, [pathname]);

  // Spanish-only course card and print never show the assistant.
  if (parseLocalePath(pathname).path.startsWith('/cursos')) return null;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void ask(query);
  };

  return (
    <div className="no-print">
      <div
        aria-hidden="true"
        data-open={open ? 'true' : 'false'}
        onClick={() => setOpen(false)}
        className="ask-backdrop fixed inset-0 z-[70] bg-[oklch(0.10_0.008_75_/_0.40)] backdrop-blur-xs sm:hidden"
      />

      <div className="pointer-events-none fixed right-4 bottom-4 z-[80] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
        <section
          ref={panelRef}
          id="ask-nico-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          data-open={open ? 'true' : 'false'}
          inert={!open ? true : undefined}
          className="ask-panel pointer-events-auto flex flex-col overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-canvas)] shadow-[var(--shadow-float)] max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:max-h-[85dvh] max-sm:rounded-t-[var(--radius-lg)] max-sm:border-b-0 sm:h-[min(520px,calc(100dvh-120px))] sm:w-[380px] sm:rounded-[var(--radius-lg)]"
        >
          <header className="border-b border-[var(--hairline)] px-4 pt-3 pb-3">
            <div className="flex items-center gap-3">
              <Avatar size={28} />
              <h2 id={titleId} className="truncate text-base font-semibold text-[var(--ink-primary)]">
                {t.name}
              </h2>
              <Chip variant="neutral" shape="tag">
                {t.beta}
              </Chip>
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                aria-label={t.close}
                onClick={() => setOpen(false)}
                className="ml-auto"
              >
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </div>
            <p className="mt-1 text-xs text-[var(--ink-muted)]">{t.source}</p>
          </header>

          <div
            ref={bodyRef}
            aria-live="polite"
            className="min-h-[144px] flex-1 overflow-y-auto overscroll-contain px-4 py-4"
          >
            {answer ? (
              <Conversation
                answer={answer}
                notice={notice}
                onNavigate={() => setOpen(false)}
                onHandoff={handoffToContact}
              />
            ) : (
              <p className="text-[15px] leading-[1.5] text-[var(--ink-secondary)]">{t.intro}</p>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-[var(--hairline)] px-4 pt-3 pb-4">
            <SuggestionCarousel onPick={(s) => void ask(s)} />

            <form onSubmit={onSubmit} className="flex items-center gap-2">
              <label htmlFor="ask-nico-input" className="sr-only">
                {t.yourQuestion}
              </label>
              <input
                ref={inputRef}
                id="ask-nico-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={prepare}
                autoComplete="off"
                enterKeyHint="send"
                placeholder={t.placeholder}
                className="h-11 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-3 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:text-[15px]"
              />
              <Button type="submit" variant="primary" size="md" iconOnly aria-label={t.send} disabled={!query.trim()}>
                <ArrowUp size={16} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </form>

            <div className="flex min-h-4 items-center justify-between gap-3">
              <p className={cn(MONO, 'tabular-nums text-[var(--ink-muted)]')} aria-live="polite">
                {statusText}
              </p>
              {isDownloading ? (
                <span
                  aria-hidden="true"
                  className="relative h-[3px] w-16 shrink-0 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--surface-subtle)]"
                >
                  <span
                    className="absolute inset-y-0 left-0 rounded-[var(--radius-pill)] bg-[var(--accent-fill)] transition-[width] duration-[var(--dur-base)] ease-[var(--ease-out)]"
                    style={{ width: `${pctLoaded}%` }}
                  />
                </span>
              ) : null}
            </div>
          </div>
        </section>

        <button
          ref={pillRef}
          type="button"
          aria-expanded={open}
          aria-controls="ask-nico-panel"
          aria-label={open ? t.close : t.open}
          data-open={open ? 'true' : 'false'}
          data-avoid={avoid && !open ? 'true' : 'false'}
          onPointerEnter={prepare}
          onFocus={prepare}
          onClick={() => {
            playTick();
            prepare();
            setOpen(!open);
          }}
          className="ask-pill pointer-events-auto inline-flex h-12 items-center gap-2 rounded-full bg-[var(--ink-primary)] font-[family-name:var(--font-sans)] text-[15px] font-semibold tracking-[-0.01em] text-[var(--surface-canvas)] shadow-[0_0_0_4px_var(--hairline),var(--shadow-float)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)] max-sm:data-[open=true]:hidden"
        >
          <span className="ask-pill-icon grid h-7 w-7 shrink-0 place-items-center">
            <span className="ask-pill-avatar col-start-1 row-start-1">
              <Avatar size={28} />
            </span>
            <X size={20} strokeWidth={1.75} aria-hidden="true" className="ask-pill-close col-start-1 row-start-1" />
          </span>
          <span className="ask-pill-label whitespace-nowrap">{t.name}</span>
        </button>
      </div>
    </div>
  );
}

/** Header door from `lg`: same panel, labelled with the keyboard shortcut. */
export function AskNicoHeaderPill({ className }: { className?: string }) {
  const { open, setOpen, prepare } = useAssistant();
  const t = UI_COPY[useLocale()];
  const shortcut = useShortcutLabel();
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-label={`${t.name} (${shortcut})`}
      aria-expanded={open}
      aria-controls="ask-nico-panel"
      onPointerEnter={prepare}
      onFocus={prepare}
      onClick={() => {
        prepare();
        setOpen(!open);
      }}
      className={cn('pl-2', className)}
    >
      <Avatar size={24} />
      {/* 1024–1279: avatar + shortcut only, so the header never squeezes the wordmark. */}
      <span className="hidden xl:inline">{t.name}</span>
      <kbd className={cn(MONO, 'text-[var(--ink-muted)]')}>{shortcut}</kbd>
    </Button>
  );
}

/** Small text door ("o preguntale a Nico") for the #quien strip. */
export function AskNicoLink() {
  const { setOpen, prepare } = useAssistant();
  const t = UI_COPY[useLocale()];
  return (
    <Button
      variant="link"
      size="sm"
      onPointerEnter={prepare}
      onFocus={prepare}
      onClick={() => {
        prepare();
        setOpen(true);
      }}
      aria-controls="ask-nico-panel"
    >
      <span>{t.link}</span>
      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
    </Button>
  );
}
