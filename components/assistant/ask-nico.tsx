'use client';

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ComponentType,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, m, type Variants } from 'motion/react';
import { useTheme } from '@/components/theme-provider';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Boxes,
  Check,
  Clock,
  CloudOff,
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
  RotateCw,
  Search,
  SquarePen,
  Sun,
  Hourglass,
  User,
  UserRound,
  WifiOff,
  Workflow,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/ui/brand-mark';
import { Chip } from '@/components/ui/chip';
import { LinkedInIcon, XIcon } from '@/components/icons';
import { cn } from '@/lib/cn';
import {
  OFFTOPIC_REPLY,
  SUGGESTIONS,
  detectSmallTalk,
  sectionLabel,
  type FailureReason,
  type FallbackReason,
  type Lang,
  type Source,
} from '@/lib/assistant/core';
import { useAssistant, type AssistantAnswer } from '@/components/assistant/assistant-context';
import { useLocale } from '@/components/i18n/locale-provider';
import { useSwitchLocale } from '@/components/ui/locale-switch';
import { LOCALE_NAME, localizePath, otherLocale, parseLocalePath } from '@/lib/i18n/config';
import { playTick } from '@/lib/sound';
import { MOTION_DUR, MOTION_EASE } from '@/lib/motion';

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
      'Preguntá por proyectos, stack, trayectoria, disponibilidad o cómo trabaja. Responde una IA con lo que está en este sitio.',
    writing: 'Escribiendo la respuesta',
    handoff: 'Preguntáselo a Nico en persona',
    copied: 'Email copiado',
    move: 'Mover',
    run: 'Ejecutar',
    ask: 'Preguntar',
    you: 'Vos',
    link: 'o preguntale a Nico',
    closePanel: 'Cerrar Preguntale a Nico',
    beta: 'Beta',
    source: 'Respuestas generadas con IA a partir del brief de Nico.',
    panelIntro: 'Preguntá por proyectos, stack, trayectoria, disponibilidad o cómo trabaja. En español o inglés.',
    yourQuestion: 'Tu pregunta',
    panelPlaceholder: 'Preguntá lo que quieras…',
    send: 'Enviar pregunta',
    suggestions: 'Preguntas sugeridas',
    retrying: 'Reintentando',
    retry: 'Reintentar',
    retryIn: (s: number) => `Reintentar en ${s} s`,
    fullAnswer: 'Probar la respuesta completa',
    shortNote: 'Respuesta corta del brief de Nico',
    generalLead: 'No tengo el detalle exacto ahora, pero esto te puede servir:',
    seeCv: 'Ver CV',
    contact: 'Contacto',
    latest: 'Ir al último mensaje',
    failure: {
      offline: {
        title: 'Sin conexión',
        body: 'Parece que se cortó internet. Apenas vuelva, la pregunta sale sola.',
      },
      timeout: {
        title: 'Tardó demasiado',
        body: 'La respuesta no llegó a tiempo. Probá de nuevo: suele salir al segundo intento.',
      },
      busy: {
        title: 'El asistente no está disponible',
        body: 'No pude armar la respuesta ahora. Probá en un rato, o mirá el CV mientras tanto.',
      },
      ratelimit: {
        title: 'Muchas preguntas seguidas',
        body: 'Dame unos segundos y probá de nuevo.',
      },
    },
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
      'Ask about projects, stack, background, availability or how he works. An AI answers with what is on this site.',
    writing: 'Writing the answer',
    handoff: 'Ask Nico in person',
    copied: 'Email copied',
    move: 'Move',
    run: 'Run',
    ask: 'Ask',
    you: 'You',
    link: 'or ask Nico',
    closePanel: 'Close Ask Nico',
    beta: 'Beta',
    source: "AI-generated answers based on Nico's brief.",
    panelIntro: 'Ask about projects, stack, background, availability or how he works. In English or Spanish.',
    yourQuestion: 'Your question',
    panelPlaceholder: 'Ask anything…',
    send: 'Send question',
    suggestions: 'Suggested questions',
    retrying: 'Retrying',
    retry: 'Retry',
    retryIn: (s: number) => `Retry in ${s} s`,
    fullAnswer: 'Try the full answer',
    shortNote: "Short answer from Nico's brief",
    generalLead: "I don't have the exact detail right now, but this may help:",
    seeCv: 'See CV',
    contact: 'Contact',
    latest: 'Jump to the latest message',
    failure: {
      offline: {
        title: 'No connection',
        body: "Looks like you're offline. I'll send the question again as soon as you're back.",
      },
      timeout: {
        title: 'That took too long',
        body: "The answer didn't arrive in time. Try again: it usually works on the second go.",
      },
      busy: {
        title: "The assistant isn't available",
        body: "I couldn't put the answer together right now. Try again later, or check the CV meanwhile.",
      },
      ratelimit: {
        title: 'Lots of questions in a row',
        body: 'Give it a few seconds and try again.',
      },
    },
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

/**
 * A question mark, an interrogative opener, small talk ("hola", "hi", "gracias") or four
 * words or more reads as something to ask, so ↵ asks instead of running a command that
 * happens to contain the letters ("hi" is inside "hire").
 */
