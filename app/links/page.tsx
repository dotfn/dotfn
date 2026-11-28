import type { Metadata } from 'next';
import Link from 'next/link';
import profileData from '@/data/profile.json';
import { pageMetadata } from '@/lib/site';
import { linksSchema } from '@/lib/schemas';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { ProfileCard } from '@/components/profile-card';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = pageMetadata({
  title: `Links · ${profileData.username ?? '@dotfn'}`,
  description:
    'Encontrá todos los enlaces de Nicolás Jiménez (@dotfn): LinkedIn, proyectos publicados, GitHub, X y CV.',
  path: '/links',
  ogType: 'profile',
  robots: { index: false, follow: true },
});

export default function LinksPage() {
  return (
    <>
      <JsonLd data={linksSchema} />
      <SiteHeader />

      <PageViewTransition>
        <main id="main" className="mx-auto max-w-[520px] px-4 py-12 sm:px-6 sm:py-16">
          <nav aria-label="Ruta de navegación" className="mb-4">
            <ol className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <li>
                <Link
                  href="/"
                  className="-ml-2 inline-flex min-h-11 items-center rounded-[var(--radius-xs)] px-2 text-[var(--ink-muted)] no-underline transition-colors duration-[var(--dur-micro)] hover:text-[var(--ink-primary)] lg:min-h-8"
                >
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[var(--ink-primary)]">
                Links
              </li>
            </ol>
          </nav>

          <ProfileCard headingLevel="h1" />
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
