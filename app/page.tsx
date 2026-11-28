import type { Metadata } from 'next';
import profileData from '@/data/profile.json';
import { pageMetadata } from '@/lib/site';
import { bondiMDPSchema, howHeWorksSchema, personSchema } from '@/lib/schemas';
import { JsonLd } from '@/components/json-ld';
import { ProfileCard } from '@/components/profile-card';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { ContactSection } from '@/components/sections/contact';
import { CurrentFocus } from '@/components/sections/current-focus';
import { Focus } from '@/components/sections/focus';
import { GitHubActivity } from '@/components/sections/github-activity';
import { Hero } from '@/components/sections/hero';
import { Journey } from '@/components/sections/journey';
import { Projects } from '@/components/sections/projects';

export const metadata: Metadata = pageMetadata({
  title: `${profileData.name} (dotfn) · Full Stack Engineer`,
  description:
    'Sitio personal de Nicolás Jiménez (dotfn). Full Stack Engineer con mentalidad Forward Deployed en Grupo Becon, co-creador de BondiMDP (21k+ usuarios) y autor de lumus-control y brewmenu.',
  path: '/',
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={[personSchema, bondiMDPSchema, howHeWorksSchema]} />
      <SiteHeader />

      <main>
        <Hero />

        <div className="home-wrapper">
          <Projects />
          <Focus />

          <div className="home-grid">
            <aside className="home-sidebar">
              <ProfileCard />
            </aside>

            <div className="home-content">
              <GitHubActivity />
              <CurrentFocus />
            </div>
          </div>

          <Journey />
        </div>

        <ContactSection />
      </main>

      <SiteFooter />
    </>
  );
}
