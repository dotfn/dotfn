import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_HEADER,
  isLocale,
  localizePath,
  matchAcceptLanguage,
  parseLocalePath,
  type Locale,
} from '@/lib/i18n/config';
import { MARKDOWN_BY_PATH } from '@/lib/markdown-docs';

// Routing contract (see lib/i18n/config.ts):
//   /about            → rendered from /es/about (Spanish, default, no prefix)
//   /en/about         → rendered from /en/about
//   /en/projects/x    → rendered from /en/proyectos/x
//   /es/about         → 308 to /about (one public URL per page)
//   /en/proyectos/x   → 308 to /en/projects/x
// Language detection runs only on a visitor's first HTML request without the cookie,
// never for crawlers, and only ever redirects Spanish URLs to their English twin.

const BOT_UA =
  /bot|crawl|spider|slurp|archiver|facebookexternalhit|embedly|preview|lighthouse|headless|pagespeed|validator|curl|wget|python|node-fetch|axios|go-http|http-client|okhttp|java\//i;

function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  const weight = (mime: string) => {
    const entry = accept
      .split(',')
      .map((part) => part.trim())
      .find((part) => part.split(';')[0].trim().toLowerCase() === mime);
    if (!entry) return -1;
    const q = entry.split(';')[1]?.trim().match(/^q=([\d.]+)/)?.[1];
    return q ? parseFloat(q) : 1;
  };

  const markdownQ = weight('text/markdown');
  if (markdownQ < 0) return false;
  return markdownQ >= weight('text/html');
}

function isDocumentRequest(request: NextRequest): boolean {
  if (request.method !== 'GET') return false;
  if (request.headers.get('rsc') || request.headers.get('next-router-prefetch')) return false;
  const dest = request.headers.get('sec-fetch-dest');
  if (dest && dest !== 'document') return false;
  return (request.headers.get('accept') ?? '').includes('text/html');
}

function withCookie(response: NextResponse, locale: Locale) {
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: '/',
    maxAge: LOCALE_COOKIE_MAX_AGE,
    sameSite: 'lax',
  });
  return response;
}

function markdownResponse(markdown: string) {
  return new NextResponse(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept, Accept-Encoding',
    },
  });
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const publicPath = pathname.replace(/\/$/, '') || '/';
  const { locale, path } = parseLocalePath(publicPath);
  const canonicalPublic = localizePath(path, locale);

  // One public URL per page: /es/* and /en/proyectos/* (or trailing slashes) redirect.
  // The PEBa course card is Spanish only (taught in Spanish to Mar del Plata students).
  if (locale === 'en' && path.startsWith('/cursos/')) {
    const url = request.nextUrl.clone();
    url.pathname = path;
    return NextResponse.redirect(url, 308);
  }
  if (canonicalPublic !== publicPath) {
    const url = request.nextUrl.clone();
    url.pathname = canonicalPublic;
    return NextResponse.redirect(url, 308);
  }

  const markdown = MARKDOWN_BY_PATH[publicPath];
  if (markdown && prefersMarkdown(request.headers.get('accept'))) {
    return markdownResponse(markdown);
  }

  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  const document = isDocumentRequest(request);
  const isBot = BOT_UA.test(request.headers.get('user-agent') ?? '');

  // First visit only: pick a language from the browser, remember it, and move an
  // English reader to the English twin. Returning visitors keep their saved choice.
  let detected: Locale | null = null;
  if (document && !isBot && locale === 'es') {
    const sameSite = request.headers.get('sec-fetch-site') === 'same-origin';
    if (!isLocale(cookieLocale)) {
      detected = matchAcceptLanguage(request.headers.get('accept-language')) ?? 'es';
    } else if (cookieLocale === 'en' && !sameSite) {
      detected = 'en';
    }
    if (detected === 'en') {
      const url = request.nextUrl.clone();
      url.pathname = localizePath(path, 'en');
      url.search = search;
      const response = NextResponse.redirect(url, 307);
      response.headers.set('Cache-Control', 'private, no-store');
      response.headers.set('Vary', 'Accept-Language, Cookie');
      return withCookie(response, 'en');
    }
  }

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${path === '/' ? '' : path}`;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER, locale);
  const response = NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  if (markdown) response.headers.set('Vary', 'Accept, Accept-Encoding');
  if (detected === 'es') withCookie(response, 'es');
  if (document && locale === 'en' && !isLocale(cookieLocale)) withCookie(response, 'en');
  return response;
}

export const config = {
  // Every page path; skips Next internals, API routes and files with an extension
  // (public assets, sitemaps, llms.txt, manifests).
  matcher: ['/((?!_next/|api/|_vercel|.*\\.[a-zA-Z0-9]+$).*)'],
};
