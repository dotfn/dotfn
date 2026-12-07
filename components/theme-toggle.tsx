'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from '@/components/theme-provider';
import { AnimatePresence, m } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { MOTION_DUR, MOTION_EASE } from '@/lib/motion';
import { Button, type ButtonVariant } from '@/components/ui/button';
import { useLocale } from '@/components/i18n/locale-provider';

const LABEL = {
  es: { light: 'Cambiar a modo claro', dark: 'Cambiar a modo oscuro' },
  en: { light: 'Switch to light mode', dark: 'Switch to dark mode' },
};

const emptySubscribe = () => () => {};

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function ThemeToggle({
  id,
  className,
  variant = 'secondary',
}: {
  id?: string;
  className?: string;
  variant?: ButtonVariant;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);

  const isDark = mounted ? resolvedTheme === 'dark' : false;
  const t = LABEL[useLocale()];
  const label = isDark ? t.light : t.dark;

  const handleToggle = () => {
    if (!reducedMotion) {
      const root = document.documentElement;
      root.classList.add('theme-transitioning');
      window.setTimeout(() => root.classList.remove('theme-transitioning'), 320);
    }
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <Button
      id={id}
      variant={variant}
      size="sm"
      iconOnly
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className={className}
    >
      <AnimatePresence mode="wait" initial={false}>
        <m.span
          key={mounted ? (isDark ? 'sun' : 'moon') : 'initial'}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72, rotate: -24 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, rotate: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72, rotate: 24 }}
          transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
          className="inline-flex items-center justify-center"
        >
          {mounted ? (
            isDark ? (
              <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
            )
          ) : (
            <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
          )}
        </m.span>
      </AnimatePresence>
    </Button>
  );
}
