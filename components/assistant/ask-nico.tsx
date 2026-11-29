'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { useTheme } from 'next-themes';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Boxes,
  Check,
  Clock,
  Copy,
  CornerDownLeft,
  FileText,
  FolderKanban,
  Languages,
  Layers,
  Mail,
  MessageCircleQuestion,
  Milestone,
  Moon,
  SquarePen,
  Sun,
  User,
  UserRound,
  Workflow,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/ui/brand-mark';
import { LinkedInIcon, XIcon } from '@/components/icons';
import { cn } from '@/lib/cn';
import { OFFTOPIC_REPLY, SUGGESTIONS, sectionLabel } from '@/lib/assistant/core';
import { useAssistant, type AssistantAnswer } from '@/components/assistant/assistant-context';
import { useLocale } from '@/components/i18n/locale-provider';
import { useSwitchLocale } from '@/components/ui/locale-switch';
import { LOCALE_NAME, localizePath, otherLocale, parseLocalePath } from '@/lib/i18n/config';
import { playTick } from '@/lib/sound';

const LINKEDIN_URL = 'https://www.linkedin.com/in/dotfn/';
const X_URL = 'https://x.com/dotfn_';
const EMAIL = 'dotfn.contact@gmail.com';
const AVATAR = '/contact-profile.jpg';
const MONO = 'font-[family-name:var(--font-mono)] text-xs font-medium';

/** Interface copy follows the site language; answers follow the question (see detectLang). */
const UI_COPY = {
  es: {
    name: 'Preguntale a Nico',
    title: 'Preguntale a Nico o buscá en el sitio',
    placeholder: 'Preguntale a Nico o buscá…',
    open: 'Abrir Preguntale a Nico, el asistente del sitio',
    close: 'Cerrar',
    commands: 'Comandos',
    chat: 'Conversación',
    newChat: 'Nueva conversación',
    groups: { start: 'Empezar', goto: 'Ir a', tools: 'Herramientas', ask: 'Preguntar', faq: 'Preguntas frecuentes' },
    askItem: (q: string) => `Preguntarle a Nico: “${q}”`,
    answersHere: 'Responde acá',
    empty: 'Nada coincide. Enter para preguntarle a Nico.',
    intro:
      'Preguntá por proyectos, stack, trayectoria, disponibilidad o cómo trabaja. Responde con lo que está en este sitio, en tu navegador.',
    writing: 'Redactando en tu navegador y verificando con las fuentes',
    handoff: 'Preguntáselo a Nico en persona',
    copied: 'Email copiado',
    move: 'Mover',
    run: 'Ejecutar',
    ask: 'Preguntar',
    you: 'Vos',
    link: 'o preguntale a Nico',
    cmd: {
      linkedin: 'Hablemos por LinkedIn',
      x: 'Mandame un DM en X',
      trabajo: 'Trabajo',
      stack: 'Stack',
      trayectoria: 'Trayectoria',
      proceso: 'Proceso',
      quien: 'Quién hace el trabajo',
      contacto: 'Contacto',
      proyectos: 'Proyectos',
      cv: 'CV',
      about: 'Sobre mí',
      timezone: 'Comparar horarios',
      email: 'Copiar email',
      language: (name: string) => `Cambiar idioma · ${name}`,
      dark: 'Modo oscuro',
      light: 'Modo claro',
    },
  },
  en: {
    name: 'Ask Nico',
    title: 'Ask Nico or search the site',
    placeholder: 'Ask Nico anything, or search…',
    open: 'Open Ask Nico, the site assistant',
    close: 'Close',
    commands: 'Commands',
    chat: 'Conversation',
    newChat: 'New conversation',
    groups: { start: 'Start', goto: 'Go to', tools: 'Tools', ask: 'Ask', faq: 'Common questions' },
    askItem: (q: string) => `Ask Nico: “${q}”`,
    answersHere: 'Answers here',
    empty: 'Nothing matches. Press Enter to ask Nico.',
    intro:
      'Ask about projects, stack, background, availability or how he works. Answers come from this site, in your browser.',
    writing: 'Writing in your browser and checking it against the sources',
    handoff: 'Ask Nico in person',
    copied: 'Email copied',
    move: 'Move',
    run: 'Run',
    ask: 'Ask',
    you: 'You',
    link: 'or ask Nico',
    cmd: {
      linkedin: "Let's talk on LinkedIn",
      x: 'DM me on X',
      trabajo: 'Work',
      stack: 'Stack',
      trayectoria: 'Journey',
      proceso: 'Process',
      quien: 'Who does the work',
      contacto: 'Contact',
      proyectos: 'Projects',
      cv: 'CV',
      about: 'About',
      timezone: 'Compare time zones',
      email: 'Copy email',
      language: (name: string) => `Switch language · ${name}`,
      dark: 'Dark mode',
      light: 'Light mode',
    },
  },
};

