import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'tertiary';

interface CommonProps {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}

type ButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type LinkProps = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-[var(--accent-fill)] text-[var(--accent-on-fill)] border-transparent hover:bg-[var(--accent-fill-hov)]',
  secondary:
    'bg-[var(--surface-raised)] text-[var(--ink-primary)] border-[var(--border-control)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)]',
  tertiary:
    'bg-transparent text-[var(--ink-secondary)] border-transparent hover:text-[var(--accent-ink)] hover:bg-[var(--surface-subtle)]',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2 rounded-[var(--radius-md)] border font-[family-name:var(--font-display)] text-sm font-semibold leading-none tracking-[-0.01em] no-underline cursor-pointer select-none transition-[background-color,color,border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] active:scale-[0.98]';

export function Button({
  variant = 'primary',
  children,
  className,
  ...rest
}: ButtonProps | LinkProps) {
  const classes = cn(BASE_CLASSES, VARIANT_CLASSES[variant], className);

  if ('href' in rest && rest.href !== undefined) {
    const { href, ...linkRest } = rest;
    const isInternal = href.startsWith('/') && !href.startsWith('//');
    if (isInternal) {
      return (
        <Link href={href} className={classes} {...linkRest}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} className={classes} {...linkRest}>
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}
