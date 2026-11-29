import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/site';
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

export const metadata: Metadata = pageMetadata({
  title: 'Nicolás Jiménez (dotfn) · Full Stack en Mar del Plata',
  description:
    'Diseño, código e IA de punta a punta. Cofundador de BondiMDP (22,9k usuarios en 90 días) y autor de dotphin, macroblank, lumus-control y brewmenu.',
  path: '/',
});

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={[
          personSchema,
          websiteSchema,
          projectsItemListSchema,
          bondiMDPSchema,
          howHeWorksSchema,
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
