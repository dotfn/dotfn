import { ViewTransition, type ReactNode } from 'react';

/**
 * Route-level transition for every page: the shared dissolve (`.page` in globals.css), the
 * same motion as browser back/forward (history-view-transition.tsx) and the language switch.
 * `default="none"` keeps in-page updates (tabs, Suspense reveals) from animating the page.
 * Shared elements (a project's media, `project-media-{id}`) morph on top of this.
 */
export function PageViewTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
