'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { cn } from '@/lib/cn';
import { useLocale } from '@/components/i18n/locale-provider';
import type { Copy } from '@/lib/i18n/copy';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ImpactMetric {
  value: string;
  prefix: string;
  target: number;
  suffix: string;
  label: string;
}

const IMPACT_METRICS: Copy<readonly ImpactMetric[]> = {
  es: [
    { value: '22,9k', prefix: '', target: 22.9, suffix: 'k', label: 'usuarios BondiMDP' },
    { value: '763k', prefix: '', target: 763, suffix: 'k', label: 'vistas en 90 días' },
    { value: '79', prefix: '', target: 79, suffix: '', label: 'releases Macroblank' },
    { value: '<6h', prefix: '<', target: 6, suffix: 'h', label: 'Hackathon Cursor MdP' },
  ],
  en: [
    { value: '22.9k', prefix: '', target: 22.9, suffix: 'k', label: 'BondiMDP users' },
    { value: '763k', prefix: '', target: 763, suffix: 'k', label: 'views in 90 days' },
    { value: '79', prefix: '', target: 79, suffix: '', label: 'Macroblank releases' },
    { value: '<6h', prefix: '<', target: 6, suffix: 'h', label: 'Hackathon Cursor MdP' },
  ],
};

export interface ImpactStripProps {
  className?: string;
}

export function ImpactStrip({ className }: ImpactStripProps = {}) {
  const locale = useLocale();
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-impact-value]').forEach((el, index) => {
          const finalText = el.dataset.impactValue ?? '';
          const prefix = el.dataset.impactPrefix ?? '';
          const suffix = el.dataset.impactSuffix ?? '';
          const target = Number(el.dataset.impactTarget);
          if (!Number.isFinite(target) || target <= 0) return;

          const counter = { val: 0 };
          gsap.to(counter, {
            val: target,
            duration: 0.9,
            delay: index * 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '[data-impact-strip]',
              start: 'top 86%',
              once: true,
            },
            onUpdate: () => {
              const formatted = Number.isInteger(target)
                ? String(Math.round(counter.val))
                : locale === 'es'
                  ? counter.val.toFixed(1).replace('.', ',')
                  : counter.val.toFixed(1);
              el.textContent = `${prefix}${formatted}${suffix}`;
            },
            onComplete: () => {
              el.textContent = finalText;
            },
          });
        });
      });
    },
    { scope: scopeRef, dependencies: [locale] },
  );

  return (
    <div
      ref={scopeRef}
      aria-label={locale === 'es' ? 'Impacto en producción' : 'Impact in production'}
      className={cn('border-y border-[var(--hairline)] py-5 sm:py-8', className)}
    >
      <ul
        data-impact-strip
        className="grid grid-cols-2 gap-x-6 gap-y-4 sm:gap-y-6 lg:grid-cols-4 lg:gap-x-0 lg:divide-x lg:divide-[var(--hairline)]"
      >
        {IMPACT_METRICS[locale].map((metric) => (
          <li key={metric.label} className="lg:px-6 lg:first:pl-0 lg:last:pr-0">
            <span
              data-impact-value={metric.value}
              data-impact-prefix={metric.prefix}
              data-impact-target={metric.target}
              data-impact-suffix={metric.suffix}
              className="block font-[family-name:var(--font-display)] text-[2rem] font-bold leading-none tracking-[-0.04em] text-[var(--ink-primary)] tabular-nums lg:text-5xl"
            >
              {metric.value}
            </span>
            <span className="mt-2 block text-sm text-[var(--ink-secondary)]">
              {metric.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
