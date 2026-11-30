import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type ChipVariant = 'neutral' | 'accent' | 'warm';
export type ChipShape = 'tag' | 'pill';
export type ChipSize = 'sm' | 'md';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  shape?: ChipShape;
  size?: ChipSize;
  mono?: boolean;
  children: ReactNode;
}

export interface InteractiveChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  shape?: ChipShape;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ChipVariant, string> = {
  neutral: 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]',
  accent: 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]',
  warm: 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm-ink)]',
};

const SHAPE_CLASSES: Record<ChipShape, string> = {
  tag: 'rounded-[var(--radius-xs)]',
  pill: 'rounded-[var(--radius-xs)]',
};

const SIZE_CLASSES: Record<ChipSize, string> = {
  sm: 'px-2 py-1',
  md: 'px-3 py-1',
};

export function Chip({
  variant = 'neutral',
  shape = 'tag',
  size = shape === 'pill' ? 'md' : 'sm',
  mono = false,
  className,
  children,
  ...rest
}: ChipProps) {
  return (
    <span
      className={cn(
        'tabular-nums inline-flex items-center gap-2 border font-medium leading-snug transition-[background-color,color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
        mono
          ? 'font-[family-name:var(--font-mono)] text-xs'
          : 'font-[family-name:var(--font-sans)] text-[13px]',
        VARIANT_CLASSES[variant],
        SHAPE_CLASSES[shape],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

export function InteractiveChip({
  selected = false,
  shape = 'pill',
  className,
  children,
  type = 'button',
  ...rest
}: InteractiveChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'tabular-nums inline-flex min-h-11 lg:min-h-9 cursor-pointer select-none items-center justify-center gap-2 border px-4 py-2 font-[family-name:var(--font-sans)] text-sm font-semibold leading-none transition-[background-color,color,border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
        SHAPE_CLASSES[shape],
        selected
          ? 'border-[var(--accent-fill)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-secondary)] hover:border-[var(--accent-ink)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] focus-visible:bg-[var(--surface-subtle)]',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export const Tag = Chip;
