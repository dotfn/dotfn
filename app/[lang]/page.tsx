import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
import { getLocale } from '@/lib/i18n/server';
import {
  bondiMDPSchema,
  howHeWorksSchema,
  personSchema,
  projectsItemListSchema,
  websiteSchema,
} from '@/lib/schemas';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { ContactSection } from '@/components/sections/contact';
import { Focus } from '@/components/sections/focus';
import { Hero } from '@/components/sections/hero';
import { Journey } from '@/components/sections/journey';
import { Projects } from '@/components/sections/projects';
import { StackIndex } from '@/components/sections/stack-index';
import { WhoDoesTheWork } from '@/components/sections/who';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';

const META = {
  es: {
    title: 'Nicolás Jiménez (dotfn) · Full Stack en Mar del Plata',
    description:
      'Full Stack Engineer en Grupo Becon. IA aplicada, diseño y código de punta a punta. Cofundador de BondiMDP (22,9k usuarios en 90 días) desde Mar del Plata.',
  },
  en: {
    title: 'Nicolás Jiménez (dotfn) · Full Stack Engineer, Forward Deployed',
    description:
      'Full Stack Engineer at Grupo Becon. Applied AI, design and code, end to end. Co-founder of BondiMDP (22.9k users in 90 days), based in Mar del Plata.',
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({ locale, ...META[locale], path: '/' });
}

export default async function HomePage() {
  const locale = await getLocale();
  return (
    <>
      <JsonLd
        data={[
          personSchema(locale),
          websiteSchema(locale),
          projectsItemListSchema(locale),
          bondiMDPSchema(locale),
          howHeWorksSchema(locale),
        ]}
      />
      <SiteHeader />

      <PageViewTransition>
        <main id="main">
          <Hero />
          <Projects />
          <StackIndex />
          <Journey />
          <Focus />
          <WhoDoesTheWork />
          <ContactSection />
        </main>
      </PageViewTransition>

      <SiteFooter />
    </>
  );
}
