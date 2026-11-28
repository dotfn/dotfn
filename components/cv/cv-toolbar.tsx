'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronDown, ChevronUp, Printer, Search, Share2, X } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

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
          title: 'dotfn · Curriculum Vitae',
          text: 'Curriculum Vitae de Nicolás Jiménez, Full Stack Engineer.',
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

  const btnBase =
    'inline-flex items-center justify-center gap-2 min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 px-3 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] text-sm font-medium text-[var(--ink-secondary)] no-underline cursor-pointer transition-[border-color,color,transform] duration-[var(--dur-fast)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.97]';

  return (
    <div
      className="no-print sticky top-0 z-50 border-b border-[var(--hairline)] bg-[var(--surface-glass)] backdrop-blur-md"
      role="search"
    >
      <div className="mx-auto flex max-w-[780px] items-center gap-2 px-4 py-3">
        <Link
          href="/"
          className={`${btnBase} min-w-11 lg:min-w-9 px-0`}
          aria-label="Volver a la página principal"
          title="Volver al Inicio"
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </Link>

        <div className="relative flex flex-1 items-center">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 text-[var(--ink-muted)]"
            aria-hidden="true"
          />
          <label htmlFor="searchInput" className="sr-only">
            Buscar en el CV
          </label>
          <input
            ref={inputRef}
            id="searchInput"
            type="text"
            placeholder="Buscar en el CV…"
            autoComplete="off"
            enterKeyHint="search"
            className={`min-h-11 w-full rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] py-2 pl-10 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-ink)] lg:min-h-9 lg:text-sm ${hasQuery ? 'pr-20' : 'pr-3'}`}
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
            <button
              type="button"
              onClick={reset}
              aria-label="Limpiar búsqueda"
              className="absolute right-1 inline-flex min-h-9 min-w-9 items-center justify-center rounded-[var(--radius-xs)] text-[var(--ink-muted)] cursor-pointer hover:text-[var(--ink-primary)]"
            >
              <X size={15} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="hidden items-center gap-1 sm:flex">
          <button
            type="button"
            className={`${btnBase} min-w-9 px-0`}
            onClick={() => activate(-1)}
            aria-label="Resultado anterior"
            title="Anterior"
          >
            <ChevronUp size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${btnBase} min-w-9 px-0`}
            onClick={() => activate(1)}
            aria-label="Resultado siguiente"
            title="Siguiente"
          >
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          className={btnBase}
          onClick={() => window.print()}
          title="Imprimir o guardar como PDF"
          aria-label="Imprimir o guardar como PDF"
        >
          <Printer size={16} aria-hidden="true" />
          <span className="hidden sm:inline">PDF</span>
        </button>

        <button
          type="button"
          className={btnBase}
          onClick={share}
          title="Compartir CV"
          aria-label="Compartir CV"
        >
          <Share2 size={16} aria-hidden="true" />
          <span className="hidden sm:inline">{copied ? '¡Copiado!' : 'Compartir'}</span>
        </button>

        <ThemeToggle id="themeToggleCV" />
      </div>
    </div>
  );
}
