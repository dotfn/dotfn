import type { Metadata } from 'next';
import profileData from '@/data/profile.json';
import { pageMetadata } from '@/lib/site';
import { linksSchema } from '@/lib/schemas';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { ProfileCard } from '@/components/profile-card';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = pageMetadata({
  title: `Links · ${profileData.username ?? 'dotfn'}`,
  description:
    'Encuentra todos los enlaces de Nicolás Jiménez (@dotfn), incluyendo sus redes sociales, sitio web y CV.',
  path: '/links',
});

export default function LinksPage() {
  return (
    <>
      <JsonLd data={linksSchema} />
      <SiteHeader />

      <PageViewTransition>
        <main className="mx-auto max-w-[520px] px-4 py-12 sm:px-6 sm:py-16">
          <ProfileCard headingLevel="h1" />
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
