import type { Metadata, Viewport } from 'next';
import { DocumentShell } from '@/components/document-shell';
import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from '@/lib/i18n/config';
import type { Copy } from '@/lib/i18n/copy';
import { SITE_URL } from '@/lib/site';
import '../globals.css';

const COPY: Copy<{ title: string; description: string; manifest: string }> = {
  es: {
    title: 'Nicolás Jiménez (dotfn) · Full Stack en Mar del Plata',
    description:
      'Full Stack Engineer en Grupo Becon. IA aplicada, diseño y código de punta a punta. Cofundador de BondiMDP (22,9k usuarios en 90 días) desde Mar del Plata.',
    manifest: '/site.webmanifest',
  },
  en: {
    title: 'Nicolás Jiménez (dotfn) · Full Stack Engineer in Argentina',
    description:
      'Full Stack Engineer at Grupo Becon. Applied AI, design and code, end to end. Co-founder of BondiMDP (22.9k users in 90 days), based in Mar del Plata.',
    manifest: '/site.en.webmanifest',
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

async function localeFrom(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  return isLocale(lang) ? lang : DEFAULT_LOCALE;
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const t = COPY[await localeFrom(params)];
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.title, template: '%s · dotfn' },
    description: t.description,
    icons: {
      icon: [
        { url: '/favicon.svg', type: 'image/svg+xml' },
        { url: '/favicon.ico', sizes: 'any' },
      ],
      apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    },
    manifest: t.manifest,
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Android Chrome: the keyboard resizes the layout so fixed sheets (Ask Nico) sit above it.
  interactiveWidget: 'resizes-content',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fcfcfc' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0a07' },
  ],
};

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const locale = await localeFrom(params);
  return (
    <DocumentShell locale={locale}>{children}</DocumentShell>
  );
}
