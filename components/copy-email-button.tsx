'use client';

import { useEffect, useRef, useState } from 'react';
import { m } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/cn';
import { MOTION_DUR, MOTION_EASE } from '@/lib/motion';
import { Button } from '@/components/ui/button';
import { playSuccess } from '@/lib/sound';
import { useLocale } from '@/components/i18n/locale-provider';

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  try {
    return document.execCommand('copy');
  } finally {
    textarea.remove();
  }
}

export function CopyEmailButton({
  email = 'dotfn.contact@gmail.com',
  variant = 'secondary',
  className,
}: {
  email?: string;
  variant?: 'secondary' | 'quiet';
  className?: string;
}) {
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    if (await copyText(email)) {
      playSuccess();
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 2000);
    }
  };

  if (variant === 'quiet') {
    return (
      <button
        type="button"
        onClick={handleCopy}
        aria-live="polite"
        className={cn(
          'group -mx-2 inline-grid min-h-11 w-fit cursor-pointer items-center rounded-[var(--radius-xs)] px-2 text-left font-[family-name:var(--font-mono)] text-xs font-medium transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] lg:min-h-8',
          className,
        )}
      >
        <span
          aria-hidden={copied ? 'true' : undefined}
          className={cn(
            'col-start-1 row-start-1 inline-flex items-center gap-2 transition-opacity duration-[var(--dur-micro)]',
            copied
              ? 'pointer-events-none opacity-0'
              : 'text-[var(--ink-secondary)] opacity-100 group-hover:text-[var(--ink-primary)]',
          )}
        >
          <Copy
            size={14}
            strokeWidth={1.75}
            aria-hidden="true"
            className="shrink-0 text-[var(--ink-muted)] transition-colors duration-[var(--dur-micro)] group-hover:text-[var(--accent-ink)]"
          />
          <span>{email}</span>
        </span>
        <span
          aria-hidden={!copied ? 'true' : undefined}
          className={cn(
            'col-start-1 row-start-1 inline-flex items-center gap-2 text-[var(--accent-ink)] transition-opacity duration-[var(--dur-micro)]',
            copied ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
        >
          <Check size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
          <span>{locale === 'es' ? '¡Email copiado!' : 'Email copied!'}</span>
        </span>
      </button>
    );
  }

  return (
    <Button
      variant="secondary"
      size="md"
      active={copied}
      onClick={handleCopy}
      aria-live="polite"
      className={cn(className)}
    >
      <span className="inline-grid items-center">
        <span
          aria-hidden={copied ? 'true' : undefined}
          className={cn(
            'col-start-1 row-start-1 inline-flex items-center gap-2 transition-opacity duration-[var(--dur-micro)]',
            copied ? 'pointer-events-none opacity-0' : 'opacity-100',
          )}
        >
          <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{email}</span>
        </span>
        <m.span
          aria-hidden={!copied ? 'true' : undefined}
          initial={false}
          animate={{ opacity: copied ? 1 : 0 }}
          transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
          className={cn(
            'col-start-1 row-start-1 inline-flex items-center gap-2',
            !copied && 'pointer-events-none',
          )}
        >
          <Check
            size={16}
            strokeWidth={1.75}
            className="text-[var(--accent-ink)]"
            aria-hidden="true"
          />
          <span>{locale === 'es' ? '¡Copiado!' : 'Copied!'}</span>
        </m.span>
      </span>
    </Button>
  );
}
