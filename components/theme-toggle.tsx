'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/cn';
import { playClick } from '@/lib/sound';

const emptySubscribe = () => () => {};

export function ThemeToggle({ id, className }: { id?: string; className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const isDark = mounted ? resolvedTheme === 'dark' : false;
  const label = isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';

  return (
    <button
      id={id}
      type="button"
      onClick={() => {
        playClick();
        setTheme(isDark ? 'light' : 'dark');
      }}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex items-center justify-center min-h-11 min-w-11 lg:min-h-9 lg:min-w-9 rounded-[var(--radius-sm)] border border-[var(--border-control)] bg-[var(--surface-raised)] text-[var(--ink-secondary)] cursor-pointer transition-[color,border-color,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:border-[var(--accent-ink)] hover:text-[var(--accent-ink)] active:scale-[0.96]',
        className,
      )}
    >
      {mounted ? (
        isDark ? (
          <Sun size={16} aria-hidden="true" />
        ) : (
          <Moon size={16} aria-hidden="true" />
        )
      ) : (
        <Sun size={16} aria-hidden="true" />
      )}
    </button>
  );
}
