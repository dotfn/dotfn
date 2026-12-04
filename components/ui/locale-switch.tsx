'use client';

import { useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Globe } from 'lucide-react';
import { cn } from '@/lib/cn';
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_NAME,
  HTML_LANG,
  localizePath,
  otherLocale,
  parseLocalePath,
  type Locale,
} from '@/lib/i18n/config';
import { MOTION_DUR } from '@/lib/motion';
import { playTick } from '@/lib/sound';
import { useLocale } from '@/components/i18n/locale-provider';

/** sessionStorage flag read by LocaleProvider to play the enter fade after a switch. */
export const LANG_SWITCH_FLAG = 'dotfn:lang-switch';

const SWITCH_LABEL: Record<Locale, string> = {
  es: 'Cambiar idioma a English',
  en: 'Switch language to Español',
};

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function saveLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}

/**
 * Navigates to the current page (and section) in another language: saves the choice,
 * fades the page out on --dur-micro and pushes the localized URL. Shared by the language
 * toggle and the ⌘K palette.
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
  id?: string;
  className?: string;
}

/**
 * Single secondary button toggle to switch to the other language (crawlable <Link hrefLang>).
 * Matches Button variant="secondary" size="sm" so it aligns cleanly in the footer and CV toolbar
 * while automatic browser-language detection in proxy.ts handles first visits.
 */
export function LocaleSwitch({ id, className }: LocaleSwitchProps) {
  const locale = useLocale();
  const target = otherLocale(locale);
  const pathname = usePathname();
  const switchLocale = useSwitchLocale();
  const [pending, setPending] = useState(false);
  const { path } = parseLocalePath(pathname);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      saveLocale(target);
      return;
    }
    event.preventDefault();
    if (pending) return;

    playTick();
    setPending(true);
    switchLocale(target);
  };

  return (
    <Link
      id={id}
      href={localizePath(path, target)}
      hrefLang={HTML_LANG[target]}
      lang={HTML_LANG[target]}
      prefetch={false}
      scroll={false}
      aria-label={SWITCH_LABEL[locale]}
      onClick={handleClick}
      className={cn(
        'btn-tactile-secondary inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 font-[family-name:var(--font-sans)] text-sm font-semibold leading-none tracking-[-0.01em] no-underline transition-[color,background-color,border-color,box-shadow,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)] active:scale-[0.98] lg:h-9',
        className,
      )}
    >
      <Globe size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
      <span>{LOCALE_NAME[target]}</span>
    </Link>
  );
}
