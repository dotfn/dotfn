import type { Metadata } from 'next';
import { ArrowUpRight } from 'lucide-react';
import { pageMetadata } from '@/lib/site';
import {
  bondiMDPSchema,
  howHeWorksSchema,
  personSchema,
  projectsItemListSchema,
  websiteSchema,
} from '@/lib/schemas';
import { FloatingContactCTA } from '@/components/floating-contact-cta';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { ContactSection } from '@/components/sections/contact';
import { Focus } from '@/components/sections/focus';
import { Hero } from '@/components/sections/hero';
import { Journey } from '@/components/sections/journey';
import { Life } from '@/components/sections/life';
import { Projects } from '@/components/sections/projects';
import { StackIndex } from '@/components/sections/stack-index';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { Button } from '@/components/ui/button';
import { CtaBlock } from '@/components/ui/cta-block';

export const metadata: Metadata = pageMetadata({
  title: 'Nicolás Jiménez (dotfn) · Full Stack en Mar del Plata',
  description:
    'Diseño, código e IA de punta a punta. Co-creador de BondiMDP (21k+ usuarios) y autor de dotphin, macroblank, lumus-control y brewmenu.',
  path: '/',
});

const LINKEDIN_URL = 'https://www.linkedin.com/in/dotfn/';
const X_DM_URL = 'https://x.com/messages/compose?recipient_id=2050586767380643840';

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
          <Life />

          {/* Unique intermediate conversion band with architectural registration marks */}
          <section
            aria-label="Propuesta de colaboración"
            className="mx-auto max-w-[1160px] px-4 py-[var(--section-y-tight)] sm:px-6 lg:px-12"
          >
            <CtaBlock
              kicker="Disponible · Respuesta <24 h"
              title="¿Tenés un producto para llevar a producción?"
              description="Diseño, código e IA de punta a punta, sin handoff."
              actions={
                <>
                  <Button
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="primary"
                    size="lg"
                    magnetic
                  >
                    <span>Hablemos por LinkedIn</span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Button>
                  <Button
                    href={X_DM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="secondary"
                    size="lg"
                  >
                    <span>Mandame un DM en X</span>
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Button>
                </>
              }
            />
          </section>

          <ContactSection />
        </main>
      </PageViewTransition>

      <FloatingContactCTA />
      <SiteFooter />
    </>
  );
}
