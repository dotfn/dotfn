'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import projectsData from '@/data/projects.json';
import { GithubIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { CtaBlock } from '@/components/ui/cta-block';
import { ProjectCard, type ProjectItem } from '@/components/ui/project-card';
import { SectionHeader } from '@/components/ui/section-header';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PROJECTS = projectsData as ProjectItem[];

export function Projects() {
  const scopeRef = useRef<HTMLElement>(null);
  const hasToggledRef = useRef(false);
  const [freshnessDemo, setFreshnessDemo] = useState<'live' | 'stale'>('live');
  const [showAll, setShowAll] = useState(false);

  const featured = PROJECTS.filter((p) => p.featured);
  const secondary = PROJECTS.filter((p) => !p.featured && !p.archive);
  const archive = PROJECTS.filter((p) => p.archive);
  const mainCount = featured.length + secondary.length;

  useEffect(() => {
    if (!hasToggledRef.current) return;
    ScrollTrigger.refresh();
  }, [showAll]);

  useEffect(() => {
    const onFocusProject = () => {
      hasToggledRef.current = true;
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

  return (
    <section
      ref={scopeRef}
      id="proyectos"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-12"
    >
      {/* Section Header */}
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
                className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Button>
          </>
        }
      />

      {/* Primary 2×2 Featured Showcase Grid */}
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

      {/* Expandable Secondary Projects + Archive */}
      {showAll ? (
        <div id="more-projects" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {secondary.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>

          {archive.length > 0 ? (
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
          ) : null}
        </div>
      ) : null}

      {/* Expand / Collapse Toggle — Akila-inspired pill bridging a fading hairline */}
      <div className="relative mt-8 flex items-center justify-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[var(--border-subtle)] to-transparent"
        />
        <Button
          variant="secondary"
          size="md"
          shape="pill"
          aria-expanded={showAll}
          aria-controls={showAll ? 'more-projects' : undefined}
          onClick={() => {
            hasToggledRef.current = true;
            setShowAll((prev) => !prev);
          }}
          className="relative z-10 px-5"
        >
          <span>
            {showAll ? 'Mostrar destacados' : `Ver todos los proyectos (${mainCount})`}
          </span>
          {showAll ? (
            <ChevronUp size={15} aria-hidden="true" />
          ) : (
            <ChevronDown size={15} aria-hidden="true" />
          )}
        </Button>
      </div>

      {/* Conversion CTA Block */}
      <CtaBlock
        dataAttr={{ 'data-projects-cta': '' }}
        className="mt-10"
        kicker="Disponible · Respuesta <24 h"
        title="¿Tenés un producto para diseñar o llevar a producción?"
        description="Diseño, código e IA de punta a punta — sin handoff."
        actions={
          <>
            <Button href="#contacto" variant="primary" size="lg" magnetic>
              <span>Agendar llamada</span>
              <ArrowRight
                size={16}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1"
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
