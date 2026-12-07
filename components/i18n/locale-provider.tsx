'use client';

import { createContext, useContext, useLayoutEffect, type ReactNode } from 'react';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config';
import { restoreLangAnchor } from '@/lib/lang-switch';

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  // After a language switch the new tree mounts here: put the reader back on the same spot
  // before the `lang-switch` View Transition captures the new page (no-op otherwise).
  useLayoutEffect(() => {
    restoreLangAnchor();
  }, [locale]);

  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

/** Current locale in Client Components. */
export function useLocale(): Locale {
  return useContext(LocaleContext);
}
