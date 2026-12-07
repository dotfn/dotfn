'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronUp, Printer, Search, Share2, X } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { LocaleSwitch } from '@/components/ui/locale-switch';
import { useLocale } from '@/components/i18n/locale-provider';
import { localizePath } from '@/lib/i18n/config';
import { cn } from '@/lib/cn';
import { playSearchHit, playSearchMiss, playSearchStep, setExclusiveSoundCue } from '@/lib/sound';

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
    copied: '¡Link copiado!',
    noMatch: 'Sin coincidencias:',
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
    copied: 'Link copied!',
    noMatch: 'No matches:',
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
  /** Last search outcome that made a sound, so typing more letters doesn't replay a hit. */
  const lastOutcomeRef = useRef<'hit' | 'miss' | null>(null);
  /** Consecutive attempts without a match (new terms or Enter): drives the escalation. */
  const missStreakRef = useRef(0);
  const fieldRef = useRef<HTMLDivElement>(null);

  /**
   * "Still nothing" feedback, stronger on every new attempt (capped at 3): sound, a horizontal
   * shake of the field (skipped under reduced motion) and a short vibration where supported.
   */
  const signalMiss = useCallback(() => {
    missStreakRef.current += 1;
    const level = Math.min(3, missStreakRef.current) as 1 | 2 | 3;
    playSearchMiss(level);
    const field = fieldRef.current;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (field && !reduced) {
      const d = 3 + level * 2;
      field.animate(
        [
          { transform: 'translateX(0)' },
          { transform: `translateX(-${d}px)` },
          { transform: `translateX(${d}px)` },
          { transform: `translateX(-${d * 0.6}px)` },
          { transform: `translateX(${d * 0.6}px)` },
          { transform: `translateX(-${d * 0.25}px)` },
          { transform: 'translateX(0)' },
        ],
        { duration: 300 + level * 60, easing: 'cubic-bezier(0.36, 0.07, 0.19, 0.97)' },
      );
    }
    navigator.vibrate?.(level === 1 ? 30 : level === 2 ? [30, 40, 30] : [50, 40, 50, 40, 80]);
  }, []);

  // On the CV only the search speaks (match, no match, step); every other cue stays silent.
  useEffect(() => {
    setExclusiveSoundCue('search');
    return () => setExclusiveSoundCue(null);
  }, []);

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
        lastOutcomeRef.current = null;
        missStreakRef.current = 0;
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
      // A hit sounds once when it appears; a miss answers every new attempt, louder each time.
      const outcome = matchesRef.current.length ? 'hit' : 'miss';
      if (outcome === 'hit') {
        missStreakRef.current = 0;
        if (lastOutcomeRef.current !== 'hit') playSearchHit();
      } else {
        signalMiss();
      }
      lastOutcomeRef.current = outcome;
    },
    [clearHighlights, signalMiss],
  );

  const activate = useCallback((delta: 1 | -1) => {
    const matches = matchesRef.current;
    if (!matches.length) return;
    playSearchStep(delta);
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
        // Insisting with Enter on a term that has no matches counts as another attempt.
        if (lastOutcomeRef.current === 'miss' && !matchesRef.current.length) signalMiss();
        else activate(event.shiftKey ? -1 : 1);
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
  }, [activate, highlight, signalMiss]);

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

  const hasMatches = count !== '' && count !== '0/0';
  const noMatch = count === '0/0';

  return (
    // Floating glass pill centered at the bottom of the screen (the Ask Nico pill moves up
    // above it where the two would touch: `.ask-dock` rule in globals.css).
    // Layout: back · search (result stepper lives inside it, only while there are results)
    // · one quiet icon group for the page actions.
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-3 z-[60] flex justify-center px-3 sm:bottom-5">
      <div
        role="search"
        data-floating-toolbar
        className="cv-toolbar pointer-events-auto flex w-full max-w-[600px] items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-glass)] p-1.5 shadow-[var(--card-highlight),var(--shadow-float)] backdrop-blur-md"
      >
        <Button
          href={localizePath('/', locale)}
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={t.back}
          title={t.backTitle}
          className="shrink-0"
        >
          <ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" />
        </Button>

        <div ref={fieldRef} className="relative flex min-w-0 flex-1 items-center">
          <Search
            size={16}
            strokeWidth={1.75}
            className={cn(
              'pointer-events-none absolute left-3.5 transition-colors duration-[var(--dur-micro)]',
              noMatch ? 'text-[var(--danger-ink)]' : 'text-[var(--ink-muted)]',
            )}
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
            aria-invalid={noMatch || undefined}
            className={cn(
              noMatch && 'cv-search-miss',
              'input-recessed min-h-11 w-full rounded-full py-2 pl-10 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] lg:min-h-9 lg:text-sm',
              hasMatches ? 'pr-[9.5rem] lg:pr-32' : hasQuery ? 'pr-20 lg:pr-16' : 'pr-3',
            )}
          />
          <div className="absolute right-1 flex items-center">
            {count ? (
              <span
                className={cn(
                  'tabular-nums px-1.5 font-[family-name:var(--font-mono)] text-xs transition-colors duration-[var(--dur-micro)]',
                  noMatch ? 'font-semibold text-[var(--danger-ink)]' : 'text-[var(--ink-muted)]',
                )}
                aria-live="polite"
              >
                {noMatch ? <span className="sr-only">{t.noMatch} </span> : null}
                {count}
              </span>
            ) : null}
            {hasMatches ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  onClick={() => activate(-1)}
                  aria-label={t.prev}
                  title={`${t.prevTitle} (Shift + Enter)`}
                  className="h-9 w-9 lg:h-7 lg:w-7"
                >
                  <ChevronUp size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  onClick={() => activate(1)}
                  aria-label={t.next}
                  title={`${t.nextTitle} (Enter)`}
                  className="h-9 w-9 lg:h-7 lg:w-7"
                >
                  <ChevronDown size={16} strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </>
            ) : null}
            {hasQuery ? (
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                onClick={reset}
                aria-label={t.clear}
                title={`${t.clear} (Esc)`}
                className="h-9 w-9 text-[var(--ink-muted)] lg:h-7 lg:w-7"
              >
                <X size={16} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </div>

        {/* Page actions. While searching on a phone they step aside so the field has room. */}
        <div
          className={cn(
            'flex shrink-0 items-center gap-0.5 border-l border-[var(--hairline)] pl-1',
            hasQuery && 'max-sm:hidden',
          )}
        >
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={() => window.print()}
            title={t.print}
            aria-label={t.print}
          >
            <Printer size={16} strokeWidth={1.75} aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={share}
            title={copied ? t.copied : t.share}
            aria-label={copied ? t.copied : t.share}
            className={copied ? 'text-[var(--accent-ink)]' : undefined}
          >
            {copied ? (
              <Check size={16} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Share2 size={16} strokeWidth={1.75} aria-hidden="true" />
            )}
          </Button>
          <span className="sr-only" aria-live="polite">
            {copied ? t.copied : ''}
          </span>
          {/* Under 640px the language switch sits at the top of the CV (CVHeader). */}
          <LocaleSwitch id="cv-toolbar" compact className="hidden sm:inline-flex" />
          <ThemeToggle id="themeToggleCV" variant="ghost" />
        </div>
      </div>
    </div>
  );
}
