'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import projectsData from '@/data/projects.json';
import { cn } from '@/lib/cn';
import { MOTION_DUR, MOTION_EASE } from '@/lib/motion';
import { GithubIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { CtaBlock } from '@/components/ui/cta-block';
import { ExpandableGrid, ExpandableItem } from '@/components/ui/expandable-grid';
import { ProjectCard, type ProjectItem } from '@/components/ui/project-card';
import { SectionHeader } from '@/components/ui/section-header';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PROJECTS = projectsData as ProjectItem[];

export function Projects() {
  const scopeRef = useRef<HTMLElement>(null);
  const toggleWrapRef = useRef<HTMLDivElement>(null);
  const collapsingByUserRef = useRef(false);
  const [freshnessDemo, setFreshnessDemo] = useState<'live' | 'stale'>('live');
  const [showAll, setShowAll] = useState(false);

  const featured = PROJECTS.filter((p) => p.featured);
  const secondary = PROJECTS.filter((p) => !p.featured && !p.archive);
  const archive = PROJECTS.filter((p) => p.archive);
  const mainCount = featured.length + secondary.length;

  useEffect(() => {
    const onFocusProject = () => {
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
          y: 20,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-projects-heading]',
            start: 'top 86%',
            once: true,
          },
        });

        gsap.from('[data-project-card]', {
          y: 26,
          opacity: 0,
          duration: 0.68,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-projects-grid]',
            start: 'top 84%',
            once: true,
          },
        });

        gsap.from('[data-projects-cta]', {
          y: 18,
          opacity: 0,
          duration: 0.6,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-projects-cta]',
            start: 'top 90%',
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
      collapsingByUserRef.current = !next;
      return next;
    });
  };

  const handleExpandSettled = (isOpen: boolean) => {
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
      id="proyectos"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-12"
    >
      <SectionHeader
        index="01 / Proyectos"
        title="Trabajo seleccionado"
        dataAttr={{ 'data-projects-heading': '' }}
        action={
          <>
            <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              {showAll ? `0${mainCount}` : `0${featured.length}`} / 0{mainCount} productos
            </span>
            <Button
              href="https://github.com/dotfn"
              variant="link"
              size="sm"
              target="_blank"
              rel="noopener noreferrer"
              className="font-[family-name:var(--font-mono)]"
            >
              <GithubIcon size={14} aria-hidden="true" />
              <span>github.com/dotfn</span>
              <ArrowUpRight
                size={13}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Button>
          </>
        }
      />

      {/* Primary 2×2 Featured Showcase Grid + dissolving bottom veil when collapsed */}
      <div className="relative">
        <div data-projects-grid className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {featured.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              animateAttr
              freshnessDemo={project.id === 'bondimdp' ? freshnessDemo : undefined}
              onFreshnessChange={project.id === 'bondimdp' ? setFreshnessDemo : undefined}
            />
          ))}
        </div>

        {/* Soft gradient veil that smoothly dissolves as the extra projects expand */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 -bottom-2 h-16 bg-gradient-to-t from-[var(--surface-canvas)] via-[color-mix(in_oklch,var(--surface-canvas)_65%,transparent)] to-transparent transition-opacity duration-[var(--dur-layout)] ease-[var(--ease-out)]',
            showAll ? 'opacity-0' : 'opacity-100',
          )}
        />
      </div>

      {/* Smooth height-animated Expandable Secondary Projects + Archive */}
      <ExpandableGrid id="more-projects" open={showAll} onSettled={handleExpandSettled}>
        <div className="space-y-6 pt-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {secondary.map((project, idx) => (
              <ExpandableItem key={project.id} index={idx} className="h-full">
                <ProjectCard project={project} />
              </ExpandableItem>
            ))}
          </div>

          {archive.length > 0 ? (
            <ExpandableItem index={secondary.length}>
              <ul className="grouped-list" aria-label="Archivo de experimentos">
                {archive.map((project) => (
                  <li
                    key={project.id}
                    className="grouped-row flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[var(--ink-primary)]">
                          {project.name}
                        </h3>
                        <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
                          · {project.category} · {project.year}
                        </span>
                      </div>
                      <p className="mt-1 max-w-[62ch] text-sm text-[var(--ink-secondary)]">
                        {project.description}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {project.tech.map((tech) => (
                        <Chip key={tech} variant="neutral" shape="tag">
                          {tech}
                        </Chip>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </ExpandableItem>
          ) : null}
        </div>
      </ExpandableGrid>

      {/* Akila-style centered pill over fading horizontal hairline with rotating chevron & crossfade */}
      <div ref={toggleWrapRef} className="relative mt-8 flex items-center justify-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[var(--border-subtle)] to-transparent"
        />
        <Button
          variant="secondary"
          size="md"
          shape="pill"
          aria-expanded={showAll}
          aria-controls="more-projects"
          onClick={handleToggle}
          className="relative z-10 px-5"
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
                {showAll ? 'Ver menos' : `Ver todos los proyectos (${mainCount})`}
              </m.span>
            </AnimatePresence>
          </span>
          <ChevronDown
            size={15}
            aria-hidden="true"
            className={cn(
              'transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)]',
              showAll && 'rotate-180',
            )}
          />
        </Button>
      </div>

      {/* High-presence Editorial Conversion Block */}
      <CtaBlock
        dataAttr={{ 'data-projects-cta': '' }}
        className="mt-10"
        kicker="Disponible · Respuesta <24 h"
        title="¿Tenés un producto para diseñar o llevar a producción?"
        description="Diseño, código e IA de punta a punta — sin handoff."
        actions={
          <>
            <Button href="#contacto" variant="primary" size="lg" magnetic>
              <span>Hablemos</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
            <Button href="#como-trabajo" variant="secondary" size="lg">
              <span>Ver proceso</span>
            </Button>
          </>
        }
      />
    </section>
  );
}
