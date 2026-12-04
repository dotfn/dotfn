// Locale routing for dotfn.dev.
//
// Spanish is the default and lives at the root (`/`, `/about`, `/proyectos/bondimdp`),
// so every URL already indexed keeps its address and ranking. English lives under
// `/en` with localized segments (`/en/projects/bondimdp`). Internally every page is
// rendered from `app/[lang]`; `proxy.ts` rewrites root paths to `/es/...` and
// `/en/projects/...` to `/en/proyectos/...`. Shared by proxy, server and client code,
// so it must stay free of server-only imports.

export const LOCALES = ['es', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'es';

/** Cookie that stores the visitor's language once detected or chosen (1 year). */
export const LOCALE_COOKIE = 'dotfn-lang';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
/** Request header proxy.ts sets with the resolved locale (read by app/global-not-found.tsx). */
export const LOCALE_HEADER = 'x-dotfn-locale';

export const HTML_LANG: Record<Locale, string> = { es: 'es-AR', en: 'en' };
export const OG_LOCALE: Record<Locale, string> = { es: 'es_AR', en: 'en_US' };
export const LOCALE_NAME: Record<Locale, string> = { es: 'Español', en: 'English' };
export const LOCALE_SHORT: Record<Locale, string> = { es: 'ES', en: 'EN' };

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

export function otherLocale(locale: Locale): Locale {
  return locale === 'es' ? 'en' : 'es';
}

/** Internal (Spanish) first segment → public English segment. */
const EN_SEGMENT: Record<string, string> = { proyectos: 'projects' };
const ES_SEGMENT: Record<string, string> = Object.fromEntries(
  Object.entries(EN_SEGMENT).map(([es, en]) => [en, es]),
);

function splitSuffix(href: string): [string, string] {
  const index = href.search(/[?#]/);
  return index === -1 ? [href, ''] : [href.slice(0, index), href.slice(index)];
}

/**
 * Public URL path for an internal route path in a locale.
 * `localizePath('/proyectos/bondimdp', 'en')` → `/en/projects/bondimdp`
 * `localizePath('/#trabajo', 'en')` → `/en#trabajo`
 * External URLs, mailto: and bare hashes are returned untouched.
 */
export function localizePath(href: string, locale: Locale): string {
  if (!href.startsWith('/')) return href;
  const [path, suffix] = splitSuffix(href);
  if (locale === DEFAULT_LOCALE) return `${path}${suffix}`;

  const segments = path.split('/').filter(Boolean);
  if (segments[0] && EN_SEGMENT[segments[0]]) segments[0] = EN_SEGMENT[segments[0]];
  const localized = segments.length > 0 ? `/${locale}/${segments.join('/')}` : `/${locale}`;
  return `${localized}${suffix}`;
}

/**
 * Inverse of `localizePath`: public pathname → locale + internal route path.
 * `/en/projects/bondimdp` → `{ locale: 'en', path: '/proyectos/bondimdp' }`
 */
export function parseLocalePath(pathname: string): { locale: Locale; path: string } {
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] === 'en') {
    const rest = segments.slice(1);
    if (rest[0] && ES_SEGMENT[rest[0]]) rest[0] = ES_SEGMENT[rest[0]];
    return { locale: 'en', path: `/${rest.join('/')}` };
  }
  if (segments[0] === 'es') {
    return { locale: 'es', path: `/${segments.slice(1).join('/')}` };
  }
  return { locale: 'es', path: `/${segments.join('/')}` };
}

/** Pick the best supported locale from an Accept-Language header, or null when neither appears. */
export function matchAcceptLanguage(header: string | null): Locale | null {
  if (!header) return null;
  let best: { locale: Locale; q: number; order: number } | null = null;
  header.split(',').forEach((part, order) => {
    const [tag, ...params] = part.trim().toLowerCase().split(';');
    const base = tag.split('-')[0];
    if (!isLocale(base)) return;
    const qParam = params.find((p) => p.trim().startsWith('q='));
    const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1;
    if (!Number.isFinite(q) || q <= 0) return;
    if (!best || q > best.q || (q === best.q && order < best.order)) {
      best = { locale: base, q, order };
    }
  });
  return (best as { locale: Locale } | null)?.locale ?? null;
}
