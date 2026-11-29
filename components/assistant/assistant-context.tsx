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
  LEXICAL_THRESHOLD,
  decide,
  detectLang,
  lexicalSearch,
  isFollowUp,
  searchWithContext,
  type AssistantIndex,
  type PrevTurn,
  type Decision,
  type Lang,
} from '@/lib/assistant/core';
import {
  ASSISTANT_EMBEDDER_MB,
  ASSISTANT_LLM,
  STREAM_UNVERIFIED,
  detectTier,
  type AssistantTier,
  type WorkerOut,
} from '@/lib/assistant/protocol';
import { useLocale } from '@/components/i18n/locale-provider';
import { localizePath } from '@/lib/i18n/config';

const STATUS_COPY = {
  es: {
    llmReady: 'Listo: las próximas respuestas se redactan en tu navegador.',
    idle: 'Corre en tu navegador · ⌘K desde cualquier lugar.',
    lexical: 'Modo liviano: respuestas curadas sin descargas.',
    ready: (label: string) => `Listo · ${label} en tu navegador (WebGPU).`,
    loading: (pct: number, mb: number) => `Preparando modelo local · ${pct}% de ${mb} MB`,
  },
  en: {
    llmReady: 'Ready: the next answers are written in your browser.',
    idle: 'Runs in your browser · ⌘K from anywhere.',
    lexical: 'Light mode: curated answers, no downloads.',
    ready: (label: string) => `Ready · ${label} in your browser (WebGPU).`,
    loading: (pct: number, mb: number) => `Preparing local model · ${pct}% of ${mb} MB`,
  },
};

export interface AssistantAnswer {
  id: number;
  query: string;
  lang: Lang;
  decision: Decision;
  text: string;
  mode: 'llm' | 'curated';
  streaming: boolean;
}

type ProgressState = Record<'embed' | 'llm', { loaded: number; total: number }>;

/** What the palette shows: the command list, or the conversation with Nico. */
export type PaletteView = 'commands' | 'chat';

/** sessionStorage key for the conversation: survives closing the palette and navigating, not the tab. */
const STORAGE_KEY = 'dotfn:ask-nico:v1';
const MAX_TURNS = 20;

function loadConversation(): AssistantAnswer[] {
  try {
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

/**
 * The last finished turn, passed to retrieval and the model for follow-ups. The topic is
 * the latest question that was not itself a follow-up, so a chain ("¿Qué es BondiMDP?" →
 * "¿y cuántas sesiones?" → "¿y qué stack usa?") stays on BondiMDP; the entry that just
 * answered is passed so the next follow-up does not get the same answer again.
 */
function lastTurn(messages: AssistantAnswer[]): PrevTurn | undefined {
  const answered = messages.filter((m) => !m.streaming && m.decision.status === 'answer' && m.text);
  const prev = answered.at(-1);
  if (!prev || prev.decision.status !== 'answer') return undefined;
  const anchor = [...answered].reverse().find((m) => !isFollowUp(m.query)) ?? prev;
  return { query: anchor.query, answer: prev.text, topId: prev.decision.top.entry.id };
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
  tier: AssistantTier | null;
  progress: ProgressState;
  ready: { embed: boolean; llm: boolean };
  /** The conversation, oldest first. */
  messages: AssistantAnswer[];
  clearConversation: () => void;
  notice: string | null;
  query: string;
  setQuery: (q: string) => void;
  pctLoaded: number;
  totalMb: number;
  isDownloading: boolean;
  statusText: string;
  prepare: () => void;
  ask: (raw: string) => Promise<void>;
  handoffToContact: (question: string) => void;
}

const AssistantContext = createContext<AssistantContextValue | null>(null);

function scheduleIdle(fn: () => void) {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
  };
  if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 1500 });
  else window.setTimeout(fn, 200);
}

