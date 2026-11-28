import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { SpotlightCard } from '@/components/motion/spotlight-card';

export interface StatItemProps {
  value: string;
  label: string;
  variant?: 'inline' | 'compact' | 'card' | 'hero';
  className?: string;
  valueAttrs?: Record<string, string | number>;
  wrapperAttrs?: Record<string, string>;
  icon?: ReactNode;
}

export function StatItem({
  value,
  label,
  variant = 'inline',
  className,
  valueAttrs,
  wrapperAttrs,
  icon,
}: StatItemProps) {
  if (variant === 'hero') {
    return (
      <span className={cn('inline-flex items-baseline gap-2 leading-snug', className)}>
        {icon}
        <strong
          {...valueAttrs}
          className="tabular-nums font-[family-name:var(--font-display)] text-2xl font-extrabold leading-none tracking-[-0.03em] text-[var(--ink-primary)]"
        >
          {value}
        </strong>
        <span className="font-[family-name:var(--font-sans)] text-sm font-normal text-[var(--ink-secondary)]">
          {label}
        </span>
      </span>
    );
  }

  if (variant === 'card') {
    return (
      <div {...wrapperAttrs} className={cn('h-full', className)}>
        <SpotlightCard
          as="div"
          className="flex h-full flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5"
        >
          <p
            {...valueAttrs}
            className="tabular-nums font-[family-name:var(--font-mono)] text-[clamp(1.875rem,3.4vw,2.75rem)] font-bold leading-none tracking-[-0.04em] text-[var(--ink-primary)]"
          >
            {value}
          </p>
          <p className="font-[family-name:var(--font-sans)] text-xs font-medium leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
            {label}
          </p>
        </SpotlightCard>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={cn('inline-flex items-baseline gap-1 text-xs', className)}>
        <dt className="order-2 font-[family-name:var(--font-sans)] text-[var(--ink-muted)]">{label}</dt>
        <dd className="order-1 tabular-nums font-[family-name:var(--font-mono)] font-semibold text-[var(--accent-ink)]">
          {value}
        </dd>
      </div>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-[family-name:var(--font-sans)] text-xs leading-snug text-[var(--ink-secondary)]',
        className,
      )}
    >
      {icon}
      <strong className="tabular-nums font-[family-name:var(--font-mono)] font-semibold text-[var(--ink-primary)]">
        {value}
      </strong>
      <span>{label}</span>
    </span>
  );
}
