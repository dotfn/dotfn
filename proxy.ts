import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { MARKDOWN_BY_PATH } from '@/lib/markdown-docs';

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

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname.replace(/\/$/, '') || '/';
  const markdown = MARKDOWN_BY_PATH[path];

  if (!markdown) return NextResponse.next();

  if (prefersMarkdown(request.headers.get('accept'))) {
    return new NextResponse(markdown, {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        Vary: 'Accept, Accept-Encoding',
      },
    });
  }

  const response = NextResponse.next();
  response.headers.set('Vary', 'Accept, Accept-Encoding');
  return response;
}

export const config = {
  matcher: [
    '/',
    '/proyectos',
    '/proyectos/:path*',
    '/cv',
    '/links',
    '/about',
    '/contact',
    '/privacy',
  ],
};
