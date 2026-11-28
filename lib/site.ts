import type { Metadata } from 'next';

export const SITE_URL = 'https://dotfn.dev';
export const SITE_NAME = 'dotfn';
export const PUBLIC_CITY = 'Mar del Plata';
export const PUBLIC_LOCATION = 'Mar del Plata, Argentina'; // TODO(nicolas): confirmar ciudad pública (Mar del Plata vs Buenos Aires)
// TODO(nicolas): confirmar método de verificación de Google Search Console (DNS vs meta google-site-verification)
export const DEFAULT_OG_IMAGE = '/opengraph-image';
export const OG_IMAGE_ALT =
  'Nicolás Jiménez (dotfn) · Diseño, código e IA de punta a punta · Full Stack con mentalidad Forward Deployed';

/** Build the canonical URL for a path on dotfn.dev. */
export function canonical(path = '/') {
  return new URL(path, SITE_URL).toString();
}

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'profile' | 'article';
  ogImage?: string;
  ogAlt?: string;
  noIndex?: boolean;
  robots?: Metadata['robots'];
}

/** Shared metadata: canonical, hreflang, Open Graph, Twitter and robots. */
export function pageMetadata({
  title,
  description,
  path,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  ogAlt = OG_IMAGE_ALT,
  noIndex = false,
  robots,
}: PageMetadataOptions): Metadata {
  const url = canonical(path);
  const image = canonical(ogImage);
  const resolvedRobots = robots ?? (noIndex ? { index: false, follow: false } : undefined);

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { es: url, 'x-default': url },
    },
    robots: resolvedRobots,
    openGraph: {
      type: ogType,
      url,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: ogAlt }],
      siteName: SITE_NAME,
      locale: 'es_AR',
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
