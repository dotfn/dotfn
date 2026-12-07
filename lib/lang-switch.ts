// Language switch continuity: the page swaps its words in place (one `lang-switch` View
// Transition, see globals.css) and the reader stays where they were. Ids are the same in
// both languages, so the anchor is the element with an id at the top of the viewport and
// its distance to it; the scroll ratio covers pages without a useful id.

import { keepScrollPosition } from '@/lib/nav-scroll';

export const LANG_SWITCH_TYPE = 'lang-switch';

type Anchor = { id: string | null; offset: number; ratio: number };

let pending: Anchor | null = null;

function probeLine(): number {
  const header = document.querySelector('header');
  const bottom = header ? header.getBoundingClientRect().bottom : 0;
  return Math.max(0, bottom) + 8;
}

/** Remembers where the reader is, right before the switch navigation starts. */
export function captureLangAnchor(): void {
  const line = probeLine();
  let best: HTMLElement | null = null;
  let bestTop = -Infinity;
  for (const el of document.querySelectorAll<HTMLElement>('main [id], footer[id], #site-footer')) {
    if (!el.id || el.offsetParent === null) continue;
    const rect = el.getBoundingClientRect();
    if (rect.height === 0) continue;
    // The innermost element crossing the probe line wins (largest top still above it).
    if (rect.top <= line && rect.bottom > line && rect.top >= bestTop) {
      best = el;
      bestTop = rect.top;
    }
  }
  const max = document.documentElement.scrollHeight - window.innerHeight;
  pending = {
    id: best?.id ?? null,
    offset: best ? best.getBoundingClientRect().top : 0,
    ratio: max > 0 ? window.scrollY / max : 0,
  };
  keepScrollPosition();
}

/**
 * Puts the reader back on the same spot in the new language. Runs in a layout effect of the
 * new tree, before the View Transition snapshots the new page.
 */
export function restoreLangAnchor(): void {
  const anchor = pending;
  pending = null;
  if (!anchor) return;
  keepDocumentInTransition();
  const el = anchor.id ? document.getElementById(anchor.id) : null;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const top = el
    ? window.scrollY + el.getBoundingClientRect().top - anchor.offset
    : anchor.ratio * max;
  const y = Math.max(0, Math.min(max, top));
  window.scrollTo({ top: y, behavior: 'instant' });
  keepScrollPosition(y);
}

/**
 * React drops the document root from a View Transition when no <ViewTransition> inside it
 * changed, and a language change remounts the whole tree (the root layout's `lang` param
 * changes), so without this only the header would animate and the page would cut. React skips
 * that only when <html> already names itself, and it checks after layout effects, which is
 * where this runs (language switch, or back/forward across languages). The inline name is
 * removed once the transition is over.
 */
export function keepDocumentInTransition(): void {
  const root = document.documentElement;
  root.style.viewTransitionName = 'root';
  window.setTimeout(() => {
    if (root.style.viewTransitionName === 'root') root.style.viewTransitionName = '';
  }, 900);
}

