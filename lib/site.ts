import type { Metadata } from 'next';
import { DEFAULT_LOCALE, LOCALES, OG_LOCALE, localizePath, type Locale } from './i18n/config';

export const SITE_URL = 'https://dotfn.dev';
export const SITE_NAME = 'dotfn';
export const PUBLIC_CITY = 'Mar del Plata';
export const PUBLIC_LOCATION = 'Mar del Plata, Argentina'; // TODO(nicolas): confirmar ciudad pública (Mar del Plata vs Buenos Aires)
// TODO(nicolas): confirmar método de verificación de Google Search Console (DNS vs meta google-site-verification)
export const DEFAULT_OG_IMAGE = '/opengraph-image';
export const OG_IMAGE_ALT: Record<Locale, string> = {
  es: 'Nicolás Jiménez (dotfn) · Diseño, código e IA de punta a punta · Full Stack con mentalidad Forward Deployed',
  en: 'Nicolás Jiménez (dotfn) · Design, code and AI end to end · Full Stack with a Forward Deployed mindset',
};

/** Absolute URL for an internal route path, localized (`/proyectos/x` → `https://dotfn.dev/en/projects/x`). */
export function canonical(path = '/', locale: Locale = DEFAULT_LOCALE) {
  return new URL(localizePath(path, locale), SITE_URL).toString();
}

/** hreflang map for an internal route path: every locale plus x-default (Spanish). */
export function languageAlternates(
  path: string,
  locales: readonly Locale[] = LOCALES,
): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of locales) languages[locale] = canonical(path, locale);
  languages['x-default'] = canonical(path, DEFAULT_LOCALE);
  return languages;
}

interface PageMetadataOptions {
  locale: Locale;
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'profile' | 'article';
  ogImage?: string;
  ogAlt?: string;
  noIndex?: boolean;
  robots?: Metadata['robots'];
  /** Languages this page exists in (default: all). */
  locales?: readonly Locale[];
}

/** Shared metadata: canonical, hreflang, Open Graph, Twitter and robots. */
export function pageMetadata({
  locale,
  title,
  description,
  path,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  ogAlt = OG_IMAGE_ALT[locale],
  noIndex = false,
  robots,
  locales = LOCALES,
}: PageMetadataOptions): Metadata {
  const url = canonical(path, locale);
  // Static files (`/og-cursos-peba.jpg`) are shared; generated OG routes are per locale.
  const image = /\.[a-z0-9]+$/i.test(ogImage)
    ? new URL(ogImage, SITE_URL).toString()
    : canonical(ogImage, locale);
  const resolvedRobots = robots ?? (noIndex ? { index: false, follow: false } : undefined);

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates(path, locales),
      types: { 'text/markdown': locale === 'en' ? '/en/llms.txt' : '/llms.txt' },
    },
    robots: resolvedRobots,
    openGraph: {
      type: ogType,
      url,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: ogAlt }],
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image, alt: ogAlt }],
      site: '@dotfn_',
    },
  };
}
