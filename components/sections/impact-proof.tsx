'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { SpotlightCard } from '@/components/motion/spotlight-card';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ImpactStat {
  value: string;
  prefix: string;
  target: number;
  suffix: string;
  label: string;
}

const IMPACT_STATS: readonly ImpactStat[] = [
  {
    value: '21k+',
    prefix: '',
    target: 21,
    suffix: 'k+',
    label: 'Usuarios orgánicos en BondiMDP',
  },
  {
    value: '+87k',
    prefix: '+',
    target: 87,
    suffix: 'k',
    label: 'Sesiones en producción',
  },
  {
    value: '<6h',
    prefix: '<',
    target: 6,
    suffix: 'h',
    label: 'Idea a demo · Hackathon Cursor MdP',
  },
  {
    value: '6',
    prefix: '',
    target: 6,
    suffix: '',
    label: 'Productos propios publicados',
  },
];

export function ImpactProof() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-impact-card]', {
          y: 20,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-impact-grid]',
            start: 'top 86%',
            once: true,
          },
        });

        gsap.utils.toArray<HTMLElement>('[data-impact-value]').forEach((el, index) => {
          const finalText = el.dataset.impactValue ?? '';
          const prefix = el.dataset.impactPrefix ?? '';
          const suffix = el.dataset.impactSuffix ?? '';
          const target = Number(el.dataset.impactTarget);
          if (!Number.isFinite(target) || target <= 0) return;

          const counter = { val: 0 };
          gsap.to(counter, {
            val: target,
            duration: 0.95,
            delay: index * 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '[data-impact-grid]',
              start: 'top 86%',
              once: true,
            },
            onUpdate: () => {
              el.textContent = `${prefix}${Math.round(counter.val)}${suffix}`;
            },
            onComplete: () => {
              el.textContent = finalText;
            },
          });
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      aria-label="Impacto en producción"
      className="mx-auto max-w-[1160px] px-4 py-12 sm:px-6 sm:py-16 lg:px-12"
    >
      <ul
        data-impact-grid
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {IMPACT_STATS.map((stat) => (
          <li key={stat.label} data-impact-card className="h-full">
            <SpotlightCard
              as="div"
              className="flex h-full flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5"
            >
              <p
                data-impact-value={stat.value}
                data-impact-prefix={stat.prefix}
                data-impact-target={stat.target}
                data-impact-suffix={stat.suffix}
                className="tabular-nums font-[family-name:var(--font-mono)] text-[clamp(1.875rem,3.4vw,2.75rem)] font-bold leading-none tracking-[-0.04em] text-[var(--ink-primary)]"
              >
                {stat.value}
              </p>
              <p className="text-xs font-medium leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                {stat.label}
              </p>
            </SpotlightCard>
          </li>
        ))}
      </ul>
    </section>
  );
}
