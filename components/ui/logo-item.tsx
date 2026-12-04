import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface LogoItemProps {
  variant?: 'stack' | 'marquee' | 'badge' | 'stage';
  label?: string;
  count?: string | number;
  active?: boolean;
  brandColor?: string;
  monochromeBrand?: boolean;
  children: ReactNode;
  className?: string;
}

export function LogoItem({
  variant = 'badge',
  label,
  count,
  active = false,
  children,
  className,
}: LogoItemProps) {
  if (variant === 'stack' || variant === 'marquee') {
    return (
      <li
        className={cn(
          'group inline-flex shrink-0 select-none items-center gap-2 py-2 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)]',
          active
            ? 'text-[var(--ink-primary)]'
            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
          className,
        )}
      >
        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center">
          {children}
        </span>
        {label ? (
          <span className="whitespace-nowrap font-[family-name:var(--font-sans)] text-sm font-medium leading-none tracking-[-0.01em]">
            {label}
          </span>
        ) : null}
        {count !== undefined ? (
          <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
            {count}
          </span>
        ) : null}
      </li>
    );
  }

  if (variant === 'stage') {
    return (
      <span
        className={cn(
          'inline-flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-inner)] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-3',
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
        'inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--logo-tile-bg)] p-1',
        className,
      )}
    >
      {children}
    </span>
  );
}
