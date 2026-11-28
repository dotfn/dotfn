import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SectionHeaderProps {
  index?: string;
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  size?: 'default' | 'compact';
  className?: string;
  titleClassName?: string;
  dataAttr?: Record<string, string>;
}

export function SectionHeader({
  index,
  title,
  description,
  action,
  size = 'default',
  className,
  titleClassName,
  dataAttr,
}: SectionHeaderProps) {
  return (
    <div
      {...dataAttr}
      className={cn(
        size === 'compact' ? 'mb-4' : 'mb-8',
        action ? 'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between' : '',
        className,
      )}
    >
      <div className="min-w-0">
        {index ? (
          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            {index}
          </span>
        ) : null}
        <h2
          className={cn(
            'mt-2 font-bold text-[var(--ink-primary)]',
            size === 'compact'
              ? 'text-[clamp(1.5rem,2.2vw,2rem)] leading-[1.12] tracking-[-0.025em]'
              : 'text-[clamp(2rem,3.4vw,3rem)] leading-[1.04] tracking-[-0.03em]',
            titleClassName,
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-3 max-w-[56ch] text-base leading-relaxed text-[var(--ink-secondary)]">
            {description}
          </p>
        ) : null}
      </div>

      {action ? <div className="flex shrink-0 flex-wrap items-center gap-4">{action}</div> : null}
    </div>
  );
}
