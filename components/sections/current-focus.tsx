'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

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
      <div className="mb-4">
        <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
          04 / Foco Actual
        </span>
        <h2 className="mt-2 text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--ink-primary)]">
          Human in the Loop
        </h2>
      </div>

      <div
        data-tool-matrix
        className="flex flex-1 flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5"
      >
        <p className="max-w-[54ch] text-base leading-relaxed text-[var(--ink-secondary)]">
          Uso agentes de IA para prototipar, programar y automatizar, pero la decisión final es
          humana. Así se gana velocidad sin perder criterio ni calidad.
        </p>

        <dl className="mt-6 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
          {TOOL_GROUPS.map((group) => (
            <div key={group.label} className="grid grid-cols-1 gap-2 py-3 sm:grid-cols-[132px_1fr]">
              <dt className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.06em] text-[var(--ink-muted)]">
                {group.label}
              </dt>
              <dd className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    data-tool-chip
                    className="rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-primary)] transition-colors duration-[var(--dur-fast)] hover:border-[var(--accent-border)] hover:text-[var(--accent-ink)]"
                  >
                    {item}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
