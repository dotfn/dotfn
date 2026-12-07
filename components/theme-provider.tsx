'use client';

import { useEffect, useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react';
import { THEME_DARK_MQ as DARK_MQ, THEME_STORAGE_KEY as STORAGE_KEY } from '@/lib/theme';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type ThemeSetting = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

function readStoredTheme(): ThemeSetting {
  if (typeof window === 'undefined') return 'system';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // Ignore storage access restrictions
  }
  return 'system';
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia(DARK_MQ).matches ? 'dark' : 'light';
}

function getResolvedTheme(): ResolvedTheme {
  const stored = readStoredTheme();
  return stored === 'system' ? getSystemTheme() : stored;
}

function applyThemeToDom(resolved: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', resolved);
  root.style.colorScheme = resolved;
}

function setThemeValue(next: ThemeSetting | ((prev: ThemeSetting) => ThemeSetting)) {
  const prev = readStoredTheme();
  const value = typeof next === 'function' ? next(prev) : next;
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  applyThemeToDom(value === 'system' ? getSystemTheme() : value);
  notify();
}

function subscribeTheme(cb: () => void) {
  listeners.add(cb);
  if (typeof window === 'undefined') {
    return () => {
      listeners.delete(cb);
    };
  }

  const mq = window.matchMedia(DARK_MQ);
  const handleMedia = () => {
    if (readStoredTheme() === 'system') {
      applyThemeToDom(getSystemTheme());
    }
    cb();
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      applyThemeToDom(getResolvedTheme());
      cb();
    }
  };

  mq.addEventListener('change', handleMedia);
  window.addEventListener('storage', handleStorage);

  return () => {
    listeners.delete(cb);
    mq.removeEventListener('change', handleMedia);
    window.removeEventListener('storage', handleStorage);
  };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // THEME_INIT_SCRIPT already set the theme before paint; this re-applies it after React's
  // dev Strict Mode remount resets <html> attributes (a no-op in production).
  useIsomorphicLayoutEffect(() => {
    applyThemeToDom(getResolvedTheme());
  }, []);

  return children;
}

export function useTheme() {
  const theme = useSyncExternalStore<ThemeSetting>(
    subscribeTheme,
    readStoredTheme,
    () => 'system',
  );
  const resolvedTheme = useSyncExternalStore<ResolvedTheme>(
    subscribeTheme,
    getResolvedTheme,
    () => 'light',
  );

  return {
    theme,
    resolvedTheme,
    setTheme: setThemeValue,
  };
}
