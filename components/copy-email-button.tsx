'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { playSuccess } from '@/lib/sound';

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
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (await copyText(email)) {
      playSuccess();
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Button
      variant="secondary"
      size="md"
      aria-live="polite"
      onClick={handleCopy}
      className={cn('font-[family-name:var(--font-mono)] text-xs', className)}
    >
      {copied ? (
        <>
          <Check size={14} className="text-[var(--accent-ink)]" aria-hidden="true" />
          <span>¡Copiado!</span>
        </>
      ) : (
        <>
          <Copy size={14} aria-hidden="true" />
          <span>{email}</span>
        </>
      )}
    </Button>
  );
}
