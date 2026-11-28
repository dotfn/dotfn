import { getRouteLastmod } from '@/lib/lastmod';
import { INDEXABLE_ROUTES } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export function GET() {
  const urls = INDEXABLE_ROUTES.map((route) => {
    const loc = new URL(route.path, SITE_URL).toString();
    const lastmod = getRouteLastmod(route.path);
    const lines = [`    <loc>${loc}</loc>`, `    <lastmod>${lastmod}</lastmod>`];
    if (route.changefreq) {
      lines.push(`    <changefreq>${route.changefreq}</changefreq>`);
    }
    if (route.priority !== undefined) {
      lines.push(`    <priority>${route.priority.toFixed(1)}</priority>`);
    }
    return `  <url>\n${lines.join('\n')}\n  </url>`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
