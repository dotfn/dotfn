'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { Chip } from '@/components/ui/chip';
import { SectionHeader } from '@/components/ui/section-header';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TOOL_GROUPS = [
  {
    label: 'UI & Web',
    items: ['React', 'Next.js', 'TypeScript', 'Astro', 'Tailwind CSS', 'Figma'],
  },
  {
    label: 'Nativo & Backend',
    items: ['Tauri', 'Swift', 'Node.js', 'Python', 'Supabase', 'Git / GitHub'],
  },
  {
    label: 'IA & Flujo',
    items: ['Claude', 'Cursor', 'Gemini', 'Flujos agénticos'],
  },
];

export function CurrentFocus() {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-tool-chip]', {
          y: 10,
          opacity: 0,
          duration: 0.45,
          stagger: 0.03,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-tool-matrix]',
            start: 'top 86%',
            once: true,
          },
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <div ref={scopeRef} id="foco" className="flex flex-col">
      <SectionHeader index="04 / Foco Actual" title="Human in the Loop" size="compact" />

      <div
        data-tool-matrix
        className="flex flex-1 flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5"
      >
        <p className="max-w-[54ch] text-base leading-relaxed text-[var(--ink-secondary)]">
          Agentes IA para velocidad; revisión y criterio humano en cada línea que sale a producción.
        </p>

        <dl className="mt-6 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
          {TOOL_GROUPS.map((group) => (
            <div key={group.label} className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[132px_1fr]">
              <dt className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                {group.label}
              </dt>
              <dd className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <Chip
                    key={item}
                    variant="neutral"
                    shape="tag"
                    data-tool-chip=""
                    className="text-[var(--ink-primary)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--accent-border)] hover:text-[var(--accent-ink)]"
                  >
                    {item}
                  </Chip>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
