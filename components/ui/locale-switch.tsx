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
import { LANG_SWITCH_TYPE, captureLangAnchor } from '@/lib/lang-switch';
import { playTick } from '@/lib/sound';
import { useLocale } from '@/components/i18n/locale-provider';

const SWITCH_LABEL: Record<Locale, string> = {
  es: 'Cambiar idioma a English',
  en: 'Switch language to Español',
};

function saveLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}

/**
 * Navigates to the current page in another language: saves the choice, remembers the
 * reader's spot and pushes the localized URL as one `lang-switch` View Transition (the old
 * words blur out while the new ones settle in, see globals.css). Shared by the language
 * toggle and the ⌘K palette.
 */
export function useSwitchLocale() {
  const pathname = usePathname();
  const router = useRouter();
  return (target: Locale) => {
    const { path } = parseLocalePath(pathname);
    saveLocale(target);
    captureLangAnchor();
    router.push(`${localizePath(path, target)}${window.location.hash}`, {
      scroll: false,
      transitionTypes: [LANG_SWITCH_TYPE],
    });
  };
}

export interface LocaleSwitchProps {
  id?: string;
  className?: string;
  /** Quiet icon-row version: ghost button with the short language code ("EN" / "ES"). */
  compact?: boolean;
}

/**
 * Single secondary button toggle to switch to the other language (crawlable <Link hrefLang>).
 * Matches Button variant="secondary" size="sm" so it aligns cleanly in the footer and CV toolbar
 * while automatic browser-language detection in proxy.ts handles first visits.
 */
export function LocaleSwitch({ id, className, compact = false }: LocaleSwitchProps) {
  const locale = useLocale();
  const target = otherLocale(locale);
  const pathname = usePathname();
  const switchLocale = useSwitchLocale();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const { path } = parseLocalePath(pathname);
  const href = localizePath(path, target);
  // Fetched on intent, so the switch commits in one go instead of waiting on the network.
  const prefetch = () => router.prefetch(href);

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
      href={href}
      hrefLang={HTML_LANG[target]}
      lang={HTML_LANG[target]}
      prefetch={false}
      onPointerEnter={prefetch}
      onFocus={prefetch}
      scroll={false}
      aria-label={SWITCH_LABEL[locale]}
      onClick={handleClick}
      title={compact ? SWITCH_LABEL[locale] : undefined}
      className={cn(
        'inline-flex h-11 items-center justify-center rounded-full font-[family-name:var(--font-sans)] text-sm font-semibold leading-none tracking-[-0.01em] no-underline transition-[color,background-color,border-color,box-shadow,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--focus-ring)] active:scale-[0.98] lg:h-9',
        compact
          ? 'min-w-11 gap-1.5 border border-transparent px-2.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] lg:min-w-9'
          : 'btn-tactile-secondary gap-2 px-4',
        className,
      )}
    >
      <Globe size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
      <span className={compact ? 'font-[family-name:var(--font-mono)] text-xs' : undefined}>
        {compact ? target.toUpperCase() : LOCALE_NAME[target]}
      </span>
    </Link>
  );
}
