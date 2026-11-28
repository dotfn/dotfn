'use client';

import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Magnetic } from '@/components/motion/magnetic';
import { playClick } from '@/lib/sound';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonShape = 'default' | 'pill';

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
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
    'border border-transparent bg-[var(--accent-fill)] text-[var(--accent-on-fill)] hover:bg-[var(--accent-fill-hov)] active:scale-[0.98]',
  secondary:
    'border border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-primary)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.98]',
  ghost:
    'border border-transparent bg-transparent text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] active:scale-[0.98]',
  link:
    'border-0 bg-transparent text-[var(--accent-ink)] hover:underline underline-offset-4',
};

const ACTIVE_SECONDARY_CLASSES =
  'border-[var(--accent-fill)] bg-[var(--accent-soft)] text-[var(--accent-ink)] hover:border-[var(--accent-ink)]';

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-11 lg:min-h-9 px-3 py-2 text-xs',
  md: 'min-h-11 px-4 py-2 text-sm',
  lg: 'min-h-12 px-6 py-3 text-sm',
};

const ICON_ONLY_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 p-0',
  md: 'min-h-11 min-w-11 p-0',
  lg: 'min-h-12 min-w-12 p-0',
};

const LINK_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-11 lg:min-h-8 px-0 py-1 text-xs',
  md: 'min-h-11 lg:min-h-9 px-0 py-1 text-sm',
  lg: 'min-h-11 px-0 py-1 text-base',
};

function getRadiusClass(variant: ButtonVariant, shape: ButtonShape, iconOnly: boolean): string {
  if (variant === 'link') return 'rounded-[var(--radius-xs)]';
  if (shape === 'pill') return 'rounded-[var(--radius-pill)]';
  if (iconOnly) return 'rounded-[var(--radius-sm)]';
  return 'rounded-[var(--radius-md)]';
}

const BASE_CLASSES =
  'group inline-flex items-center justify-center gap-2 font-[family-name:var(--font-display)] font-semibold leading-none tracking-[-0.01em] no-underline cursor-pointer select-none transition-[background-color,color,border-color,box-shadow,transform,opacity] duration-[var(--dur-micro)] ease-[var(--ease-out)] disabled:pointer-events-none disabled:opacity-50';

export function Button({
  variant = 'primary',
  size = 'md',
  shape = 'default',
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

  const radiusClass = getRadiusClass(variant, shape, iconOnly);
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
