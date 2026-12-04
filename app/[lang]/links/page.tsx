import type { Metadata } from 'next';
import Link from 'next/link';
import { localizePath } from '@/lib/i18n/config';
import { getLocale } from '@/lib/i18n/server';
import { pageMetadata } from '@/lib/site';
import { linksSchema } from '@/lib/schemas';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { ProfileCard } from '@/components/profile-card';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

const META = {
  es: {
    title: 'Links · @dotfn',
    description:
      'Encontrá todos los enlaces de Nicolás Jiménez (@dotfn): LinkedIn, proyectos publicados, GitHub, X y CV.',
  },
  en: {
    title: 'Links · @dotfn',
    description:
      'Every link for Nicolás Jiménez (@dotfn): LinkedIn, shipped projects, GitHub, X and CV.',
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({
    locale,
    ...META[locale],
    path: '/links',
    ogType: 'profile',
    robots: { index: false, follow: true },
  });
}

export default async function LinksPage() {
  const locale = await getLocale();
  return (
    <>
      <JsonLd data={linksSchema(locale)} />
      <SiteHeader />

      <PageViewTransition>
        <main id="main" className="mx-auto max-w-[520px] px-4 py-12 sm:px-6 sm:py-16">
          <nav aria-label={locale === 'es' ? 'Ruta de navegación' : 'Breadcrumb'} className="mb-4">
            <ol className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <li>
                <Link
                  href={localizePath('/', locale)}
                  className="-ml-2 inline-flex min-h-11 items-center rounded-[var(--radius-xs)] px-2 text-[var(--ink-muted)] no-underline transition-colors duration-[var(--dur-micro)] hover:text-[var(--ink-primary)] lg:min-h-8"
                >
                  {locale === 'es' ? 'Inicio' : 'Home'}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-[var(--ink-primary)]">
                Links
              </li>
            </ol>
          </nav>

          <ProfileCard headingLevel="h1" locale={locale} />
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