function looksLikeQuestion(text: string) {
  const t = text.trim();
  if (/[?¿]/.test(t) || detectSmallTalk(t)) return true;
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

function Avatar({ size }: { size: 20 | 24 | 28 }) {
  return (
    <Image
      src={AVATAR}
      alt=""
      width={size}
      height={size}
      className={cn(
        'shrink-0 rounded-full object-cover',
        size === 20 ? 'h-5 w-5' : size === 24 ? 'h-6 w-6' : 'h-7 w-7',
      )}
    />
  );
}

function Kbd({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <kbd
      aria-label={label}
      className="inline-flex h-6 min-w-6 items-center justify-center rounded-[6px] border border-[var(--hairline)] bg-[var(--input-recess-kbd-bg)] px-1.5 font-[family-name:var(--font-mono)] text-xs font-medium leading-none text-[var(--ink-muted)]"
    >
      {children}
    </kbd>
  );
}

/** Answers already revealed once; reopening the palette never replays an old answer. */
const revealed = new Set<number>();

/** Answer text revealed word by word: blur 5px → 0, 2px rise, staggered (`.stream-word`). */
function StreamText({ text, animate, streaming = false }: { text: string; animate: boolean; streaming?: boolean }) {
  if (!animate) return <p className="text-[15px] leading-[1.5] text-[var(--ink-primary)]">{text}</p>;
  const parts = text.split(/(\s+)/);
  let index = 0;
  return (
    <p className="text-[15px] leading-[1.5] text-[var(--ink-primary)]">
      {parts.map((part, i) =>
        /^\s*$/.test(part) ? (
          part
        ) : (
          <span key={i} className="stream-word" style={{ '--i': streaming ? 0 : Math.min(index++, 40) } as CSSProperties}>
            {part}
          </span>
        ),
      )}
    </p>
  );
}

function SourceChip({ href, label, onNavigate, muted }: { href: string; label: string; onNavigate: () => void; muted: boolean }) {
  const external = href.startsWith('http');
  // Internal sources are client navigations (<Link>): no full reload, same page transition.
  const Anchor = external ? 'a' : Link;
  return (
    <Anchor
      href={href}
      onClick={external ? undefined : onNavigate}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-7',
        muted
          ? 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
          : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)] hover:border-[var(--accent-ink)]',
      )}
    >
      <span>{label}</span>
      {external ? <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" /> : null}
    </Anchor>
  );
}

/** Follow-up buttons under small talk and clarifications: each one asks a full question. */
function AskButtons({ questions, onAsk, label }: { questions: string[]; onAsk: (q: string) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      {questions.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => {
            playTick();
            onAsk(q);
          }}
          className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-control)] bg-[var(--surface-raised)] px-4 text-left text-sm font-medium text-[var(--ink-primary)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-9"
        >
          {q}
        </button>
      ))}
    </div>
  );
}

/** Three dots breathing in sequence, next to a short label ("Escribiendo", "Reintentando"). */
function TypingIndicator({ label }: { label: string }) {
  return (
    <p className="flex h-[22px] items-center gap-2 text-[var(--ink-muted)]" role="status">
      <span className="ask-typing" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className={MONO}>{label}</span>
    </p>
  );
}

/** Quiet links to the CV and contact, shared by the fallback note and the error states. */
function EscapeLinks({ onNavigate, exclude = [] }: { onNavigate: () => void; exclude?: string[] }) {
  const locale = useLocale();
  const t = UI_COPY[locale];
  // A source chip already pointing at the CV or contact is not repeated.
  const links = [
    { href: localizePath('/cv', locale), label: t.seeCv },
    { href: localizePath('/contact', locale), label: t.contact },
  ].filter((link) => !exclude.includes(link.href));
  return (
    <>
      {links.map((link) => (
        <SourceChip key={link.href} href={link.href} label={link.label} onNavigate={onNavigate} muted />
      ))}
    </>
  );
}

/**
 * Under an answer from qa.json while the model is unavailable: says so quietly, offers the
 * full answer again when that can help, and the CV and contact.
 */
function ShortAnswerNote({
  reason,
  sources,
  latest,
  onRetry,
  onNavigate,
}: {
  reason: FallbackReason;
  sources: Source[];
  latest: boolean;
  onRetry: () => void;
  onNavigate: () => void;
}) {
  const locale = useLocale();
  const t = UI_COPY[locale];
  const chips = sources.slice(0, 1).map((source) => ({
    ...source,
    href: localizePath(source.href, locale),
  }));
  return (
    <div className="space-y-2.5">
      <p className={cn(MONO, 'flex items-center gap-1.5 text-[var(--ink-muted)]')}>
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--border-strong)]" />
        {t.shortNote}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {chips.map((source) => (
          <SourceChip
            key={source.id}
            href={source.href}
            label={sectionLabel(source.section, locale)}
            onNavigate={onNavigate}
            muted={false}
          />
        ))}
        {latest ? <EscapeLinks onNavigate={onNavigate} exclude={chips.map((c) => c.href)} /> : null}
      </div>
      {latest && reason !== 'config' ? (
        <Button variant="link" size="sm" onClick={onRetry}>
          <RotateCw size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>{t.fullAnswer}</span>
        </Button>
      ) : null}
    </div>
  );
}

const FAILURE_ICON: Record<FailureReason, ComponentType<{ size?: number; strokeWidth?: number; 'aria-hidden'?: boolean | 'true' }>> = {
  offline: WifiOff,
  timeout: Clock,
  busy: CloudOff,
  ratelimit: Hourglass,
};

