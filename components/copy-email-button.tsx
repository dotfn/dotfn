'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, m } from 'motion/react';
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
  className,
}: {
  email?: string;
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

  return (
    <Button
      variant="secondary"
      size="md"
      active={copied}
      onClick={handleCopy}
      aria-live="polite"
      className={cn(className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <m.span
            key="copied"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
            className="inline-flex items-center gap-2"
          >
            <Check size={16} strokeWidth={1.75} className="text-[var(--accent-ink)]" aria-hidden="true" />
            <span>{locale === 'es' ? '¡Copiado!' : 'Copied!'}</span>
          </m.span>
        ) : (
          <m.span
            key="copy"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
            className="inline-flex items-center gap-2"
          >
            <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>{email}</span>
          </m.span>
        )}
      </AnimatePresence>
    </Button>
  );
}
