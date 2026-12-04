import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SectionHeaderProps {
  title: ReactNode;
  description?: string;
  action?: ReactNode;
  size?: 'default' | 'compact';
  className?: string;
  titleClassName?: string;
  dataAttr?: Record<string, string>;
}

export function SectionHeader({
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
        <h2
          className={cn(
            'font-bold text-[var(--ink-primary)]',
            size === 'compact'
              ? 'text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.12] tracking-[-0.025em]'
              : 'text-[clamp(2rem,3.6vw,3rem)] leading-[1.06] tracking-[-0.03em]',
            titleClassName,
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-2 max-w-[54ch] text-base leading-[1.5] text-[var(--ink-secondary)]">
            {description}
          </p>
        ) : null}
      </div>

      {action ? <div className="flex shrink-0 flex-wrap items-center gap-4">{action}</div> : null}
    </div>
  );
}
