import type { Metadata } from 'next';
import profileData from '@/data/profile.json';
import { pageMetadata } from '@/lib/site';
import { bondiMDPSchema, howHeWorksSchema, personSchema } from '@/lib/schemas';
import { FloatingContactCTA } from '@/components/floating-contact-cta';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { ContactSection } from '@/components/sections/contact';
import { CurrentFocus } from '@/components/sections/current-focus';
import { Focus } from '@/components/sections/focus';
import { GitHubActivity } from '@/components/sections/github-activity';
import { Hero } from '@/components/sections/hero';
import { ImpactProof } from '@/components/sections/impact-proof';
import { Journey } from '@/components/sections/journey';
import { Projects } from '@/components/sections/projects';
import { ToolLogos } from '@/components/sections/tool-logos';

export const metadata: Metadata = pageMetadata({
  title: `${profileData.name} (dotfn) · Full Stack Engineer`,
  description:
    'Nicolás Jiménez (dotfn). Full Stack Engineer con mentalidad Forward Deployed: diseño, código e IA de punta a punta. Co-creador de BondiMDP (21k+ usuarios) y autor de dotphin, dotfn-macroblank, lumus-control y brewmenu.',
  path: '/',
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={[personSchema, bondiMDPSchema, howHeWorksSchema]} />
      <SiteHeader />

      <PageViewTransition>
        <main>
          <Hero />
          <Projects />
          <ToolLogos />
          <Focus />
          <ImpactProof />

          <section
            aria-label="Constancia y foco actual"
            className="mx-auto max-w-[1160px] px-4 py-12 sm:px-6 sm:py-16 lg:px-12"
          >
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-stretch">
              <GitHubActivity />
              <CurrentFocus />
            </div>
          </section>

          <Journey />
          <ContactSection />
        </main>
      </PageViewTransition>

      <FloatingContactCTA />
      <SiteFooter />
    </>
  );
}
