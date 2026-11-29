import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { DocumentShell } from '@/components/document-shell';
import { NOT_FOUND_META, NotFoundView } from '@/components/not-found-view';
import { DEFAULT_LOCALE, LOCALE_HEADER, isLocale, type Locale } from '@/lib/i18n/config';
import { SITE_URL } from '@/lib/site';
import './globals.css';

// Unmatched URLs. The root layout lives under the dynamic `[lang]` segment, and Next.js
// cannot server-render a 404 inside it, so this full document renders the same 404 view
// with the language that proxy.ts resolved from the URL (/en/... or the Spanish root).
async function locale(): Promise<Locale> {
  const value = (await headers()).get(LOCALE_HEADER);
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export async function generateMetadata(): Promise<Metadata> {
  const lang = await locale();
  const t = NOT_FOUND_META[lang];
  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: t.title },
    description: t.description,
    icons: {
      icon: [
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon.ico', sizes: 'any' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
    manifest: lang === 'en' ? '/site.en.webmanifest' : '/site.webmanifest',
  };
}

export default async function GlobalNotFound() {
  const lang = await locale();
  return (
    <DocumentShell locale={lang}>
      <NotFoundView locale={lang} />
    </DocumentShell>
  );
}
