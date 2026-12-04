import type { Locale } from './config';

/** Per-locale copy table colocated with the component that renders it. */
export type Copy<T> = Record<Locale, T>;

/** Locale-aware number formatting: 22.893 / 22,893 and 1,94 / 1.94. */
export function formatNumber(value: number, locale: Locale, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(locale === 'es' ? 'es-AR' : 'en-US', options).format(value);
}
