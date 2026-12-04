import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Caveat, Geist_Mono, Urbanist } from 'next/font/google';
import { Providers } from '@/components/providers';
import { AskNicoDock } from '@/components/assistant/ask-nico';
import { HTML_LANG, type Locale } from '@/lib/i18n/config';
import { getAssistantFaq } from '@/lib/assistant/faq';

const urbanist = Urbanist({
  subsets: ['latin'],
  variable: '--font-urbanist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

// Grease-pencil notes on the #quien contact strip only; not preloaded so it never blocks first paint.
const caveat = Caveat({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-caveat',
  display: 'swap',
  preload: false,
});

const SKIP: Record<Locale, string> = { es: 'Saltar al contenido', en: 'Skip to content' };

/**
 * The <html> document: fonts, skip link, providers and analytics. Shared by the root
 * `[lang]` layout and `app/global-not-found.tsx` so a 404 looks like every other page.
 */
export function DocumentShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = { skip: SKIP[locale] };
  return (
    <html
      lang={HTML_LANG[locale]}
      suppressHydrationWarning
      className={`${urbanist.variable} ${geistMono.variable} ${caveat.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-[var(--radius-sm)] focus:bg-[var(--accent-fill)] focus:px-4 focus:py-2 focus:font-[family-name:var(--font-sans)] focus:text-sm focus:font-semibold focus:text-[var(--accent-on-fill)] focus:shadow-[var(--shadow-float)] focus:outline-2 focus:outline-offset-3 focus:outline-[var(--focus-ring)]"
        >
          {t.skip}
        </a>
        <Providers locale={locale} faq={getAssistantFaq()}>
          {children}
          <AskNicoDock />
        </Providers>
        {process.env.VERCEL ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