/** When no answer could be fetched: what happened, in the site voice, and a way forward. */
function FailureState({
  reason,
  retryAfter,
  latest,
  onRetry,
  onNavigate,
}: {
  reason: FailureReason;
  retryAfter?: number;
  latest: boolean;
  onRetry: () => void;
  onNavigate: () => void;
}) {
  const t = UI_COPY[useLocale()];
  const copy = t.failure[reason];
  const Icon = FAILURE_ICON[reason];
  // Rate limit: the button counts down and unlocks itself.
  const [wait, setWait] = useState(() => (latest && retryAfter ? Math.min(retryAfter, 120) : 0));
  useEffect(() => {
    if (!wait) return;
    const timer = window.setTimeout(() => setWait((w) => Math.max(0, w - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  return (
    <div className="ask-failure space-y-3 border-l-2 border-[var(--border-strong)] pl-3.5" role="status">
      <div className="space-y-1">
        <p className="flex items-center gap-2 text-[15px] font-semibold leading-snug text-[var(--ink-primary)]">
          <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
          {copy.title}
        </p>
        <p className="text-[15px] leading-[1.5] text-[var(--ink-secondary)]">{copy.body}</p>
      </div>
      {latest ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onRetry} disabled={wait > 0} className="tabular-nums">
            <RotateCw size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>{wait > 0 ? t.retryIn(wait) : t.retry}</span>
          </Button>
          <EscapeLinks onNavigate={onNavigate} />
        </div>
      ) : null}
    </div>
  );
}

function Turn({
  message,
  latest,
  onNavigate,
  onHandoff,
  onAsk,
}: {
  message: AssistantAnswer;
  latest: boolean;
  onNavigate: () => void;
  onHandoff: (q: string) => void;
  onAsk: (q: string) => void;
}) {
  const siteLang = useLocale();
  const t = UI_COPY[siteLang];
  const { retry } = useAssistant();
  const offtopic = message.decision.status === 'offtopic' && !message.streaming;
  const unknown = !message.streaming && /no lo s[eé]|don.t know/i.test(message.text);
  const [animate] = useState(() => !revealed.has(message.id));
  useEffect(() => {
    if (!message.streaming) revealed.add(message.id);
  }, [message.id, message.streaming]);
  const decision = message.decision;
  // Small talk offers where to go next, as full questions.
  const followUps =
    !message.streaming && latest && decision.status === 'smalltalk' && decision.intent !== 'bye'
      ? SUGGESTIONS[message.lang]
      : [];
  const conversational = decision.status === 'smalltalk';
  const unavailable = decision.status === 'unavailable';
  const chips = decision.status === 'answer' && !message.streaming ? decision.sources.slice(0, 1) : [];
  const fallback = decision.status === 'answer' && !message.streaming ? decision.fallback : undefined;

  return (
    <m.li
      className="flex flex-col gap-3"
      initial={animate ? { opacity: 0, y: 12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION_DUR.base, ease: MOTION_EASE.editorial }}
    >
      <p className="ml-auto max-w-[85%] rounded-[var(--radius-inner)] bg-[var(--surface-subtle)] px-4 py-2 text-sm text-[var(--ink-primary)]">
        <span className="sr-only">{t.you}: </span>
        {message.query}
      </p>
      <div className="flex items-start gap-3">
        <Avatar size={24} />
        <div className="min-w-0 flex-1 space-y-3">
          <span className="sr-only">Nico: </span>
          {message.streaming && !message.text ? (
            <TypingIndicator label={message.retrying ? t.retrying : t.writing} />
          ) : unavailable ? (
            <FailureState
              reason={decision.status === 'unavailable' ? (decision.reason ?? 'busy') : 'busy'}
              retryAfter={decision.status === 'unavailable' ? decision.retryAfter : undefined}
              latest={latest}
              onRetry={() => retry(message.id)}
              onNavigate={onNavigate}
            />
          ) : (
            <>
              {fallback?.general ? (
                <p className="text-[15px] leading-[1.5] text-[var(--ink-secondary)]">{t.generalLead}</p>
              ) : null}
              <StreamText animate={animate} streaming={message.streaming} text={offtopic ? OFFTOPIC_REPLY[message.lang] : message.text} />
            </>
          )}
          {fallback && decision.status === 'answer' ? (
            <ShortAnswerNote
              reason={fallback.reason}
              sources={decision.sources}
              latest={latest}
              onRetry={() => retry(message.id)}
              onNavigate={onNavigate}
            />
          ) : null}
          {chips.length > 0 && !fallback ? (
            <div className="flex flex-wrap items-center gap-2">
              {chips.map((source, i) => (
                <SourceChip
                  key={`${source.id}-${i}`}
                  href={localizePath(source.href, siteLang)}
                  label={sectionLabel(source.section, siteLang)}
                  onNavigate={onNavigate}
                  muted={i > 0}
                />
              ))}
            </div>
          ) : null}
          {followUps.length ? (
            <AskButtons
              questions={followUps}
              onAsk={onAsk}
              label={t.suggestions}
            />
          ) : null}
          {latest && !message.streaming && !conversational && !unavailable && !fallback ? (
            <Button variant={offtopic || unknown ? 'primary' : 'link'} size="sm" onClick={() => onHandoff(message.query)}>
              <span>{t.handoff}</span>
              <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>
    </m.li>
  );
}

/** Palette screens settle in: the old one fades out fast, the new one's rows cascade in. */
const SCREEN_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  shown: {
    opacity: 1,
    transition: { duration: MOTION_DUR.micro, staggerChildren: 0.018, delayChildren: 0.03 },
  },
  exit: { opacity: 0, y: -4, transition: { duration: MOTION_DUR.instant, ease: MOTION_EASE.out } },
};

const ROW_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 8, filter: 'blur(3px)' },
  shown: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: MOTION_DUR.base, ease: MOTION_EASE.editorial },
  },
};

