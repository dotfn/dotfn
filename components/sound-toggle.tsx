'use client';

import { useSyncExternalStore } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/cn';
import { isSoundEnabled, setSoundEnabled, subscribeSound } from '@/lib/sound';

export function SoundToggle({ id, className }: { id?: string; className?: string }) {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, () => false);
  const label = enabled ? 'Silenciar sonido de interfaz' : 'Activar sonido de interfaz';

  return (
    <button
      id={id}
      type="button"
      onClick={() => setSoundEnabled(!enabled)}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] cursor-pointer transition-[color,border-color,background-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.96]',
        enabled
          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
          : 'text-[var(--ink-secondary)]',
        className,
      )}
    >
      {enabled ? (
        <Volume2 size={16} aria-hidden="true" />
      ) : (
        <VolumeX size={16} aria-hidden="true" />
      )}
    </button>
  );
}
