'use client';

import type { ReactNode } from 'react';
import { SpotlightCard } from '@/components/motion/spotlight-card';
import { Chip } from '@/components/ui/chip';

export interface CtaBlockProps {
  kicker?: string;
  title: ReactNode;
  description?: string;
  actions: ReactNode;
  className?: string;
  dataAttr?: Record<string, string>;
}

export function CtaBlock({
  kicker,
  title,
  description,
  actions,
  className,
  dataAttr,
}: CtaBlockProps) {
  return (
    <div {...dataAttr} className={className}>
      <SpotlightCard
        as="div"
        className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 sm:p-8 lg:p-10"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[var(--accent-fill)] via-[var(--accent-border)] to-transparent"
        />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
          <div className="min-w-0 max-w-[54ch]">
            {kicker ? (
              <Chip variant="accent" shape="pill" className="mb-3">
                <span
                  className="inline-block h-2 w-2 rounded-full bg-[var(--accent-fill)]"
                  aria-hidden="true"
                />
                <span>{kicker}</span>
              </Chip>
            ) : null}
            <h3 className="font-[family-name:var(--font-display)] text-[clamp(1.375rem,2.4vw,1.875rem)] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--ink-primary)]">
              {title}
            </h3>
            {description ? (
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
                {description}
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>
        </div>
      </SpotlightCard>
    </div>
  );
}
