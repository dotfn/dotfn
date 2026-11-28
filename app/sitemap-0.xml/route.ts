import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

const INDEXED_PATHS = ['/', '/about', '/contact', '/cv', '/links', '/privacy'];

export function GET() {
  const urls = INDEXED_PATHS.map(
    (path) => `  <url>
    <loc>${new URL(path, SITE_URL).toString()}</loc>
  </url>`,
  ).join('\n');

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
