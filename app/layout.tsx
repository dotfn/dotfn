import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Caveat, Geist_Mono, Urbanist } from 'next/font/google';
import { Providers } from '@/components/providers';
import { SITE_URL } from '@/lib/site';
import './globals.css';

const urbanist = Urbanist({
  subsets: ['latin'],
  variable: '--font-urbanist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

// Grease-pencil notes on the #quien contact strip only; not preloaded so it never blocks first paint.
const caveat = Caveat({
  subsets: ['latin'],
  weight: ['600'],
  variable: '--font-caveat',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Nicolás Jiménez (dotfn) · Full Stack en Mar del Plata',
    template: '%s · dotfn',
  },
  description:
    'Diseño, código e IA de punta a punta desde Mar del Plata, Argentina. Cofundador de BondiMDP (22,9k usuarios en 90 días) y autor de dotphin, macroblank, lumus-control y brewmenu.',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  manifest: '/site.webmanifest',
  alternates: { types: { 'text/markdown': '/llms.txt' } },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f3f0e9' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0a07' },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${urbanist.variable} ${geistMono.variable} ${caveat.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-[var(--radius-sm)] focus:bg-[var(--accent-fill)] focus:px-4 focus:py-2 focus:font-[family-name:var(--font-sans)] focus:text-sm focus:font-semibold focus:text-[var(--accent-on-fill)] focus:shadow-[var(--shadow-float)] focus:outline-2 focus:outline-offset-3 focus:outline-[var(--focus-ring)]"
        >
          Saltar al contenido
        </a>
        <Providers>{children}</Providers>
        {process.env.VERCEL ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
