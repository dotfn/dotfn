'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  MAX_HISTORY_CHARS,
  MAX_HISTORY_TURNS,
  MAX_QUESTION_CHARS,
  OFFTOPIC_REPLY,
  UNAVAILABLE_REPLY,
  detectLang,
  isRefusal,
  localDecision,
  localText,
  type Decision,
  type Lang,
  type Source,
} from '@/lib/assistant/core';
import type { AssistantFaq } from '@/lib/assistant/faq';
import { useLocale } from '@/components/i18n/locale-provider';
import { localizePath } from '@/lib/i18n/config';

/** Honest status line: questions leave the browser (to Google Gemini, via /api/ask). */
const STATUS_COPY = {
  es: 'Tus preguntas se envían a Google Gemini para responder.',
  en: 'Your questions are sent to Google Gemini to answer.',
};

export interface AssistantAnswer {
  id: number;
  query: string;
  lang: Lang;
  decision: Decision;
  text: string;
  streaming: boolean;
}

/** What the palette shows: the command list, or the conversation with Nico. */
export type PaletteView = 'commands' | 'chat';

/** sessionStorage key for the conversation: survives closing the palette and navigating, not the tab. */
const STORAGE_KEY = 'dotfn:ask-nico:v2';
const MAX_TURNS = 20;

function loadConversation(): AssistantAnswer[] {
  try {
    sessionStorage.removeItem('dotfn:ask-nico:v1');
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as AssistantAnswer[]) : [];
    return Array.isArray(parsed) ? parsed.filter((m) => !m.streaming).slice(-MAX_TURNS) : [];
  } catch {
    return [];
  }
}

function saveConversation(messages: AssistantAnswer[]) {
  try {
    const done = messages.filter((m) => !m.streaming).slice(-MAX_TURNS);
    if (done.length) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(done));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage blocked or full: the conversation still works for this page view
  }
}

/** The last answered turns, sent with the question so follow-ups ("¿y cuántas sesiones?") work. */
function historyFor(messages: AssistantAnswer[]) {
  return messages
    .filter((m) => !m.streaming && m.decision.status === 'answer' && m.text)
    .slice(-MAX_HISTORY_TURNS)
    .map((m) => ({ q: m.query.slice(0, MAX_QUESTION_CHARS), a: m.text.slice(0, MAX_HISTORY_CHARS) }));
}

function readSource(res: Response): Source[] {
  const raw = res.headers.get('x-ask-source');
  if (!raw) return [];
  try {
    const source = JSON.parse(decodeURIComponent(raw)) as Source;
    return source?.href && source.section ? [source] : [];
  } catch {
    return [];
  }
}

/**
 * Two surfaces, one conversation (akila pattern): the centered ⌘K palette (commands +
 * ask) and the chat panel that grows from the floating pill. Both read and write the same
 * `messages`; opening one always closes the other.
 */