/** FLIP timing for blocks that change place (the search bar dropping to the chat composer). */
const FLIP_MS = 360;
const FLIP_EASE = 'cubic-bezier(0.2, 0.9, 0.3, 1)';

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
  const inputBlockRef = useRef<HTMLDivElement>(null);
  const tabsBlockRef = useRef<HTMLDivElement>(null);
  const [innerEl, setInnerEl] = useState<HTMLDivElement | null>(null);
  const [panelHeight, setPanelHeight] = useState<number | null>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const flipTops = useRef(new Map<HTMLElement, number>());
  const lastArrangement = useRef<string | null>(null);
  const isHome = parseLocalePath(pathname).path === '/';
  const trimmed = query.trim();

  const commands = useMemo<Command[]>(() => {
    const close = () => setOpen(false);
    const goTo = (path: string) => {
      close();
      const [route, hash] = path.split('#');
      if (hash && isHome && route === '/') {
        window.setTimeout(() => {
          window.dispatchEvent(new CustomEvent('dotfn:scroll-to', { detail: hash }));
        }, 90);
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
      'inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-full border border-transparent px-3 text-sm font-medium transition-[color,background-color,border-color,box-shadow] duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
      on
        ? 'palette-tab-active font-semibold'
        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]',
    );

  // A closed palette forgets its last size, so the next open starts from its own content.
  if (!open && panelHeight !== null) setPanelHeight(null);

  const showConversation = view === 'chat' && messages.length > 0;
  // Which screen the body shows; switching it cross-fades and re-cascades the rows.
  const screen = showConversation ? 'conversation' : view;
  // Stack: search bar on top of the tabs. Chat: tabs on top, the bar becomes the composer.
  const arrangement = showConversation ? 'chat' : 'stack';
  // Full height for a live chat (composer at the bottom) and for the unfiltered command list,
  // which always overflows anyway; that keeps the panel from dipping while screens swap.
  const fullHeight = showConversation || (view === 'commands' && !trimmed);

  // The panel's height follows its content (measured), so every screen change resizes smoothly.
  useLayoutEffect(() => {
    if (!innerEl) return;
    const outer = innerEl.parentElement;
    const measure = () => {
      const borders = outer ? outer.offsetHeight - outer.clientHeight : 0;
      setPanelHeight(innerEl.offsetHeight + borders);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(innerEl);
    return () => observer.disconnect();
  }, [innerEl]);

  // FLIP: when the arrangement changes, blocks glide from where they were to where they are.
  useLayoutEffect(() => {
    const blocks = [inputBlockRef.current, tabsBlockRef.current, scrollRef.current];
    const changed = lastArrangement.current !== null && lastArrangement.current !== arrangement;
    lastArrangement.current = arrangement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const el of blocks) {
      if (!el) continue;
      const top = el.offsetTop;
      const previous = flipTops.current.get(el);
      flipTops.current.set(el, top);
      if (!changed || reduce || previous === undefined || previous === top) continue;
      el.animate([{ transform: `translateY(${previous - top}px)` }, { transform: 'translateY(0)' }], {
        duration: FLIP_MS,
        easing: FLIP_EASE,
      });
    }
    // Starting a chat (e.g. by clicking a common question) leaves the composer ready for the
    // follow-up on desktop; touch devices keep the keyboard closed until the user taps it.
    if (changed && arrangement === 'chat' && window.matchMedia('(pointer: fine)').matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
    // The drafting-grid band sits behind whatever is on top: bar + tabs, or tabs alone.
    const tabs = tabsBlockRef.current;
    const band = bandRef.current;
    if (tabs && band) {
      const next = `${tabs.offsetTop + tabs.offsetHeight}px`;
      if (band.style.height !== next) band.style.height = next;
    }
  });

  const scrollChatToEnd = () => {
    if (view !== 'chat') return;
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight });
  };

  const submitQuestion = () => {
    if (!trimmed) return;
    void ask(trimmed);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay
          data-lenis-prevent
          className="palette-overlay fixed inset-0 z-[90] bg-[oklch(0.08_0.008_75_/_0.62)] backdrop-blur-[8px]"
        />
        <Dialog.Content
          data-lenis-prevent
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          // Only while the column is mounted, so a reopened palette starts from its own size.
          style={innerEl && panelHeight ? { height: panelHeight } : undefined}
          className="palette palette-surface palette-resize fixed inset-x-0 z-[91] mx-auto flex w-[min(600px,calc(100vw-32px))] flex-col overflow-hidden max-sm:bottom-0 max-sm:w-full max-sm:rounded-t-[var(--radius-lg)] max-sm:border-b-0 sm:top-[14dvh] sm:rounded-[var(--radius-lg)]"
        >
          <Dialog.Title className="sr-only">{t.title}</Dialog.Title>

          {/* Measured column: its natural height drives the panel's animated height. A live
              conversation takes the full height so the composer rests at the bottom. */}
          <div
            ref={setInnerEl}
            className={cn(
              'relative flex min-h-0 shrink-0 flex-col',
              fullHeight
                ? 'h-[min(620px,calc(100dvh-32px))] max-sm:h-[88dvh]'
                : 'max-h-[min(620px,calc(100dvh-32px))] max-sm:max-h-[88dvh]',
            )}
          >
            {/* Header band (drafting grid) behind the top blocks; resizes with them */}
            <div
              ref={bandRef}
              aria-hidden="true"
              className="palette-header palette-band"
              style={{ position: 'absolute', insetInline: 0, top: 0 }}
            />

            {/* Search bar. On top while browsing; drops to the bottom as the chat composer. */}
            <div
              ref={inputBlockRef}
              className={cn(
                'relative z-20 shrink-0 px-3.5',
                showConversation
                  ? 'order-3 border-t border-[var(--hairline)] bg-[var(--surface-raised)] py-3'
                  : 'order-1 pt-3.5',
              )}
            >
              <div
                className={cn(
                  'input-recessed group/field relative flex h-12 items-center gap-2.5 rounded-full pr-2',
                  showConversation ? 'pl-5' : 'pl-4',
                )}
              >
                {showConversation ? null : (
                  <Search
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="shrink-0 text-[var(--ink-muted)] transition-colors duration-[var(--dur-micro)] group-focus-within/field:text-[var(--accent-ink)]"
                  />
                )}
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onKeyDown}
                  role="combobox"
                  aria-expanded={items.length > 0}
                  aria-controls="palette-list"
                  aria-activedescendant={items.length ? `palette-item-${active}` : undefined}
                  aria-label={showConversation ? t.yourQuestion : t.placeholder}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint={view === 'chat' ? 'send' : 'go'}
                  placeholder={showConversation ? t.panelPlaceholder : t.placeholder}
                  className="h-full min-w-0 flex-1 bg-transparent text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-none sm:text-[15px]"
                />
                {query && !showConversation ? (
                  <button
                    type="button"
                    aria-label={t.close}
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors duration-[var(--dur-micro)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                  >
                    <X size={14} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                ) : null}
                {showConversation ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    iconOnly
                    aria-label={t.send}
                    disabled={!trimmed}
                    onClick={submitQuestion}
                  >
                    <ArrowUp size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                ) : (
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label={t.close}
                      className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      <Kbd>esc</Kbd>
                    </button>
                  </Dialog.Close>
                )}
              </div>
            </div>

            {/* Segmented mode switcher: Commands | Conversation (switching never loses the chat) */}
            <div
              ref={tabsBlockRef}
              className={cn(
                'relative z-10 flex shrink-0 items-center justify-between gap-2 px-3.5 pb-3',
                showConversation ? 'order-1 pt-3.5' : 'order-2 pt-3',
              )}
            >
              <div
                className="palette-tabs-track inline-flex items-center gap-0.5 rounded-full p-0.5"
                role="tablist"
                aria-label={t.title}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'commands'}
                  className={tabClass(view === 'commands')}
                  onClick={() => setView('commands')}
                >
                  {t.commands}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={view === 'chat'}
                  className={tabClass(view === 'chat')}
                  onClick={() => setView('chat')}
                >
                  <Avatar size={20} />
                  <span>{t.chat}</span>
                  {messages.length ? (
                    <span className={cn(MONO, 'tabular-nums text-[var(--accent-ink)]')}>
                      {messages.length}
                    </span>
                  ) : null}
                </button>
              </div>
              <div className="flex items-center gap-1">
                {messages.length ? (
                  <Button variant="ghost" size="sm" className="max-sm:min-w-11" onClick={clearConversation}>
                    <SquarePen size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span className="max-sm:sr-only">{t.newChat}</span>
                  </Button>
                ) : null}
                {/* The bar's esc key turned into "send": closing moves up here meanwhile. */}
                {showConversation ? (
                  <Dialog.Close asChild>
                    <Button variant="ghost" size="sm" iconOnly aria-label={t.close} title={t.close}>
                      <X size={16} strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                  </Dialog.Close>
                ) : null}
              </div>
            </div>

            <div
              ref={scrollRef}
              data-lenis-prevent
              className={cn(
                'relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-2',
                showConversation ? 'order-2 flex flex-col' : 'order-3',
              )}
              aria-live="polite"
            >
              <AnimatePresence mode="wait" initial={false} onExitComplete={scrollChatToEnd}>
                <m.div
                  key={screen}
                  variants={SCREEN_VARIANTS}
                  initial="hidden"
                  animate="shown"
                  exit="exit"
                  // A short chat sits right above the composer, like any messenger.
                  className={showConversation ? 'mt-auto' : undefined}
                >
                  {showConversation ? (
                    <ol className="flex flex-col gap-6 px-2 pt-2 pb-4" aria-label={t.chat}>
                      {messages.map((msg, i) => (
                        <Turn
                          key={msg.id}
                          message={msg}
                          latest={i === messages.length - 1}
                          onNavigate={() => setOpen(false)}
                          onHandoff={handoffToContact}
                          onAsk={(q) => void ask(q)}
                        />
                      ))}
                    </ol>
                  ) : (
                    <>
                      {view === 'chat' ? (
                        <m.p
                          variants={ROW_VARIANTS}
                          className="px-3 pt-2 pb-1 text-sm leading-relaxed text-[var(--ink-secondary)]"
                        >
                          {t.intro}
                        </m.p>
                      ) : null}
                      <div id="palette-list" role="listbox" aria-label={t.title} className="pb-2">
                        {grouped.map(({ g, list }, groupIdx) => (
                          <div
                            key={g}
                            role="group"
                            aria-labelledby={`palette-group-${g}`}
                            className={cn(groupIdx > 0 && 'mt-2 border-t border-[var(--hairline)] pt-2')}
                          >
                            <m.p
                              variants={ROW_VARIANTS}
                              id={`palette-group-${g}`}
                              className="px-3 pt-1 pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.04em] text-[var(--ink-muted)]"
                            >
                              {t.groups[g]}
                            </m.p>
                            {list.map(({ item, index }) => {
                              const Glyph = item.icon;
                              const on = index === active;
                              return (
                                <m.div
                                  variants={ROW_VARIANTS}
                                  key={item.id}
                                  id={`palette-item-${index}`}
                                  role="option"
                                  aria-selected={on}
                                  onMouseMove={() => setActive(index)}
                                  onClick={() => run(item)}
                                  className={cn(
                                    'relative flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-sm)] px-3 text-[15px] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:min-h-10',
                                    on
                                      ? 'bg-[var(--surface-subtle)] font-medium text-[var(--ink-primary)] before:absolute before:inset-y-2 before:left-0 before:w-[2px] before:rounded-full before:bg-[var(--accent-fill)]'
                                      : 'text-[var(--ink-secondary)]',
                                  )}
                                >
                                  <Glyph
                                    size={16}
                                    strokeWidth={1.75}
                                    aria-hidden="true"
                                    className={cn(
                                      'shrink-0 transition-colors duration-[var(--dur-micro)]',
                                      on ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                                    )}
                                  />
                                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                                  {item.hint ? (
                                    <span className="shrink-0 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] max-sm:hidden">
                                      {item.hint}
                                    </span>
                                  ) : null}
                                  {item.external ? (
                                    <ArrowUpRight
                                      size={14}
                                      strokeWidth={1.75}
                                      aria-hidden="true"
                                      className={cn(
                                        'shrink-0 transition-colors duration-[var(--dur-micro)]',
                                        on ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                                      )}
                                    />
                                  ) : on ? (
                                    <CornerDownLeft
                                      size={14}
                                      strokeWidth={1.75}
                                      aria-hidden="true"
                                      className="shrink-0 text-[var(--accent-ink)] opacity-80 max-sm:hidden"
                                    />
                                  ) : null}
                                </m.div>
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
                </m.div>
              </AnimatePresence>
            </div>

            <div className="order-4 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--hairline)] bg-[var(--surface-canvas)]/75 px-4 py-2.5">
              {items.length ? (
                <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] max-sm:hidden">
                  <Kbd label="↑">
                    <ArrowUp size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Kbd>
                  <Kbd label="↓">
                    <ArrowDown size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Kbd>
                  <span className="ml-1">{t.move}</span>
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] max-sm:hidden">
                <Kbd label="Enter">
                  <CornerDownLeft size={14} strokeWidth={1.75} aria-hidden="true" />
                </Kbd>
                <span className="ml-1">{view === 'chat' ? t.ask : t.run}</span>
              </span>
              <span className="ml-auto text-[var(--ink-muted)]">
                <BrandMark size="sm" />
              </span>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Extra suggestions for the panel; the first three are the shared SUGGESTIONS. */
const MORE_SUGGESTIONS: Record<Lang, string[]> = {
  es: ['¿Cuántos usuarios tuvo BondiMDP?', '¿Cómo trabaja con IA?', '¿Dónde trabaja hoy?', '¿Qué estudió?'],
  en: ['How many users did BondiMDP have?', 'How does he work with AI?', 'Where does he work today?', 'What did he study?'],
};

/** Conversation strip above the composer: unasked suggestions, one swipeable row.
 *  The vertical wheel scrolls it sideways, and the edges fade while more chips hide there. */
function SuggestionStrip({ items, onPick }: { items: string[]; onPick: (s: string) => void }) {
  const locale = useLocale();
  const t = UI_COPY[locale];
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const update = () => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };

  useLayoutEffect(update, [items.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || el.scrollWidth <= el.clientWidth) return;
      event.preventDefault();
      el.scrollLeft += event.deltaY;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  if (!items.length) return null;
  return (
    <div
      ref={trackRef}
      onScroll={update}
      data-lenis-prevent
      role="group"
      aria-label={t.suggestions}
      data-fade-start={edges.start ? undefined : 'true'}
      data-fade-end={edges.end ? undefined : 'true'}
      className="ask-suggestions -mx-3 flex gap-1.5 overflow-x-auto px-3"
    >
      {items.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => {
            playTick();
            onPick(q);
          }}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full border border-[var(--border-subtle)] px-3.5 text-[13px] font-medium text-[var(--ink-secondary)] transition-[color,background-color,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--focus-ring)] lg:min-h-8"
        >
          {q}
        </button>
      ))}
    </div>
  );
}

/** Empty panel: Nico's opener as the first message, then the questions to start with. */
function PanelWelcome({ items, onPick }: { items: string[]; onPick: (s: string) => void }) {
  const t = UI_COPY[useLocale()];
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-3">
        <Avatar size={24} />
        <p className="pt-0.5 text-[15px] leading-[1.5] text-[var(--ink-primary)]">{t.panelIntro}</p>
      </div>
      <div>
        <p className="pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium tracking-[0.04em] text-[var(--ink-muted)]">
          {t.suggestions}
        </p>
        <ul className="-mx-3 flex flex-col" aria-label={t.suggestions}>
          {items.map((q) => (
            <li key={q}>
              <button
                type="button"
                onClick={() => {
                  playTick();
                  onPick(q);
                }}
                className="group/q flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[var(--radius-sm)] px-3 text-left text-[15px] text-[var(--ink-secondary)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] focus-visible:outline-offset-[-2px] lg:min-h-10"
              >
                <span className="min-w-0 flex-1">{q}</span>
                <ArrowRight
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--ink-muted)] transition-colors duration-[var(--dur-micro)] group-hover/q:text-[var(--accent-ink)] group-focus-visible/q:text-[var(--accent-ink)]"
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * The floating pill bottom right and the chat panel that grows out of it (Ask Feder
 * pattern: origin bottom right; a bottom sheet under 640px). It shows the same
 * conversation as the ⌘K palette and the two are never open together. Rendered once by
 * DocumentShell, together with the palette.
 */
function subscribeNarrow(callback: () => void) {
  const mq = window.matchMedia('(max-width: 639px)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}
const getNarrow = () => window.matchMedia('(max-width: 639px)').matches;
const getNarrowServer = () => false;

export function AskNicoDock() {
  const {
    panelOpen,
    setPanelOpen,
    messages,
    clearConversation,
    ask,
    handoffToContact,
  } = useAssistant();
  const locale = useLocale();
  const t = UI_COPY[locale];
  const pathname = usePathname();
  const titleId = useId();
  const [draft, setDraft] = useState('');
  const pillRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Focus the input on open; give focus back to the pill on close (Escape, ×, backdrop).
  const wasOpen = useRef(false);
  useEffect(() => {
    if (panelOpen) {
      const id = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
      wasOpen.current = true;
      return () => window.clearTimeout(id);
    }
    if (wasOpen.current && panelRef.current?.contains(document.activeElement)) {
      pillRef.current?.focus({ preventScroll: true });
    }
    wasOpen.current = false;
  }, [panelOpen]);

  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPanelOpen(false);
        pillRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panelOpen, setPanelOpen]);

  // Chat-app scrolling: stay pinned to the latest message while it streams, unless the
  // visitor scrolled up to read; then a "latest" button offers the way back down.
  const pinnedRef = useRef(true);
  const [showJump, setShowJump] = useState(false);
  const scrollToLatest = (smooth = false) => {
    const el = bodyRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
  };
  const onBodyScroll = () => {
    const el = bodyRef.current;
    if (!el) return;
    const pinned = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
    pinnedRef.current = pinned;
    if (pinned) setShowJump(false);
  };
  const lastCount = useRef(0);
  useEffect(() => {
    if (!panelOpen) {
      lastCount.current = messages.length;
      return;
    }
    if (pinnedRef.current) {
      scrollToLatest();
    } else if (messages.length !== lastCount.current) {
      setShowJump(true);
    }
    lastCount.current = messages.length;
  }, [messages, panelOpen]);
  useEffect(() => {
    if (!panelOpen) return;
    pinnedRef.current = true;
    const id = window.requestAnimationFrame(() => {
      setShowJump(false);
      scrollToLatest();
    });
    return () => window.cancelAnimationFrame(id);
  }, [panelOpen]);

  // Bottom sheet on phones: lock the page behind it (no scroll bleed, no jump when the
  // keyboard opens) and follow the visual viewport so the composer sits right above the
  // keyboard on iOS Safari and Android Chrome alike.
  const narrow = useSyncExternalStore(subscribeNarrow, getNarrow, getNarrowServer);
  useEffect(() => {
    if (!panelOpen || !narrow) return;
    const body = document.body;
    const y = window.scrollY;
    const saved = body.getAttribute('style');
    body.setAttribute('data-scroll-locked', '');
    Object.assign(body.style, { position: 'fixed', top: `-${y}px`, left: '0', right: '0', width: '100%', overflow: 'hidden' });
    return () => {
      body.removeAttribute('data-scroll-locked');
      if (saved === null) body.removeAttribute('style');
      else body.setAttribute('style', saved);
      window.scrollTo({ top: y, behavior: 'instant' });
    };
  }, [panelOpen, narrow]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panelOpen || !narrow || !panel) return;
    const vv = window.visualViewport;
    const update = () => {
      const height = vv ? vv.height : window.innerHeight;
      const keyboard = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
      panel.style.setProperty('--ask-vvh', `${Math.round(height)}px`);
      panel.style.setProperty('--ask-kb', `${keyboard}px`);
      // With interactive-widget=resizes-content (Android) the layout viewport shrinks
      // instead, so the keyboard is "open" when the viewport lost a big chunk of height.
      const open = keyboard > 80 || window.innerHeight < (window.screen?.height ?? 0) * 0.6;
      panel.dataset.kb = open ? 'true' : 'false';
      if (pinnedRef.current) scrollToLatest();
    };
    update();
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      panel.style.removeProperty('--ask-vvh');
      panel.style.removeProperty('--ask-kb');
      delete panel.dataset.kb;
    };
  }, [panelOpen, narrow]);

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

  const allSuggestions = [...SUGGESTIONS[locale], ...MORE_SUGGESTIONS[locale]];
  const asked = new Set(messages.map((msg) => normalize(msg.query)));
  const unasked = allSuggestions.filter((q) => !asked.has(normalize(q)));
  // Small talk already offers its own follow-ups under the reply; the strip waits.
  const last = messages[messages.length - 1];
  const showStrip = !(last && !last.streaming && last.decision.status === 'smalltalk' && last.decision.intent !== 'bye');

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const q = draft.trim();
    if (!q) return;
    setDraft('');
    pinnedRef.current = true;
    void ask(q);
  };
  const askPinned = (q: string) => {
    pinnedRef.current = true;
    void ask(q);
  };

  return (
    <>
      <AskNicoPalette />
      <div className="no-print">
          <div
            aria-hidden="true"
            data-open={panelOpen ? 'true' : 'false'}
            onClick={() => setPanelOpen(false)}
            className="ask-backdrop fixed inset-0 z-[70] bg-[oklch(0.10_0.008_75_/_0.40)] backdrop-blur-xs sm:hidden"
          />

          <div className="ask-dock pointer-events-none fixed right-4 bottom-4 z-[80] flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
            <section
              ref={panelRef}
              id="ask-nico-panel"
              role="dialog"
              aria-modal="false"
              aria-labelledby={titleId}
              data-open={panelOpen ? 'true' : 'false'}
              inert={!panelOpen ? true : undefined}
              className="ask-panel pointer-events-auto flex flex-col overflow-hidden border border-[var(--border-subtle)] bg-[var(--surface-canvas)] shadow-[var(--shadow-float)] max-sm:fixed max-sm:inset-x-0 max-sm:bottom-[var(--ask-kb,0px)] max-sm:max-h-[min(85dvh,calc(var(--ask-vvh,100dvh)-8px))] max-sm:rounded-t-[var(--radius-lg)] max-sm:border-b-0 sm:h-[min(520px,calc(100dvh-120px))] sm:w-[380px] sm:rounded-[var(--radius-lg)]"
            >
              <header className="flex shrink-0 items-center gap-3 px-4 pt-3.5 pb-2">
                <Avatar size={28} />
                <h2 id={titleId} className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)]">
                  {t.name}
                </h2>
                <Chip variant="neutral" mono className="px-1.5 py-0.5 leading-none">
                  {t.beta}
                </Chip>
                <span className="ml-auto inline-flex items-center gap-0.5">
                  {messages.length ? (
                    <Button variant="ghost" size="sm" iconOnly aria-label={t.newChat} title={t.newChat} onClick={clearConversation}>
                      <SquarePen size={16} strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                  ) : null}
                  <Button variant="ghost" size="sm" iconOnly aria-label={t.closePanel} title={t.close} onClick={() => setPanelOpen(false)}>
                    <X size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                </span>
              </header>

              <div className="relative flex min-h-[144px] flex-1 flex-col">
              <div
                ref={bodyRef}
                data-lenis-prevent
                aria-live="polite"
                onScroll={onBodyScroll}
                className="ask-body flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pt-3 pb-4"
              >
                {messages.length ? (
                  <ol className="mt-auto flex flex-col gap-6" aria-label={t.chat}>
                    {messages.map((m, i) => (
                      <Turn
                        key={m.id}
                        message={m}
                        latest={i === messages.length - 1}
                        onNavigate={() => setPanelOpen(false)}
                        onHandoff={handoffToContact}
                        onAsk={askPinned}
                      />
                    ))}
                  </ol>
                ) : (
                  <PanelWelcome items={allSuggestions.slice(0, 5)} onPick={askPinned} />
                )}
              </div>
                {showJump ? (
                  <button
                    type="button"
                    onClick={() => {
                      pinnedRef.current = true;
                      setShowJump(false);
                      scrollToLatest(true);
                    }}
                    aria-label={t.latest}
                    title={t.latest}
                    className="ask-jump absolute bottom-2 left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full border border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-primary)] shadow-[var(--shadow-float)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:h-9 lg:w-9"
                  >
                    <ArrowDown size={16} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="ask-footer flex shrink-0 flex-col gap-2 px-3 pb-3 max-sm:pb-[max(12px,env(safe-area-inset-bottom))]">
                {messages.length && showStrip ? <SuggestionStrip items={unasked} onPick={askPinned} /> : null}

                <form onSubmit={onSubmit} className="ask-composer flex h-14 items-center gap-2 rounded-full pr-1.5 pl-4 lg:h-12">
                  <label htmlFor="ask-nico-input" className="sr-only">
                    {t.yourQuestion}
                  </label>
                  <input
                    ref={inputRef}
                    id="ask-nico-input"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    autoComplete="off"
                    enterKeyHint="send"
                    placeholder={t.panelPlaceholder}
                    className="h-full min-w-0 flex-1 bg-transparent text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] sm:text-[15px]"
                  />
                  <Button
                    type="submit"
                    variant={draft.trim() ? 'primary' : 'ghost'}
                    size="sm"
                    iconOnly
                    aria-label={t.send}
                    disabled={!draft.trim()}
                    className="shrink-0 disabled:bg-[var(--surface-subtle)] disabled:opacity-100 disabled:text-[var(--ink-muted)]"
                  >
                    <ArrowUp size={16} strokeWidth={1.75} aria-hidden="true" />
                  </Button>
                </form>
                <p className="px-2 text-center text-xs text-[var(--ink-muted)]">{t.source}</p>
              </div>
            </section>

            <button
              ref={pillRef}
              type="button"
              aria-expanded={panelOpen}
              aria-controls="ask-nico-panel"
              aria-label={panelOpen ? t.closePanel : t.open}
              data-open={panelOpen ? 'true' : 'false'}
              data-avoid={avoid && !panelOpen ? 'true' : 'false'}
              onClick={() => {
                playTick();
                setPanelOpen(!panelOpen);
              }}
              className="ask-pill pointer-events-auto inline-flex h-12 items-center rounded-full border border-[oklch(1_0_0/0.14)] bg-[var(--ink-primary)] font-[family-name:var(--font-sans)] text-[15px] font-semibold tracking-[-0.01em] text-[var(--surface-canvas)] shadow-[inset_0_1px_0_oklch(1_0_0/0.22),inset_0_-1px_0_oklch(0_0_0/0.28),0_0_0_4px_var(--hairline),var(--shadow-float)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)] max-sm:data-[open=true]:hidden"
            >
              <span className="ask-pill-icon grid shrink-0 place-items-center">
                <span className="ask-pill-avatar col-start-1 row-start-1">
                  <Avatar size={28} />
                </span>
                <X size={20} strokeWidth={1.75} aria-hidden="true" className="ask-pill-close col-start-1 row-start-1" />
              </span>
              <span className="ask-pill-label whitespace-nowrap">{t.name}</span>
            </button>
          </div>
        </div>
    </>
  );
}

/** Header door from `lg`: sunken search-input trigger that opens the command palette. */
export function AskNicoHeaderPill({ className }: { className?: string }) {
  const { open, openPalette, setOpen } = useAssistant();
  const t = UI_COPY[useLocale()];
  const shortcut = useShortcutLabel();
  return (
    <button
      type="button"
      aria-label={`${t.name} (${shortcut})`}
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => {
        playTick();
        if (open) setOpen(false);
        else openPalette('commands');
      }}
      className={cn(
        'search-input-recessed group/search inline-flex h-9 cursor-pointer items-center justify-between gap-2.5 rounded-full pr-1.5 pl-3 font-[family-name:var(--font-sans)] text-sm font-normal leading-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] xl:min-w-[196px]',
        className,
      )}
    >
      <span className="inline-flex items-center gap-2">
        <Search
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
          className="shrink-0 opacity-75 transition-opacity duration-[var(--dur-micro)] group-hover/search:opacity-100"
        />
        {/* 1024–1279: search icon + shortcut only, so the header never squeezes the wordmark. */}
        <span className="hidden whitespace-nowrap xl:inline">{t.name}</span>
      </span>
      <kbd
        className={cn(
          MONO,
          'inline-flex h-6 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--input-recess-kbd-bg)] px-2 leading-none text-[var(--ink-muted)] transition-colors duration-[var(--dur-micro)] group-hover/search:text-[var(--ink-secondary)]',
        )}
      >
        {shortcut}
      </kbd>
    </button>
  );
}

/** Small text door ("o preguntale a Nico") for the #quien strip: opens the corner panel. */
export function AskNicoLink() {
  const { setPanelOpen } = useAssistant();
  const t = UI_COPY[useLocale()];
  return (
    <Button variant="link" size="sm" aria-haspopup="dialog" onClick={() => setPanelOpen(true)}>
      <span>{t.link}</span>
      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
    </Button>
  );
}
