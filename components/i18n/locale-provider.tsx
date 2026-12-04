'use client';

import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config';
import { MOTION_DUR } from '@/lib/motion';

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

// Mirrors LANG_SWITCH_FLAG in components/ui/locale-switch.tsx (kept here to avoid a cycle).
const LANG_SWITCH_FLAG = 'dotfn:lang-switch';

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  // Second half of the language switch: the page faded out under `.lang-leaving`;
  // once the new locale renders, fade it back in under `.lang-entering`.
  useEffect(() => {
    const root = document.documentElement;
    let flagged = false;
    try {
      flagged = sessionStorage.getItem(LANG_SWITCH_FLAG) === '1';
      sessionStorage.removeItem(LANG_SWITCH_FLAG);
    } catch {
      // storage blocked
    }
    if (!flagged && !root.classList.contains('lang-leaving')) return;
    root.classList.remove('lang-leaving');
    root.classList.add('lang-entering');
    const timer = window.setTimeout(
      () => root.classList.remove('lang-entering'),
      MOTION_DUR.base * 1000 + 40,
    );
    return () => window.clearTimeout(timer);
  }, [locale]);

  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

/** Current locale in Client Components. */
export function useLocale(): Locale {
  return useContext(LocaleContext);
}
