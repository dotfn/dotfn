'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { getProjects } from '@/lib/content';
import { localizePath } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';
import { enterFrom, enterStart, MOTION_DUR, MOTION_EASE } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import { ExpandableGrid, ExpandableItem } from '@/components/ui/expandable-grid';
import { ProjectCard } from '@/components/ui/project-card';
import { SectionHeader } from '@/components/ui/section-header';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Whether "see all projects" was open, kept across client navigations (module scope, so a
 * full load still starts closed like the server HTML). Coming back from a case page with
 * back / forward finds the card where it was, so its image can fly home into it.
 */
let rememberedShowAll = false;

const COPY = {
  es: {
    title: 'Trabajo seleccionado',
    fullIndex: 'Ver índice completo',
    archive: 'Archivo de experimentos',
    less: 'Ver menos',
    all: (n: number) => `Ver todos los proyectos (${n})`,
  },
  en: {
    title: 'Selected work',
    fullIndex: 'See the full index',
    archive: 'Experiments archive',
    less: 'Show less',
    all: (n: number) => `See all projects (${n})`,
  },
};

export function Projects() {
  const locale = useLocale();
  const t = COPY[locale];
  const PROJECTS = getProjects(locale);
  const projectIds = PROJECTS.map((p) => p.id);
  const scopeRef = useRef<HTMLElement>(null);
  const toggleWrapRef = useRef<HTMLDivElement>(null);
  const firstSecondaryHeadingRef = useRef<HTMLHeadingElement>(null);
  const expandingByUserRef = useRef(false);
  const collapsingByUserRef = useRef(false);
  const [freshnessDemo, setFreshnessDemo] = useState<'live' | 'stale'>('live');
  const [showAll, setShowAll] = useState(() => rememberedShowAll);

  useEffect(() => {
    rememberedShowAll = showAll;
  }, [showAll]);

  const featured = PROJECTS.filter((p) => p.featured);
  const secondary = PROJECTS.filter((p) => !p.featured && !p.archive);
  const archive = PROJECTS.filter((p) => p.archive);
  const mainCount = featured.length + secondary.length;

  useEffect(() => {
    const onFocusProject = () => {
      expandingByUserRef.current = false;
      collapsingByUserRef.current = false;
      setShowAll(true);
    };
    window.addEventListener('dotfn:focus-project', onFocusProject);
    return () => window.removeEventListener('dotfn:focus-project', onFocusProject);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-projects-heading]', {
          ...enterFrom(),
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-projects-heading]',
            start: enterStart(),
            once: true,
          },
        });
      });
    },
    { scope: scopeRef },
  );

  const handleToggle = () => {
    setShowAll((prev) => {
      const next = !prev;
      expandingByUserRef.current = next;
      collapsingByUserRef.current = !next;
      return next;
    });
  };

  const handleExpandSettled = (isOpen: boolean) => {
    if (isOpen && expandingByUserRef.current) {
      expandingByUserRef.current = false;
      firstSecondaryHeadingRef.current?.focus({ preventScroll: true });
      return;
    }

    if (!isOpen && collapsingByUserRef.current) {
      collapsingByUserRef.current = false;
      const el = toggleWrapRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top < 80 || rect.bottom > window.innerHeight - 40) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    }
  };

  return (
    <section
      ref={scopeRef}
      id="trabajo"
      className="mx-auto mt-[var(--section-y)] max-w-[1160px] scroll-mt-24 px-4 pb-0 sm:px-6 lg:px-12"
    >
      <SectionHeader
        title={t.title}
        dataAttr={{ 'data-projects-heading': '' }}
        action={
          <>
            <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
              {showAll ? `0${mainCount}` : `0${featured.length}`} / 0{mainCount}
            </span>
            <Button href={localizePath('/proyectos', locale)} variant="link" size="sm">
              <span>{t.fullIndex}</span>
              <ArrowRight
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
              />
            </Button>
          </>
        }
      />

      {/* Primary 2x2 Featured Showcase Grid */}
      <div data-projects-grid className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        {featured.map((project) => (
          <ProjectCard
            morph={{ ids: projectIds }}
            key={project.id}
            project={project}
            showStats={false}
            freshnessDemo={project.id === 'bondimdp' ? freshnessDemo : undefined}
            onFreshnessChange={project.id === 'bondimdp' ? setFreshnessDemo : undefined}
          />
        ))}
      </div>

      {/* Akila-style peeking secondary row fading smoothly into the canvas under the floating pill */}
      <div className="relative">
        <ExpandableGrid
          id="more-projects"
          open={showAll}
          peekHeight={200}
          onSettled={handleExpandSettled}
        >
          <div className="space-y-6 pt-4 sm:pt-6">
            <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
              {secondary.map((project, idx) => (
                <ExpandableItem key={project.id} index={idx} className="h-full">
                  <ProjectCard
                    morph={{ ids: projectIds }}
                    project={project}
                    headingRef={idx === 0 ? firstSecondaryHeadingRef : undefined}
                  />
                </ExpandableItem>
              ))}
            </div>

            {archive.length > 0 ? (
              <ExpandableItem index={secondary.length}>
                <ul className="grouped-list" aria-label={t.archive}>
                  {archive.map((project) => (
                    <li
                      key={project.id}
                      className="grouped-row flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--ink-primary)]">
                            {project.name}
                          </h3>
                          <span className="tabular-nums font-[family-name:var(--font-sans)] text-[13px] font-medium text-[var(--ink-muted)]">
                            · {project.category} · {project.year}
                          </span>
                        </div>
                        <p className="mt-1 max-w-[62ch] text-sm text-[var(--ink-secondary)]">
                          {project.description}
                        </p>
                      </div>

                      <p className="shrink-0 tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        {(project.proof && project.proof.length > 0 ? project.proof : project.tech).join(' · ')}
                      </p>
                    </li>
                  ))}
                </ul>
              </ExpandableItem>
            ) : null}
          </div>
        </ExpandableGrid>

        {/* Soft fade-to-canvas veil over the inert peeking cards (dissolves cleanly when expanded) */}
        <div
          aria-hidden="true"
          className={cn(
            'projects-peek-veil z-10 transition-opacity duration-[var(--dur-editorial)] ease-[var(--ease-out)]',
            showAll ? 'opacity-0' : 'opacity-100',
          )}
        />

        {/* Floating sculpted pill centered across the fade veil; settles underneath when expanded */}
        <div
          ref={toggleWrapRef}
          className={cn(
            'z-20 flex items-center justify-center transition-[margin] duration-[var(--dur-editorial)] ease-[var(--ease-editorial)]',
            showAll ? 'relative mt-8' : 'absolute inset-x-0 bottom-6',
          )}
        >
          <Button
            variant="secondary"
            size="md"
            aria-expanded={showAll}
            aria-controls="more-projects"
            onClick={handleToggle}
            className="shadow-[var(--shadow-float)]"
          >
            <span className="relative inline-flex items-center justify-center">
              <AnimatePresence mode="wait" initial={false}>
                <m.span
                  key={showAll ? 'less' : 'more'}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
                >
                  {showAll ? t.less : t.all(mainCount)}
                </m.span>
              </AnimatePresence>
            </span>
            <ChevronDown
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className={cn(
                'transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)]',
                showAll && 'rotate-180',
              )}
            />
          </Button>
        </div>
      </div>
    </section>
  );
}
