'use client';

import { useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { m } from 'motion/react';
import { cn } from '@/lib/cn';
import {
  LOCALES,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_NAME,
  LOCALE_SHORT,
  HTML_LANG,
  localizePath,
  parseLocalePath,
  type Locale,
} from '@/lib/i18n/config';
import { MOTION_DUR, MOTION_SPRING } from '@/lib/motion';
import { playTick } from '@/lib/sound';
import { useLocale } from '@/components/i18n/locale-provider';

/** sessionStorage flag read by LocaleProvider to play the enter fade after a switch. */
export const LANG_SWITCH_FLAG = 'dotfn:lang-switch';

const GROUP_LABEL: Record<Locale, string> = { es: 'Idioma', en: 'Language' };

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function saveLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}

/**
 * Navigates to the current page (and section) in another language: saves the choice,
 * fades the page out on --dur-micro and pushes the localized URL. Shared by the ES/EN
 * switch and the ⌘K palette.
 */
export function useSwitchLocale() {
  const pathname = usePathname();
  const router = useRouter();
  return (target: Locale) => {
    const { path } = parseLocalePath(pathname);
    saveLocale(target);
    const href = `${localizePath(path, target)}${window.location.hash}`;
    if (prefersReducedMotion()) {
      router.push(href);
      return;
    }
    try {
      sessionStorage.setItem(LANG_SWITCH_FLAG, '1');
    } catch {
      // storage blocked: the switch still works, just without the enter fade
    }
    document.documentElement.classList.add('lang-leaving');
    window.setTimeout(() => router.push(href), MOTION_DUR.micro * 1000);
  };
}

export interface LocaleSwitchProps {
  /** Unique per instance so header and footer pills animate independently. */
  id: string;
  className?: string;
}

/**
 * ES / EN switch. Two crawlable links (hreflang) with the same sliding active pill as the
 * nav; on click it stores the choice, slides the pill, fades the page out and navigates
 * to the same page (and section) in the other language.
 */
export function LocaleSwitch({ id, className }: LocaleSwitchProps) {
  const locale = useLocale();
  const pathname = usePathname();
  const switchLocale = useSwitchLocale();
  const [pending, setPending] = useState<Locale | null>(null);
  const { path } = parseLocalePath(pathname);
  const shown = pending ?? locale;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, target: Locale) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      saveLocale(target);
      return;
    }
    event.preventDefault();
    if (target === locale || pending) return;

    playTick();
    setPending(target);
    switchLocale(target);
  };

  return (
    <div
      role="group"
      aria-label={GROUP_LABEL[locale]}
      className={cn('relative isolate flex items-center gap-1', className)}
    >
      {LOCALES.map((item) => {
        const active = item === shown;
        return (
          <Link
            key={item}
            href={localizePath(path, item)}
            hrefLang={HTML_LANG[item]}
            lang={HTML_LANG[item]}
            prefetch={false}
            scroll={false}
            aria-label={LOCALE_NAME[item]}
            aria-current={item === locale ? 'true' : undefined}
            onClick={(event) => handleClick(event, item)}
            className={cn(
              'relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-sm)] px-2 font-[family-name:var(--font-sans)] text-sm font-semibold tracking-[-0.01em] no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:min-h-9 lg:min-w-9',
              active
                ? 'text-[var(--ink-primary)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
            )}
          >
            {active ? (
              <m.span
                layoutId={`locale-pill-${id}`}
                transition={MOTION_SPRING.snap}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-raised)]"
              />
            ) : null}
            <span>{LOCALE_SHORT[item]}</span>
          </Link>
        );
      })}
    </div>
  );
}
