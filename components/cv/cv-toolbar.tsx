'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Printer, Search, Share2, X } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { LocaleSwitch } from '@/components/ui/locale-switch';
import { useLocale } from '@/components/i18n/locale-provider';
import { localizePath } from '@/lib/i18n/config';

const TOOLBAR_COPY = {
  es: {
    shareTitle: 'dotfn · Curriculum Vitae',
    shareText: 'Curriculum Vitae de Nicolás Jiménez, Full Stack Engineer.',
    back: 'Volver a la página principal',
    backTitle: 'Volver al Inicio',
    search: 'Buscar en el CV',
    clear: 'Limpiar búsqueda',
    prev: 'Resultado anterior',
    prevTitle: 'Anterior',
    next: 'Resultado siguiente',
    nextTitle: 'Siguiente',
    print: 'Imprimir o guardar como PDF',
    share: 'Compartir CV',
    copied: '¡Copiado!',
    shareShort: 'Compartir',
  },
  en: {
    shareTitle: 'dotfn · CV',
    shareText: 'CV of Nicolás Jiménez, Full Stack Engineer.',
    back: 'Back to the home page',
    backTitle: 'Back to Home',
    search: 'Search the CV',
    clear: 'Clear search',
    prev: 'Previous result',
    prevTitle: 'Previous',
    next: 'Next result',
    nextTitle: 'Next',
    print: 'Print or save as PDF',
    share: 'Share CV',
    copied: 'Copied!',
    shareShort: 'Share',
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

export function CVToolbar() {
  const locale = useLocale();
  const t = TOOLBAR_COPY[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const matchesRef = useRef<HTMLElement[]>([]);
  const indexRef = useRef(-1);
  const [count, setCount] = useState('');
  const [hasQuery, setHasQuery] = useState(false);
  const [copied, setCopied] = useState(false);

  const clearHighlights = useCallback(() => {
    const root = document.querySelector<HTMLElement>('.cv-sheet');
    if (!root) return;
    root.querySelectorAll('mark.search-hit').forEach((mark) => {
      const parent = mark.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(mark.textContent ?? ''), mark);
      parent.normalize();
    });
    matchesRef.current = [];
    indexRef.current = -1;
  }, []);

  const highlight = useCallback(
    (term: string) => {
      clearHighlights();
      const root = document.querySelector<HTMLElement>('.cv-sheet');
      if (term.length < 3 || !root) {
        setCount('');
        return;
      }

      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentNode as HTMLElement | null;
          if (!parent || ['SCRIPT', 'STYLE', 'MARK'].includes(parent.nodeName))
            return NodeFilter.FILTER_REJECT;
          if (!node.nodeValue?.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });

      const nodes: Text[] = [];
      let node: Node | null;
      while ((node = walker.nextNode())) nodes.push(node as Text);

      const lower = term.toLowerCase();
      nodes.forEach((textNode) => {
        const text = textNode.nodeValue ?? '';
        const lowerText = text.toLowerCase();
        if (!lowerText.includes(lower)) return;

        const fragment = document.createDocumentFragment();
        let lastIndex = 0;
        let index: number;
        while ((index = lowerText.indexOf(lower, lastIndex)) !== -1) {
          if (index > lastIndex)
            fragment.appendChild(document.createTextNode(text.slice(lastIndex, index)));
          const mark = document.createElement('mark');
          mark.className = 'search-hit';
          mark.textContent = text.slice(index, index + term.length);
          fragment.appendChild(mark);
          matchesRef.current.push(mark);
          lastIndex = index + term.length;
        }
        if (lastIndex < text.length)
          fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
        textNode.parentNode?.replaceChild(fragment, textNode);
      });

      setCount(matchesRef.current.length ? `1/${matchesRef.current.length}` : '0/0');
    },
    [clearHighlights],
  );

  const activate = useCallback((delta: number) => {
    const matches = matchesRef.current;
    if (!matches.length) return;
    matches.forEach((match) => match.classList.remove('active'));
    indexRef.current = (indexRef.current + delta + matches.length) % matches.length;
    const active = matches[indexRef.current];
    active?.classList.add('active');
    active?.scrollIntoView({ block: 'center' });
    setCount(`${indexRef.current + 1}/${matches.length}`);
  }, []);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onInput = () => {
      setHasQuery(input.value.length > 0);
      clearTimeout(timer);
      timer = setTimeout(() => highlight(input.value.trim()), 200);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        activate(event.shiftKey ? -1 : 1);
      }
    };
    input.addEventListener('input', onInput);
    input.addEventListener('keydown', onKeyDown);

    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === '/' && document.activeElement !== input) {
        event.preventDefault();
        input.focus();
      } else if (event.key === 'Escape' && input.value) {
        input.value = '';
        setHasQuery(false);
        highlight('');
        input.blur();
      }
    };
    document.addEventListener('keydown', onGlobalKeyDown);

    return () => {
      clearTimeout(timer);
      input.removeEventListener('input', onInput);
      input.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keydown', onGlobalKeyDown);
    };
  }, [activate, highlight]);

  const reset = () => {
    if (inputRef.current) inputRef.current.value = '';
    setHasQuery(false);
    highlight('');
    inputRef.current?.focus();
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: t.shareTitle,
          text: t.shareText,
          url,
        });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
      }
    }
    if (await copyToClipboard(url)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="no-print sticky top-0 z-50 border-b border-[var(--hairline)] bg-[var(--surface-glass)] px-4 py-3 backdrop-blur-md sm:px-6"
      role="search"
    >
      <div className="mx-auto flex max-w-[780px] items-center gap-2">
        <Button
          href={localizePath('/', locale)}
          variant="secondary"
          size="sm"
          iconOnly
          aria-label={t.back}
          title={t.backTitle}
          className="shrink-0"
        >
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
        </Button>

        <div className="relative flex flex-1 items-center">
          <Search
            size={16}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-3 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <label htmlFor="searchInput" className="sr-only">
            {t.search}
          </label>
          <input
            ref={inputRef}
            id="searchInput"
            type="text"
            placeholder={`${t.search}…`}
            autoComplete="off"
            enterKeyHint="search"
            className={`min-h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] py-2 pl-10 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus:border-[var(--accent-ink)] lg:min-h-9 lg:text-sm ${hasQuery ? 'pr-20' : 'pr-3'}`}
          />
          {count ? (
            <span
              className="tabular-nums pointer-events-none absolute right-10 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]"
              aria-live="polite"
            >
              {count}
            </span>
          ) : null}
          {hasQuery ? (
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              onClick={reset}
              aria-label={t.clear}
              className="absolute right-1 min-h-9 min-w-9 rounded-[var(--radius-xs)] text-[var(--ink-muted)] hover:bg-transparent hover:text-[var(--ink-primary)]"
            >
              <X size={16} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          ) : null}
        </div>

        <div className="hidden items-center gap-1 sm:flex">
          <Button
            variant="secondary"
            size="sm"
            iconOnly
            onClick={() => activate(-1)}
            aria-label={t.prev}
            title={t.prevTitle}
          >
            <ChevronUp size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            iconOnly
            onClick={() => activate(1)}
            aria-label={t.next}
            title={t.nextTitle}
          >
            <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.print()}
          title={t.print}
          aria-label={t.print}
          className="min-w-11 shrink-0 sm:min-w-0"
        >
          <Printer size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="hidden sm:inline">PDF</span>
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={share}
          title={t.share}
          aria-label={t.share}
          aria-live="polite"
          className="min-w-11 shrink-0 sm:min-w-0"
        >
          <Share2 size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="hidden sm:inline">{copied ? t.copied : t.shareShort}</span>
        </Button>

        <LocaleSwitch id="cv-toolbar" className="hidden sm:flex" />
        <ThemeToggle id="themeToggleCV" />
      </div>
    </div>
  );
}
