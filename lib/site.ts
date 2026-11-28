import type { Metadata } from 'next';

export const SITE_URL = 'https://dotfn.dev';
export const SITE_NAME = 'dotfn';
export const DEFAULT_OG_IMAGE = '/og-image.jpg';
export const OG_IMAGE_ALT =
  'Nicolás Jiménez (dotfn) · Full Stack Engineer con mentalidad Forward Deployed y co-creador de BondiMDP';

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
  noIndex?: boolean;
}

/** Shared metadata: canonical, hreflang, Open Graph, Twitter and robots. */
export function pageMetadata({
  title,
  description,
  path,
  ogType = 'website',
  ogImage = DEFAULT_OG_IMAGE,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const url = canonical(path);
  const image = canonical(ogImage);

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: { es: url, 'x-default': url },
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: ogType,
      url,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
      siteName: SITE_NAME,
      locale: 'es_AR',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image, alt: OG_IMAGE_ALT }],
      site: '@dotfn_',
    },
  };
}
