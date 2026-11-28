'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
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
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--surface-raised)] px-4 py-2 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-primary)] cursor-pointer transition-[border-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.98]',
        className,
      )}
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
    </button>
  );
}
