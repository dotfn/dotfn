import type { NextConfig } from 'next';

const varyAccept = { key: 'Vary', value: 'Accept, Accept-Encoding' };
// Markdown twins live at the same public URL in both languages (proxy.ts).
const MARKDOWN_PATHS = ['/about', '/cv', '/links', '/contact', '/privacy', '/proyectos', '/proyectos/:slug'];
const MARKDOWN_PATHS_EN = ['/en/about', '/en/cv', '/en/links', '/en/contact', '/en/privacy', '/en/projects', '/en/projects/:slug'];

const nextConfig: NextConfig = {
  experimental: {
    // app/global-not-found.tsx: the root layout sits under the dynamic [lang] segment.
    globalNotFound: true,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    return [
      {
        source: '/sitemap.xml',
        destination: '/sitemap-index.xml',
        permanent: true,
      },
      // The PEBa course (Sep–Oct 2026) ended; its old reception page now points to the
      // trajectory, where the teaching is listed.
      { source: '/cursos/:path*', destination: '/#trayectoria', permanent: true },
      { source: '/en/cursos/:path*', destination: '/en#trayectoria', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/',
        headers: [{ key: 'Link', value: '</llms.txt>; rel="describedby"' }, varyAccept],
      },
      {
        source: '/en',
        headers: [{ key: 'Link', value: '</en/llms.txt>; rel="describedby"' }, varyAccept],
      },
      ...[...MARKDOWN_PATHS, ...MARKDOWN_PATHS_EN].map((source) => ({ source, headers: [varyAccept] })),
    ];
  },
};

export default nextConfig;
