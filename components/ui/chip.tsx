import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type ChipVariant = 'neutral' | 'accent' | 'warm';
export type ChipShape = 'tag' | 'pill';
export type ChipSize = 'sm' | 'md';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  shape?: ChipShape;
  size?: ChipSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ChipVariant, string> = {
  neutral: 'border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]',
  accent: 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]',
  warm: 'border-[var(--warm-border)] bg-[var(--warm-soft)] text-[var(--warm-ink)]',
};

const SHAPE_CLASSES: Record<ChipShape, string> = {
  tag: 'rounded-[var(--radius-xs)]',
  pill: 'rounded-[var(--radius-pill)]',
};

const SIZE_CLASSES: Record<ChipSize, string> = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1 text-xs',
};

export function Chip({
  variant = 'neutral',
  shape = 'tag',
  size = shape === 'pill' ? 'md' : 'sm',
  className,
  children,
  ...rest
}: ChipProps) {
  return (
    <span
      className={cn(
        'tabular-nums inline-flex items-center gap-2 border font-[family-name:var(--font-mono)] font-medium leading-snug',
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

export const Tag = Chip;
