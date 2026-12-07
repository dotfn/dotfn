'use client';

import { useEffect, useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';
import { parseLocalePath } from '@/lib/i18n/config';
import { keepDocumentInTransition } from '@/lib/lang-switch';
import { isScrollPositionKept, keepScrollPosition } from '@/lib/nav-scroll';

/*
 * Browser back / forward with the same dissolve as every link.
 *
 * React flushes a transition started inside a native `popstate` event synchronously (so the
 * browser can restore its state) and a synchronous update never gets a View Transition. Next
 * restores the route from inside that event, so back/forward used to cut. This catches the
 * event first (capture phase), keeps Next's listener from seeing it, and replays the very same
 * event one task later: Next restores the route exactly as before, but React now runs it as a
 * regular transition, with the same <ViewTransition> choreography as a link.
 *
 * The browser no longer restores the scroll on its own (`scrollRestoration = 'manual'`): each
 * history entry remembers where the reader was, and that spot is put back in a layout effect,
 * before the new page is captured, so it never jumps under the animation. Link navigations
 * start at the top from that same layout effect (see below).
 */

type Pending = { y: number; localeChanged: boolean };

const positions = new Map<string, number>();
let pending: Pending | null = null;
let committedPath = '';
let seenFirstCommit = false;
let installed = false;
let replaying = false;

function entryKey(): string {
  const nav = (window as Window & { navigation?: { currentEntry?: { key?: string } } }).navigation;
  return nav?.currentEntry?.key ?? `${location.pathname}${location.search}`;
}

function install() {
  if (installed) return;
  installed = true;
  committedPath = location.pathname;
  history.scrollRestoration = 'manual';

  let frame = 0;
  window.addEventListener(
    'scroll',
    () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        positions.set(entryKey(), window.scrollY);
      });
    },
    { passive: true },
  );

  window.addEventListener(
    'popstate',
    (event: PopStateEvent) => {
      if (replaying) return;
      const state = event.state as { __NA?: boolean } | null;
      // Only route changes written by the app router; hash-only steps stay native.
      if (!state?.__NA || location.pathname === committedPath) return;

      pending = {
        y: positions.get(entryKey()) ?? 0,
        localeChanged: parseLocalePath(location.pathname).locale !== parseLocalePath(committedPath).locale,
      };
      keepScrollPosition();

      // Without View Transitions there is nothing to gain from the replay: let Next run now.
      if (typeof document.startViewTransition !== 'function') return;
      event.stopImmediatePropagation();
      window.setTimeout(() => {
        replaying = true;
        try {
          window.dispatchEvent(new PopStateEvent('popstate', { state: event.state }));
        } finally {
          replaying = false;
        }
      }, 0);
    },
    { capture: true },
  );
}

export function HistoryViewTransition() {
  const pathname = usePathname();

  useEffect(() => {
    install();
  }, []);

  useLayoutEffect(() => {
    const firstCommit = !seenFirstCommit;
    seenFirstCommit = true;
    committedPath = location.pathname;
    const restore = pending;
    pending = null;
    if (!restore) {
      // A new link navigation opens at the top. Next would scroll there a moment later, but
      // React only pairs a shared element (a project's media flying into the case hero) when
      // the destination is on screen at this point, so a card clicked far down the page
      // would never fly. Doing it here, instantly, lands the hero in view first.
      if (!firstCommit && !location.hash && !isScrollPositionKept()) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
      return;
    }
    // Across languages the whole tree remounts: keep <html> in the transition.
    if (restore.localeChanged) keepDocumentInTransition();
    window.scrollTo({ top: restore.y, behavior: 'instant' });
    keepScrollPosition(window.scrollY);
  }, [pathname]);

  return null;
}