interface AssistantContextValue {
  /** The ⌘K palette (⌘K / Ctrl K, header button, mobile menu). */
  open: boolean;
  setOpen: (open: boolean) => void;
  view: PaletteView;
  setView: (view: PaletteView) => void;
  /** Opens the palette on a view (closes the panel). */
  openPalette: (view?: PaletteView) => void;
  /** The corner chat panel (floating pill, #quien link); a bottom sheet under 640px. */
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  /** The conversation, oldest first. */
  messages: AssistantAnswer[];
  clearConversation: () => void;
  query: string;
  setQuery: (q: string) => void;
  statusText: string;
  ask: (raw: string) => Promise<void>;
  handoffToContact: (question: string) => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

export function AssistantProvider({ children, faq }: { children: ReactNode; faq: AssistantFaq }) {
  const locale = useLocale();
  const [open, setOpenState] = useState(false);
  const [panelOpen, setPanelOpenState] = useState(false);
  const panelOpenRef = useRef(false);
  const [view, setView] = useState<PaletteView>('commands');
  const [messages, setMessages] = useState<AssistantAnswer[]>([]);
  const messagesRef = useRef<AssistantAnswer[]>([]);
  const hydratedRef = useRef(false);
  const [query, setQuery] = useState('');
  const nextIdRef = useRef(1);
  const inflightRef = useRef<AbortController | null>(null);

  // Restore the conversation after hydration (sessionStorage is client-only).
  useEffect(() => {
    const restored = loadConversation();
    hydratedRef.current = true;
    if (!restored.length) return;
    nextIdRef.current = Math.max(...restored.map((m) => m.id)) + 1;
    const timer = window.setTimeout(() => setMessages(restored), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    messagesRef.current = messages;
    if (hydratedRef.current) saveConversation(messages);
  }, [messages]);

  useEffect(() => () => inflightRef.current?.abort(), []);

  /** Update one message of the conversation by id. */
  const patch = useCallback((id: number, fn: (m: AssistantAnswer) => AssistantAnswer) => {
    setMessages((list) => list.map((m) => (m.id === id ? fn(m) : m)));
  }, []);

  // Never both surfaces at once: opening one closes the other.
  const setOpen = useCallback((value: boolean) => {
    if (value) {
      panelOpenRef.current = false;
      setPanelOpenState(false);
    }
    setOpenState(value);
  }, []);

  const setPanelOpen = useCallback((value: boolean) => {
    if (value) setOpenState(false);
    panelOpenRef.current = value;
    setPanelOpenState(value);
  }, []);

  const openPalette = useCallback(
    (next: PaletteView = 'commands') => {
      setView(next);
      setOpen(true);
    },
    [setOpen],
  );

  const clearConversation = useCallback(() => {
    inflightRef.current?.abort();
    setMessages([]);
    setView('chat');
  }, []);

  // Global ⌘K / Ctrl+K shortcut
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setView('commands');
        panelOpenRef.current = false;
        setPanelOpenState(false);
        setOpenState((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const ask = useCallback(
    async (raw: string) => {
      const q = raw.trim().slice(0, MAX_QUESTION_CHARS);
      if (!q) return;
      // Answer where the visitor asked: the panel stays the panel; otherwise the
      // palette switches to its Conversación tab.
      if (!panelOpenRef.current) {
        setQuery('');
        setView('chat');
        setOpen(true);
      }

      const id = nextIdRef.current++;
      const lang = detectLang(q, locale);
      const push = (decision: Decision, text: string, streaming = false) =>
        setMessages((list) => [...list, { id, query: q, lang, decision, text, streaming }]);

      // In the browser, no request: small talk, injections, generic tasks.
      const local = localDecision(q);
      if (local) {
        push(local, localText(local, lang));
        return;
      }

      // Suggested questions answer instantly from the preloaded FAQ.
      const preset = [...faq[lang], ...faq[lang === 'es' ? 'en' : 'es']].find((f) => f.q === q);
      if (preset) {
        const answer = faq[lang].find((f) => f.source.id === preset.source.id) ?? preset;
        push({ status: 'answer', mode: 'curated', sources: [answer.source] }, answer.a);
        return;
      }

      // Everything else: Gemini on the server, streamed.
      const history = historyFor(messagesRef.current);
      inflightRef.current?.abort();
      const controller = new AbortController();
      inflightRef.current = controller;
      push({ status: 'answer', mode: 'model', sources: [] }, '', true);

      try {
        const res = await fetch('/api/ask', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ question: q, history, lang: locale }),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) throw new Error(`ask ${res.status}`);
        const mode = res.headers.get('x-ask-mode');
        const sources = readSource(res);
        if (mode === 'unavailable') {
          patch(id, (m) => ({ ...m, decision: { status: 'unavailable' }, text: UNAVAILABLE_REPLY[lang], streaming: false }));
          return;
        }
        patch(id, (m) => ({ ...m, decision: { status: 'answer', mode: mode === 'curated' ? 'curated' : 'model', sources } }));

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let text = '';
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
          const current = text;
          patch(id, (m) => ({ ...m, text: current }));
        }
        text = text.trim();
        const refused = text.startsWith(OFFTOPIC_REPLY[lang]) || text.startsWith(OFFTOPIC_REPLY[lang === 'es' ? 'en' : 'es']);
        patch(id, (m) => ({
          ...m,
          text: text || UNAVAILABLE_REPLY[lang],
          streaming: false,
          decision: refused
            ? { status: 'offtopic', reason: 'model' }
            : !text
              ? { status: 'unavailable' }
              : m.decision.status === 'answer'
                ? { ...m.decision, sources: isRefusal(text) ? [] : m.decision.sources }
                : m.decision,
        }));
      } catch (error) {
        const aborted = (error as Error).name === 'AbortError';
        patch(id, (m) =>
          aborted && m.text
            ? { ...m, streaming: false }
            : { ...m, decision: { status: 'unavailable' }, text: UNAVAILABLE_REPLY[lang], streaming: false },
        );
      } finally {
        if (inflightRef.current === controller) inflightRef.current = null;
      }
    },
    [faq, locale, patch, setOpen],
  );

  // Support shareable ?preguntar=... deep link on first mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const initial = (params.get('preguntar') ?? params.get('ask'))?.trim();
    if (!initial) return;
    const timer = window.setTimeout(() => {
      void ask(initial);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [ask]);

  const handoffToContact = useCallback((question: string) => {
    setOpen(false);
    setPanelOpen(false);
    const trimmed = question.trim();
    const contactEl = document.getElementById('contacto');
    if (contactEl) {
      window.dispatchEvent(
        new CustomEvent('dotfn:prefill-contact', { detail: { question: trimmed } }),
      );
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      contactEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    } else {
      const home = localizePath('/', locale);
      window.location.href = trimmed
        ? `${home}#contacto?pregunta=${encodeURIComponent(trimmed)}`
        : `${home}#contacto`;
    }
  }, [locale, setOpen, setPanelOpen]);

  const statusText = STATUS_COPY[locale];

  return (
    <AssistantContext.Provider
      value={{
        open,
        setOpen,
        view,
        setView,
        openPalette,
        panelOpen,
        setPanelOpen,
        messages,
        clearConversation,
        query,
        setQuery,
        statusText,
        ask,
        handoffToContact,
      }}
    >
      {children}
    </AssistantContext.Provider>
  );
}

export function useAssistant() {
  const ctx = useContext(AssistantContext);
  if (!ctx) {
    throw new Error('useAssistant must be used inside AssistantProvider');
  }
  return ctx;
}
