import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface LogoItemProps {
  variant?: 'marquee' | 'badge' | 'stage';
  label?: string;
  brandColor?: string;
  monochromeBrand?: boolean;
  children: ReactNode;
  className?: string;
}

export function LogoItem({
  variant = 'badge',
  label,
  brandColor,
  monochromeBrand = false,
  children,
  className,
}: LogoItemProps) {
  if (variant === 'marquee') {
    const style =
      !monochromeBrand && brandColor
        ? ({ '--brand-color': brandColor } as CSSProperties)
        : undefined;

    return (
      <li
        style={style}
        className={cn('group flex shrink-0 select-none items-center gap-2 py-2', className)}
      >
        <span
          className={cn(
            'inline-flex h-5 w-5 shrink-0 items-center justify-center text-[var(--ink-muted)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)]',
            monochromeBrand
              ? 'group-hover:text-[var(--ink-primary)]'
              : 'group-hover:text-[var(--brand-color)]',
          )}
        >
          {children}
        </span>
        {label ? (
          <span className="whitespace-nowrap font-[family-name:var(--font-mono)] text-xs font-medium tracking-[-0.01em] text-[var(--ink-secondary)] transition-colors duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:text-[var(--ink-primary)]">
            {label}
          </span>
        ) : null}
      </li>
    );
  }

  if (variant === 'stage') {
    return (
      <span
        className={cn(
          'inline-flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-3',
          className,
        )}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-1',
        className,
      )}
    >
      {children}
    </span>
  );
}
