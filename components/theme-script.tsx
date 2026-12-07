'use client';

import { THEME_INIT_SCRIPT } from '@/lib/theme';

/**
 * Blocking theme script (THEME_INIT_SCRIPT) for <head>: sets data-theme before first paint.
 *
 * The server sends it as JavaScript so it runs while the HTML is parsed. When React renders
 * it in the browser (a root layout remount, e.g. switching /cv to /en/cv), it becomes an inert
 * `text/plain` block: scripts rendered by React never run, and React warns about executable
 * ones. ThemeProvider re-applies the theme after such a remount. suppressHydrationWarning
 * covers the type difference during hydration (Next.js "Preventing flash" guide pattern).
 */
export function ThemeScript() {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
    />
  );
}
