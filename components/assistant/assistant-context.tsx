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
  type AssistantIndex,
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

interface AssistantContextValue {
  dialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;
  inlineOpen: boolean;
  setInlineOpen: (open: boolean) => void;
  tier: AssistantTier | null;
  progress: ProgressState;
  ready: { embed: boolean; llm: boolean };
  answer: AssistantAnswer | null;
  notice: string | null;
  query: string;
  setQuery: (q: string) => void;
  pctLoaded: number;
  totalMb: number;
  isDownloading: boolean;
  statusText: string;
  prepare: () => void;
  ask: (raw: string, surface: 'inline' | 'dialog') => Promise<void>;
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
  const [dialogOpen, setDialogOpen] = useState(false);
  const [inlineOpen, setInlineOpen] = useState(false);
  const [tier, setTier] = useState<AssistantTier | null>(null);
  const [progress, setProgress] = useState<ProgressState>({
    embed: { loaded: 0, total: 0 },
    llm: { loaded: 0, total: 0 },
  });
  const [ready, setReady] = useState({ embed: false, llm: false });
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null);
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

  const loadIndex = useCallback(async () => {
    if (!indexRef.current) {
      const res = await fetch('/assistant/index.json');
      indexRef.current = (await res.json()) as AssistantIndex;
    }
    return indexRef.current;
  }, []);

  /** Intent-driven prefetch: viewport intersection, hover/focus, or ⌘K. */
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
          setAnswer((a) =>
            a && a.id === msg.id
              ? {
                  ...a,
                  lang,
                  decision: msg.decision,
                  mode: msg.generating ? 'llm' : 'curated',
                  streaming: msg.generating,
                  text:
                    msg.generating || msg.decision.status !== 'answer'
                      ? ''
                      : msg.decision.top.entry.a[lang],
                }
              : a,
          );
        } else if (msg.type === 'token') {
          if (!STREAM_UNVERIFIED) return;
          setAnswer((a) => (a && a.id === msg.id ? { ...a, text: a.text + msg.text } : a));
        } else if (msg.type === 'done') {
          setAnswer((a) =>
            a && a.id === msg.id
              ? { ...a, streaming: false, text: msg.text, mode: msg.mode }
              : a,
          );
        } else if (msg.type === 'error' && !msg.id) {
          // Loading failed (WebGPU lost, quota, network): stay in light mode instead of a stuck bar.
          setTier('lexical');
          worker.terminate();
          workerRef.current = null;
        } else if (msg.type === 'error' && msg.id) {
          // The model failed mid-answer: fall back to the curated answer for the same question.
          const failedId = msg.id;
          void loadIndex().then((index) =>
            setAnswer((a) => {
              if (!a || a.id !== failedId) return a;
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
  }, [loadIndex]);

  useEffect(() => () => workerRef.current?.terminate(), []);

  // Global ⌘K / Ctrl+K shortcut
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        prepare();
        setDialogOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [prepare]);

  const ask = useCallback(
    async (raw: string, surface: 'inline' | 'dialog') => {
      const q = raw.trim();
      if (!q) return;
      prepare();
      setNotice(null);
      setQuery(q);
      if (surface === 'inline') {
        setInlineOpen(true);
      } else {
        setDialogOpen(true);
      }

      const id = nextIdRef.current++;
      const lang = detectLang(q, locale);
      const worker = workerRef.current;
      if (worker && readyRef.current.embed) {
        setAnswer({
          id,
          query: q,
          lang,
          decision: { status: 'offtopic', reason: 'empty' },
          text: '',
          mode: 'llm',
          streaming: true,
        });
        worker.postMessage({ type: 'ask', id, query: q, siteLang: locale });
        return;
      }

      // Light mode (or model still downloading): instant curated answer via lexical search.
      const index = await loadIndex();
      const decision = decide(q, lexicalSearch(q, index.entries), LEXICAL_THRESHOLD);
      answeredCuratedRef.current = true;
      setAnswer({
        id,
        query: q,
        lang,
        decision,
        text: decision.status === 'answer' ? decision.top.entry.a[lang] : '',
        mode: 'curated',
        streaming: false,
      });
    },
    [loadIndex, prepare, locale],
  );

  // Support shareable ?preguntar=... deep link on first mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const initial = (params.get('preguntar') ?? params.get('ask'))?.trim();
    if (!initial) return;
    const timer = window.setTimeout(() => {
      void ask(initial, 'dialog');
    }, 0);
    return () => window.clearTimeout(timer);
  }, [ask]);

  const handoffToContact = useCallback((question: string) => {
    setDialogOpen(false);
    setInlineOpen(false);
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
  }, [locale]);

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
        dialogOpen,
        setDialogOpen,
        inlineOpen,
        setInlineOpen,
        tier,
        progress,
        ready,
        answer,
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