/** Extra keywords (both languages) so "work", "trabajo" or "pdf" find the same command. */
const KEYWORDS: Record<string, string> = {
  linkedin: 'linkedin contacto contact hablar talk hire contratar empezar start',
  x: 'x twitter dm mensaje message',
  trabajo: 'trabajo work proyectos projects portfolio casos cases',
  stack: 'stack tecnologias technologies herramientas tools',
  trayectoria: 'trayectoria journey experiencia experience carrera career timeline',
  proceso: 'proceso process metodo method dias days',
  quien: 'quien who nico persona person',
  contacto: 'contacto contact email mail escribir write',
  proyectos: 'proyectos projects indice index casos cases',
  cv: 'cv curriculum resume pdf experiencia experience',
  about: 'sobre mi about bio biografia',
  timezone: 'horarios time zone zona horaria hora overlap solapamiento',
  email: 'email mail correo copiar copy',
  language: 'idioma language english espanol spanish ingles',
  theme: 'tema theme oscuro dark claro light modo mode',
};

type Icon = ComponentType<{ size?: number; strokeWidth?: number; className?: string; 'aria-hidden'?: boolean | 'true' }>;

interface Command {
  id: string;
  group: 'start' | 'goto' | 'tools' | 'ask' | 'faq';
  label: string;
  icon: Icon;
  hint?: string;
  external?: boolean;
  run: () => void;
}

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[¿?¡!.,:;“”"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** A question mark, an interrogative opener or four words or more reads as a question. */
function looksLikeQuestion(text: string) {
  const t = text.trim();
  if (/[?¿]/.test(t)) return true;
  if (/^(que|qué|quien|quién|como|cómo|donde|dónde|cuando|cuándo|cuanto|cuánto|cuantos|cuántos|cual|cuál|por que|por qué|what|who|how|where|when|which|why|is|does|do|can|did|has|tiene|hace|usa|trabaja)\b/i.test(t)) {
    return true;
  }
  return t.split(/\s+/).length >= 4;
}

function matches(command: Command, words: string[]) {
  const hay = normalize(`${command.label} ${KEYWORDS[command.id] ?? ''}`);
  return words.every((w) => hay.includes(w));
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

function Avatar({ size }: { size: 24 | 28 }) {
  return (
    <Image
      src={AVATAR}
      alt=""
      width={size}
      height={size}
      className={cn('shrink-0 rounded-full object-cover', size === 24 ? 'h-6 w-6' : 'h-7 w-7')}
    />
  );
}

function Kbd({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <kbd
      aria-label={label}
      className="inline-flex h-6 min-w-6 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-1 font-[family-name:var(--font-sans)] text-xs font-semibold text-[var(--ink-secondary)]"
    >
      {children}
    </kbd>
  );
}

/** Answers already revealed once; reopening the palette never replays an old answer. */
const revealed = new Set<number>();

/** Answer text revealed word by word: blur 5px → 0, 2px rise, staggered (`.stream-word`). */
function StreamText({ text, animate }: { text: string; animate: boolean }) {
  if (!animate) return <p className="text-[15px] leading-[1.5] text-[var(--ink-primary)]">{text}</p>;
  const parts = text.split(/(\s+)/);
  let index = 0;
  return (
    <p className="text-[15px] leading-[1.5] text-[var(--ink-primary)]">
      {parts.map((part, i) =>
        /^\s*$/.test(part) ? (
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

function Turn({
  message,
  latest,
  onNavigate,
  onHandoff,
}: {
  message: AssistantAnswer;
  latest: boolean;
  onNavigate: () => void;
  onHandoff: (q: string) => void;
}) {
  const siteLang = useLocale();
  const t = UI_COPY[siteLang];
  const offtopic = message.decision.status === 'offtopic' && !message.streaming;
  const unknown = !message.streaming && /no lo s[eé]|don.t know/i.test(message.text);
  const [animate] = useState(() => !revealed.has(message.id));
  useEffect(() => {
    if (!message.streaming) revealed.add(message.id);
  }, [message.id, message.streaming]);
  const chips =
    message.decision.status === 'answer' && !message.streaming
      ? [message.decision.top, ...message.decision.related]
          .filter((hit, i, arr) => arr.findIndex((o) => o.entry.section === hit.entry.section) === i)
          .slice(0, 3)
      : [];

  return (
    <li className="flex flex-col gap-3">
      <p className="ml-auto max-w-[85%] rounded-[var(--radius-sm)] bg-[var(--surface-subtle)] px-3 py-2 text-sm text-[var(--ink-primary)]">
        <span className="sr-only">{t.you}: </span>
        {message.query}
      </p>
      <div className="flex items-start gap-3">
        <Avatar size={24} />
        <div className="min-w-0 flex-1 space-y-3">
          <span className="sr-only">Nico: </span>
          {message.streaming && !message.text ? (
            <p className={cn(MONO, 'pt-1 text-[var(--ink-muted)]')}>{t.writing}</p>
          ) : (
            <StreamText animate={animate} text={offtopic ? OFFTOPIC_REPLY[message.lang] : message.text} />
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
          {latest && !message.streaming ? (
            <Button variant={offtopic || unknown ? 'primary' : 'link'} size="sm" onClick={() => onHandoff(message.query)}>
              <span>{t.handoff}</span>
              <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>
    </li>
  );
}

/**
 * ⌘K palette: one input to ask Nico or search the site (akila pattern, dotfn tokens).
 * Commands view lists Start / Go to / Tools and filters live; anything that reads like a
 * question, or matches nothing, becomes "Ask Nico: “…”". The conversation keeps every
 * turn (sessionStorage) in its own tab. Modal dialog on desktop, bottom sheet under 640px.
 */
export function AskNicoPalette() {
  const {
    open,
    setOpen,
    view,
    setView,
    query,
    setQuery,
    messages,
    clearConversation,
    notice,
    statusText,
    isDownloading,
    pctLoaded,
    ask,
    handoffToContact,
  } = useAssistant();
  const locale = useLocale();
  const t = UI_COPY[locale];
  const router = useRouter();
  const pathname = usePathname();
  const switchLocale = useSwitchLocale();
  const { resolvedTheme, setTheme } = useTheme();
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isHome = parseLocalePath(pathname).path === '/';
  const trimmed = query.trim();

  const commands = useMemo<Command[]>(() => {
    const close = () => setOpen(false);
    const goTo = (path: string) => {
      close();
      const [route, hash] = path.split('#');
      if (hash && isHome && route === '/') {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.setTimeout(
          () => document.getElementById(hash)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }),
          80,
        );
        history.replaceState(null, '', `#${hash}`);
        return;
      }
      router.push(localizePath(path, locale));
    };
    const openExternal = (url: string) => {
      close();
      window.open(url, '_blank', 'noopener,noreferrer');
    };
    const c = t.cmd;
    const other = otherLocale(locale);
    const dark = resolvedTheme === 'dark';
    return [
      { id: 'linkedin', group: 'start', label: c.linkedin, icon: LinkedInIcon as Icon, external: true, run: () => openExternal(LINKEDIN_URL) },
      { id: 'x', group: 'start', label: c.x, icon: XIcon as Icon, external: true, run: () => openExternal(X_URL) },
      { id: 'trabajo', group: 'goto', label: c.trabajo, icon: Layers, run: () => goTo('/#trabajo') },
      { id: 'stack', group: 'goto', label: c.stack, icon: Boxes, run: () => goTo('/#stack') },
      { id: 'trayectoria', group: 'goto', label: c.trayectoria, icon: Milestone, run: () => goTo('/#trayectoria') },
      { id: 'proceso', group: 'goto', label: c.proceso, icon: Workflow, run: () => goTo('/#proceso') },
      { id: 'quien', group: 'goto', label: c.quien, icon: UserRound, run: () => goTo('/#quien') },
      { id: 'contacto', group: 'goto', label: c.contacto, icon: Mail, run: () => goTo('/#contacto') },
      { id: 'proyectos', group: 'goto', label: c.proyectos, icon: FolderKanban, run: () => goTo('/proyectos') },
      { id: 'cv', group: 'goto', label: c.cv, icon: FileText, run: () => goTo('/cv') },
      { id: 'about', group: 'goto', label: c.about, icon: User, run: () => goTo('/about') },
      {
        id: 'timezone',
        group: 'tools',
        label: c.timezone,
        icon: Clock,
        run: () => {
          if (!isHome) {
            goTo('/#horarios');
            return;
          }
          close();
          window.dispatchEvent(new CustomEvent('dotfn:open-timezone'));
          window.setTimeout(() => document.getElementById('horarios')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
        },
      },
      {
        id: 'email',
        group: 'tools',
        label: copied ? t.copied : c.email,
        icon: copied ? Check : Copy,
        hint: EMAIL,
        run: () => {
          void navigator.clipboard?.writeText(EMAIL).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          });
        },
      },
      {
        id: 'language',
        group: 'tools',
        label: c.language(LOCALE_NAME[other]),
        icon: Languages,
        run: () => {
          close();
          switchLocale(other);
        },
      },
      { id: 'theme', group: 'tools', label: dark ? c.light : c.dark, icon: dark ? Sun : Moon, run: () => setTheme(dark ? 'light' : 'dark') },
    ];
  }, [t, locale, resolvedTheme, copied, isHome, router, setOpen, setTheme, switchLocale]);

  // What the list shows, in order. Commands view: grouped commands (filtered while typing)
  // plus the "Ask Nico" row. Chat view without a conversation: common questions.
  const items = useMemo<Command[]>(() => {
    if (view === 'chat') {
      if (messages.length || trimmed) return [];
      return SUGGESTIONS[locale].map((q, i) => ({
        id: `faq-${i}`,
        group: 'faq' as const,
        label: q,
        icon: MessageCircleQuestion,
        run: () => void ask(q),
      }));
    }
    if (!trimmed) return commands;
    const askRow: Command = {
      id: 'ask',
      group: 'ask',
      label: t.askItem(trimmed),
      icon: MessageCircleQuestion,
      hint: t.answersHere,
      run: () => void ask(trimmed),
    };
    const words = normalize(trimmed).split(' ').filter(Boolean);
    const found = commands.filter((c) => matches(c, words));
    return looksLikeQuestion(trimmed) || !found.length ? [askRow, ...found] : [...found, askRow];
  }, [view, trimmed, commands, messages.length, locale, t, ask]);

  // Reset the highlight whenever the list changes.
  const listKey = `${view}|${trimmed}|${items.length}`;
  const [lastKey, setLastKey] = useState(listKey);
  if (lastKey !== listKey) {
    setLastKey(listKey);
    setActive(0);
  }

  // Follow the latest answer.
  useEffect(() => {
    if (view !== 'chat' || !open) return;
    const id = window.setTimeout(() => {
      const el = scrollRef.current;
      if (el) el.scrollTo({ top: el.scrollHeight });
    }, 0);
    return () => window.clearTimeout(id);
  }, [view, messages, open]);

  useEffect(() => {
    document.getElementById(`palette-item-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (item: Command) => {
    playTick();
    item.run();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && items.length) {
      event.preventDefault();
      setActive((i) => (i + 1) % items.length);
    } else if (event.key === 'ArrowUp' && items.length) {
      event.preventDefault();
      setActive((i) => (i - 1 + items.length) % items.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (view === 'chat' && trimmed) {
        void ask(trimmed);
        return;
      }
      const item = items[active];
      if (item) run(item);
      else if (trimmed) void ask(trimmed);
    }
  };

  const order: Array<Command['group']> =
    items[0]?.group === 'ask' ? ['ask', 'faq', 'start', 'goto', 'tools'] : ['faq', 'start', 'goto', 'tools', 'ask'];
  const grouped = order
    .map((g) => ({ g, list: items.map((item, index) => ({ item, index })).filter(({ item }) => item.group === g) }))
    .filter(({ list }) => list.length);

  const tabClass = (on: boolean) =>
    cn(
      'inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] px-3 text-sm font-semibold transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-9',
      on ? 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
    );

  const showConversation = view === 'chat' && messages.length > 0;

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="palette-overlay fixed inset-0 z-[90] bg-[oklch(0.10_0.008_75_/_0.45)] backdrop-blur-[6px]" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="palette fixed inset-x-0 z-[91] mx-auto flex max-h-[min(640px,calc(100dvh-32px))] w-[min(580px,calc(100vw-32px))] flex-col overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-2 shadow-[var(--shadow-float)] max-sm:bottom-0 max-sm:max-h-[88dvh] max-sm:w-full max-sm:rounded-t-[var(--radius-lg)] max-sm:border-b-0 sm:top-[16dvh] sm:rounded-[var(--radius-lg)]"
        >
          <Dialog.Title className="sr-only">{t.title}</Dialog.Title>

          {/* One input to ask or search, with the wordmark and esc inside, like the reference.
              The input itself is the field (WCAG 1.4.11: its own 3:1 boundary). */}
          <div className="relative h-12 shrink-0 text-[var(--ink-primary)]">
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
              <BrandMark size="sm" />
            </span>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onKeyDown}
              role="combobox"
              aria-expanded={items.length > 0}
              aria-controls="palette-list"
              aria-activedescendant={items.length ? `palette-item-${active}` : undefined}
              aria-label={t.placeholder}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint={view === 'chat' ? 'send' : 'go'}
              placeholder={t.placeholder}
              className="h-full w-full rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-subtle)] pr-16 pl-14 text-base text-[var(--ink-primary)] transition-[border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] placeholder:text-[var(--ink-muted)] focus:border-[var(--focus-ring)] focus-visible:outline-none"
            />
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label={t.close}
                className="absolute inset-y-0 right-1 my-auto inline-flex h-11 min-w-11 items-center justify-center rounded-[var(--radius-xs)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <Kbd>esc</Kbd>
              </button>
            </Dialog.Close>
          </div>

          {/* Commands and the conversation live side by side: switching never loses the chat. */}
          <div className="mt-2 flex shrink-0 items-center gap-1 px-1" role="tablist" aria-label={t.title}>
            <button type="button" role="tab" aria-selected={view === 'commands'} className={tabClass(view === 'commands')} onClick={() => setView('commands')}>
              {t.commands}
            </button>
            <button type="button" role="tab" aria-selected={view === 'chat'} className={tabClass(view === 'chat')} onClick={() => setView('chat')}>
              <Avatar size={24} />
              <span>{t.chat}</span>
              {messages.length ? <span className={cn(MONO, 'tabular-nums text-[var(--ink-muted)]')}>{messages.length}</span> : null}
            </button>
            {messages.length ? (
              <Button variant="ghost" size="sm" className="ml-auto max-sm:min-w-11" onClick={clearConversation}>
                <SquarePen size={16} strokeWidth={1.75} aria-hidden="true" />
                <span className="max-sm:sr-only">{t.newChat}</span>
              </Button>
            ) : null}
          </div>

          <div ref={scrollRef} className="mt-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1" aria-live="polite">
            {showConversation ? (
              <ol className="flex flex-col gap-6 px-2 pt-2 pb-4" aria-label={t.chat}>
                {messages.map((m, i) => (
                  <Turn
                    key={m.id}
                    message={m}
                    latest={i === messages.length - 1}
                    onNavigate={() => setOpen(false)}
                    onHandoff={handoffToContact}
                  />
                ))}
                {notice ? <li className={cn(MONO, 'text-[var(--accent-ink)]')}>{notice}</li> : null}
              </ol>
            ) : (
              <>
                {view === 'chat' ? <p className="px-3 pt-2 pb-1 text-sm leading-relaxed text-[var(--ink-secondary)]">{t.intro}</p> : null}
                <div id="palette-list" role="listbox" aria-label={t.title} className="pb-2">
                  {grouped.map(({ g, list }) => (
                    <div key={g} role="group" aria-labelledby={`palette-group-${g}`} className="pt-2">
                      <p id={`palette-group-${g}`} className="px-3 pb-1 text-xs font-medium text-[var(--ink-muted)]">
                        {t.groups[g]}
                      </p>
                      {list.map(({ item, index }) => {
                        const Glyph = item.icon;
                        const on = index === active;
                        return (
                          <div
                            key={item.id}
                            id={`palette-item-${index}`}
                            role="option"
                            aria-selected={on}
                            onMouseMove={() => setActive(index)}
                            onClick={() => run(item)}
                            className={cn(
                              'flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-sm)] px-3 text-[15px] lg:min-h-10',
                              on ? 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]',
                            )}
                          >
                            <Glyph size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {item.hint ? <span className="shrink-0 text-xs text-[var(--ink-muted)] max-sm:hidden">{item.hint}</span> : null}
                            {item.external ? (
                              <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-[var(--ink-muted)]" />
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                  {view === 'commands' && !grouped.length && trimmed ? (
                    <p className="px-3 py-4 text-sm text-[var(--ink-muted)]">{t.empty}</p>
                  ) : null}
                </div>
              </>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--hairline)] px-2 pt-2">
            <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] max-sm:hidden">
              <Kbd label="↑">
                <ArrowUp size={14} strokeWidth={1.75} aria-hidden="true" />
              </Kbd>
              <Kbd label="↓">
                <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true" />
              </Kbd>
              <span className="ml-1">{t.move}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] max-sm:hidden">
              <Kbd label="Enter">
                <CornerDownLeft size={14} strokeWidth={1.75} aria-hidden="true" />
              </Kbd>
              <span className="ml-1">{view === 'chat' ? t.ask : t.run}</span>
            </span>
            <span className="inline-flex min-w-0 items-center gap-2">
              <span className={cn(MONO, 'truncate tabular-nums text-[var(--ink-muted)]')}>{statusText}</span>
              {isDownloading ? (
                <span aria-hidden="true" className="relative h-[3px] w-12 shrink-0 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--surface-subtle)]">
                  <span className="absolute inset-y-0 left-0 rounded-[var(--radius-pill)] bg-[var(--accent-fill)]" style={{ width: `${pctLoaded}%` }} />
                </span>
              ) : null}
            </span>
            <span className="ml-auto text-[var(--ink-muted)]">
              <BrandMark size="sm" />
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/**
 * Main door: a floating pill bottom right with Nico's photo; it opens the palette
 * straight into the conversation. The only floating element on the site, rendered once
 * by DocumentShell together with the palette.
 */
export function AskNicoDock() {
  const { open, openPalette, prepare } = useAssistant();
  const t = UI_COPY[useLocale()];
  const pathname = usePathname();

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
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
          setAvoid(visible.size > 0);
        },
        { rootMargin: `-${Math.max(0, window.innerHeight - 96)}px 0px 0px 0px` },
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

  // The Spanish-only course card never shows the assistant door.
  const hidden = parseLocalePath(pathname).path.startsWith('/cursos');

  return (
    <>
      <AskNicoPalette />
      {hidden ? null : (
        <div className="no-print pointer-events-none fixed right-4 bottom-4 z-[80] sm:right-6 sm:bottom-6">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label={t.open}
            data-avoid={avoid && !open ? 'true' : 'false'}
            onPointerEnter={prepare}
            onFocus={prepare}
            onClick={() => {
              playTick();
              openPalette('chat');
            }}
            className="ask-pill pointer-events-auto inline-flex h-12 items-center rounded-full bg-[var(--ink-primary)] font-[family-name:var(--font-sans)] text-[15px] font-semibold tracking-[-0.01em] text-[var(--surface-canvas)] shadow-[0_0_0_4px_var(--hairline),var(--shadow-float)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)]"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center">
              <Avatar size={28} />
            </span>
            <span className="ml-2 whitespace-nowrap">{t.name}</span>
          </button>
        </div>
      )}
    </>
  );
}

/** Header door from `lg`: opens the palette on the commands, labelled with the shortcut. */
export function AskNicoHeaderPill({ className }: { className?: string }) {
  const { open, openPalette, setOpen, prepare } = useAssistant();
  const t = UI_COPY[useLocale()];
  const shortcut = useShortcutLabel();
  return (
    <Button
      variant="secondary"
      size="sm"
      aria-label={`${t.name} (${shortcut})`}
      aria-haspopup="dialog"
      aria-expanded={open}
      onPointerEnter={prepare}
      onFocus={prepare}
      onClick={() => (open ? setOpen(false) : openPalette('commands'))}
      className={cn('pl-2', className)}
    >
      <Avatar size={24} />
      {/* 1024–1279: avatar + shortcut only, so the header never squeezes the wordmark. */}
      <span className="hidden xl:inline">{t.name}</span>
      <kbd className={cn(MONO, 'text-[var(--ink-muted)]')}>{shortcut}</kbd>
    </Button>
  );
}

/** Small text door ("o preguntale a Nico") for the #quien strip: opens the conversation. */
export function AskNicoLink() {
  const { openPalette, prepare } = useAssistant();
  const t = UI_COPY[useLocale()];
  return (
    <Button variant="link" size="sm" aria-haspopup="dialog" onPointerEnter={prepare} onFocus={prepare} onClick={() => openPalette('chat')}>
      <span>{t.link}</span>
      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
    </Button>
  );
}
