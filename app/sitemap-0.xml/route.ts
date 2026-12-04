import { getRouteLastmod } from '@/lib/lastmod';
import { LOCALES } from '@/lib/i18n/config';
import { INDEXABLE_ROUTES } from '@/lib/routes';
import { canonical, languageAlternates } from '@/lib/site';

export const dynamic = 'force-static';

// One <url> per page per language. Each entry lists every language version
// (including itself) plus x-default, as Google expects for sitemap hreflang.
export function GET() {
  const urls = INDEXABLE_ROUTES.flatMap((route) => {
    const lastmod = getRouteLastmod(route.path);
    const alternates = Object.entries(languageAlternates(route.path)).map(
      ([hreflang, href]) =>
        `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`,
    );

    return LOCALES.map((locale) => {
      const lines = [
        `    <loc>${canonical(route.path, locale)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
      ];
      if (route.changefreq) lines.push(`    <changefreq>${route.changefreq}</changefreq>`);
      if (route.priority !== undefined) {
        lines.push(`    <priority>${route.priority.toFixed(1)}</priority>`);
      }
      lines.push(...alternates);
      return `  <url>\n${lines.join('\n')}\n  </url>`;
    });
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
