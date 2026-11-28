import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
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
    ];
  },
  async headers() {
    const varyAccept = { key: 'Vary', value: 'Accept, Accept-Encoding' };
    return [
      {
        source: '/',
        headers: [{ key: 'Link', value: '</llms.txt>; rel="describedby"' }, varyAccept],
      },
      { source: '/about', headers: [varyAccept] },
      { source: '/cv', headers: [varyAccept] },
      { source: '/links', headers: [varyAccept] },
      { source: '/contact', headers: [varyAccept] },
      { source: '/privacy', headers: [varyAccept] },
    ];
  },
};

export default nextConfig;