export function AssistantProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const t = STATUS_COPY[locale];
  const tRef = useRef(t);
  const [open, setOpenState] = useState(false);
  const [panelOpen, setPanelOpenState] = useState(false);
  const panelOpenRef = useRef(false);
  const [view, setView] = useState<PaletteView>('commands');
  const [tier, setTier] = useState<AssistantTier | null>(null);
  const [progress, setProgress] = useState<ProgressState>({
    embed: { loaded: 0, total: 0 },
    llm: { loaded: 0, total: 0 },
  });
  const [ready, setReady] = useState({ embed: false, llm: false });
  const [messages, setMessages] = useState<AssistantAnswer[]>([]);
  const messagesRef = useRef<AssistantAnswer[]>([]);
  const hydratedRef = useRef(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const startedRef = useRef(false);
  const workerRef = useRef<Worker | null>(null);
  const indexRef = useRef<AssistantIndex | null>(null);
  const nextIdRef = useRef(1);
  const readyRef = useRef(ready);
  const answeredCuratedRef = useRef(false);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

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

  /** Update one message of the conversation by id. */
  const patch = useCallback((id: number, fn: (m: AssistantAnswer) => AssistantAnswer) => {
    setMessages((list) => list.map((m) => (m.id === id ? fn(m) : m)));
  }, []);

  const loadIndex = useCallback(async () => {
    if (!indexRef.current) {
      const res = await fetch('/assistant/index.json');
      indexRef.current = (await res.json()) as AssistantIndex;
    }
    return indexRef.current;
  }, []);

  /** Intent-driven prefetch: hover/focus on an Ask Nico door, or ⌘K. Never on page load. */
  const prepare = useCallback(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    scheduleIdle(async () => {
      void loadIndex();
      const detected = await detectTier();
      setTier(detected);
      if (detected === 'lexical') return;

      const worker = new Worker(new URL('./assistant.worker.ts', import.meta.url), {
        type: 'module',
      });
      workerRef.current = worker;
      worker.onmessage = (event: MessageEvent<WorkerOut>) => {
        const msg = event.data;
        if (msg.type === 'progress') {
          setProgress((p) => ({
            ...p,
            [msg.stage]: { loaded: msg.loaded, total: msg.total },
          }));
        } else if (msg.type === 'ready') {
          setReady((r) => ({ ...r, [msg.stage]: true }));
          if (msg.stage === 'llm' && answeredCuratedRef.current) {
            setNotice(tRef.current.llmReady);
          }
        } else if (msg.type === 'result') {
          const lang = msg.lang;
          patch(msg.id, (a) => ({
            ...a,
            lang,
            decision: msg.decision,
            mode: msg.generating ? 'llm' : 'curated',
            streaming: msg.generating,
            text:
              msg.generating || msg.decision.status !== 'answer' ? '' : msg.decision.top.entry.a[lang],
          }));
        } else if (msg.type === 'token') {
          if (!STREAM_UNVERIFIED) return;
          patch(msg.id, (a) => ({ ...a, text: a.text + msg.text }));
        } else if (msg.type === 'done') {
          patch(msg.id, (a) => ({ ...a, streaming: false, text: msg.text, mode: msg.mode }));
        } else if (msg.type === 'error' && !msg.id) {
          // Loading failed (WebGPU lost, quota, network): stay in light mode instead of a stuck bar.
          setTier('lexical');
          worker.terminate();
          workerRef.current = null;
        } else if (msg.type === 'error' && msg.id) {
          // The model failed mid-answer: fall back to the curated answer for the same question.
          const failedId = msg.id;
          void loadIndex().then((index) =>
            patch(failedId, (a) => {
              const decision = decide(a.query, lexicalSearch(a.query, index.entries), LEXICAL_THRESHOLD);
              return {
                ...a,
                decision,
                streaming: false,
                mode: 'curated',
                text: decision.status === 'answer' ? decision.top.entry.a[a.lang] : '',
              };
            }),
          );
        }
      };
      worker.postMessage({ type: 'prepare', llm: true });
    });
  }, [loadIndex, patch]);

  useEffect(() => () => workerRef.current?.terminate(), []);

  // Never both surfaces at once: opening one closes the other.
  const setOpen = useCallback((value: boolean) => {
    if (value) {
      panelOpenRef.current = false;
      setPanelOpenState(false);
    }
    setOpenState(value);
  }, []);

  const setPanelOpen = useCallback(
    (value: boolean) => {
      if (value) {
        prepare();
        setOpenState(false);
      }
      panelOpenRef.current = value;
      setPanelOpenState(value);
    },
    [prepare],
  );

  const openPalette = useCallback(
    (next: PaletteView = 'commands') => {
      prepare();
      setView(next);
      setOpen(true);
    },
    [prepare, setOpen],
  );

  const clearConversation = useCallback(() => {
    setMessages([]);
    setNotice(null);
    setView('chat');
  }, []);

  // Global ⌘K / Ctrl+K shortcut
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        prepare();
        setView('commands');
        panelOpenRef.current = false;
        setPanelOpenState(false);
        setOpenState((value) => !value);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prepare]);

  const ask = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      if (!q) return;
      prepare();
      setNotice(null);
      // Answer where the visitor asked: the panel stays the panel; otherwise the
      // palette switches to its Conversación tab.
      if (!panelOpenRef.current) {
        setQuery('');
        setView('chat');
        setOpen(true);
      }

      const id = nextIdRef.current++;
      const lang = detectLang(q, locale);
      const prev = lastTurn(messagesRef.current);
      const worker = workerRef.current;
      if (worker && readyRef.current.embed) {
        setMessages((list) => [
          ...list,
          {
            id,
            query: q,
            lang,
            decision: { status: 'offtopic', reason: 'empty' },
            text: '',
            mode: 'llm',
            streaming: true,
          },
        ]);
        worker.postMessage({ type: 'ask', id, query: q, siteLang: locale, prev });
        return;
      }

      // Light mode (or model still downloading): instant curated answer via lexical search.
      const index = await loadIndex();
      const hits = searchWithContext(q, prev, (text) => lexicalSearch(text, index.entries), LEXICAL_THRESHOLD);
      const decision = decide(q, hits, LEXICAL_THRESHOLD);
      answeredCuratedRef.current = true;
      setMessages((list) => [
        ...list,
        {
          id,
          query: q,
          lang,
          decision,
          text: decision.status === 'answer' ? decision.top.entry.a[lang] : '',
          mode: 'curated',
          streaming: false,
        },
      ]);
    },
    [loadIndex, prepare, locale, setOpen],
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

  const loadedMb = Math.round((progress.embed.loaded + progress.llm.loaded) / 1e6);
  const totalMb = ASSISTANT_EMBEDDER_MB + ASSISTANT_LLM.mb;
  const pctLoaded = Math.min(99, Math.round((loadedMb / totalMb) * 100));
  const isDownloading = tier === 'full' && !ready.llm;

  const statusText =
    tier === null
      ? t.idle
      : tier === 'lexical'
        ? t.lexical
        : ready.llm
          ? t.ready(ASSISTANT_LLM.label)
          : t.loading(pctLoaded, totalMb);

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
        tier,
        progress,
        ready,
        messages,
        clearConversation,
        notice,
        query,
        setQuery,
        pctLoaded,
        totalMb,
        isDownloading,
        statusText,
        prepare,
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
