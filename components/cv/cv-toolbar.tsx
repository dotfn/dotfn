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
      // fall through to the legacy path below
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
    const root = document.querySelector<HTMLElement>('.cv-page');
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
      const root = document.querySelector<HTMLElement>('.cv-page');
      if (term.length < 3 || !root) {
        setCount('');
        return;
      }

      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentNode as HTMLElement | null;
          if (!parent || ['SCRIPT', 'STYLE', 'MARK'].includes(parent.nodeName)) return NodeFilter.FILTER_REJECT;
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
          if (index > lastIndex) fragment.appendChild(document.createTextNode(text.slice(lastIndex, index)));
          const mark = document.createElement('mark');
          mark.className = 'search-hit';
          mark.textContent = text.slice(index, index + term.length);
          fragment.appendChild(mark);
          matchesRef.current.push(mark);
          lastIndex = index + term.length;
        }
        if (lastIndex < text.length) fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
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
        await navigator.share({ title: 'dotfn - Curriculum Vitae', text: 'Curriculum Vitae de Nicolás Jiménez, Frontend Developer.', url });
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
    <div className="toolbar no-print" role="search">
      <div className="toolbar-inner">
        <Link href="/" className="btn-back-cv tool-btn tool-icon" aria-label="Volver a la página principal" title="Volver al Inicio">
          <ArrowLeft size={16} />
        </Link>

        <div className="search-wrap">
          <Search size={16} className="search-icon-inside" aria-hidden="true" />
          <input
            ref={inputRef}
            id="searchInput"
            type="text"
            placeholder="Buscar en el CV: React, UX, BondiMDP…"
            autoComplete="off"
            enterKeyHint="search"
            aria-label="Buscar en el CV"
          />
          <span className="search-count" id="searchCount" aria-live="polite">
            {count}
          </span>
          <button type="button" className={`clear-btn ${hasQuery ? 'visible' : ''}`} onClick={reset} aria-label="Limpiar búsqueda">
            <X size={16} />
          </button>
        </div>

        <div className="search-nav">
          <button type="button" className="tool-btn tool-icon" onClick={() => activate(-1)} aria-label="Resultado anterior" title="Anterior">
            <ChevronUp size={16} />
          </button>
          <button type="button" className="tool-btn tool-icon" onClick={() => activate(1)} aria-label="Resultado siguiente" title="Siguiente">
            <ChevronDown size={16} />
          </button>
        </div>

        <button type="button" className="tool-btn print-btn" onClick={() => window.print()} title="Imprimir o guardar como PDF">
          <Printer size={16} aria-hidden="true" /> <span>PDF</span>
        </button>
        <button type="button" className="tool-btn share-btn" onClick={share} title="Compartir CV" aria-label="Compartir CV">
          <Share2 size={16} aria-hidden="true" /> <span>{copied ? '¡Copiado!' : 'Compartir'}</span>
        </button>
        <ThemeToggle id="themeToggleCV" className="theme-toggle-cv" />
      </div>
    </div>
  );
}
