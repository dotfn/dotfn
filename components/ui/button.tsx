'use client';

import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Magnetic } from '@/components/motion/magnetic';
import { playClick } from '@/lib/sound';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
  active?: boolean;
  magnetic?: boolean;
  children: ReactNode;
  className?: string;
}

export type ButtonAsButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

export type ButtonAsLinkProps = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export type ButtonProps = ButtonAsButtonProps | ButtonAsLinkProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border border-transparent bg-[var(--accent-fill)] text-[var(--accent-on-fill)] hover:bg-[var(--accent-fill-hov)] focus-visible:bg-[var(--accent-fill-hov)]',
  secondary:
    'border border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-primary)] hover:border-[var(--accent-ink)] hover:bg-[var(--surface-subtle)] hover:text-[var(--accent-ink)] focus-visible:bg-[var(--surface-subtle)] focus-visible:text-[var(--accent-ink)]',
  ghost:
    'border border-transparent bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] focus-visible:bg-[var(--surface-subtle)] focus-visible:text-[var(--ink-primary)]',
  link:
    'link-underline border-0 bg-transparent text-[var(--accent-ink)]',
};

const ACTIVE_SECONDARY_CLASSES =
  'border-[var(--accent-fill)] bg-[var(--accent-soft)] text-[var(--accent-ink)] hover:border-[var(--accent-ink)]';

/**
 * Unified height & padding ladder across the entire site.
 * Touch (< 1024px) always meets >= 44px hit-target floor.
 */
const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-11 lg:h-9 px-3 text-sm',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-5 text-[15px]',
};

const ICON_ONLY_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-11 w-11 lg:h-9 lg:w-9 p-0',
  md: 'h-11 w-11 p-0',
  lg: 'h-12 w-12 p-0',
};

// Short labels ("CV", "Home") still get a full hit target: 44px on touch, 24px with a pointer.
const LINK_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-11 min-w-11 lg:min-h-8 lg:min-w-6 px-0 py-1 text-sm',
  md: 'min-h-11 min-w-11 lg:min-h-9 lg:min-w-6 px-0 py-1 text-sm',
  lg: 'min-h-11 min-w-11 px-0 py-1 text-base',
};

/** Single radius language for every button in dotfn.dev (no pill buttons). */
function getRadiusClass(variant: ButtonVariant): string {
  if (variant === 'link') return 'rounded-[var(--radius-xs)]';
  return 'rounded-[var(--radius-sm)]';
}

const BASE_CLASSES =
  'group inline-flex items-center justify-center gap-2 font-[family-name:var(--font-sans)] font-semibold leading-none tracking-[-0.01em] whitespace-nowrap no-underline cursor-pointer select-none transition-[background-color,color,border-color,box-shadow,transform,opacity] duration-[var(--dur-micro)] ease-[var(--ease-out)] active:scale-[0.98] active:duration-[var(--dur-instant)] disabled:pointer-events-none disabled:opacity-50';

export function Button({
  variant = 'primary',
  size = 'md',
  iconOnly = false,
  active = false,
  magnetic = false,
  children,
  className,
  ...rest
}: ButtonProps) {
  const sizeClass =
    variant === 'link'
      ? LINK_SIZE_CLASSES[size]
      : iconOnly
        ? ICON_ONLY_SIZE_CLASSES[size]
        : SIZE_CLASSES[size];

  const radiusClass = getRadiusClass(variant);
  const activeClass = active && variant === 'secondary' ? ACTIVE_SECONDARY_CLASSES : undefined;
  const classes = cn(BASE_CLASSES, VARIANT_CLASSES[variant], activeClass, sizeClass, radiusClass, className);

  const wrap = (node: ReactNode) => (magnetic ? <Magnetic>{node}</Magnetic> : node);

  if ('href' in rest && rest.href !== undefined) {
    const { href, onClick, ...linkRest } = rest;
    const isInternal = href.startsWith('/') && !href.startsWith('//');
    const handleClick: AnchorHTMLAttributes<HTMLAnchorElement>['onClick'] = (event) => {
      playClick();
      onClick?.(event);
    };

    if (isInternal) {
      return wrap(
        <Link href={href} className={classes} onClick={handleClick} {...linkRest}>
          {children}
        </Link>,
      );
    }
    return wrap(
      <a href={href} className={classes} onClick={handleClick} {...linkRest}>
        {children}
      </a>,
    );
  }

  const { onClick, type = 'button', ...btnRest } = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return wrap(
    <button
      type={type}
      className={classes}
      onClick={(event) => {
        playClick();
        onClick?.(event);
      }}
      {...btnRest}
    >
      {children}
    </button>,
  );
}
