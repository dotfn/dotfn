'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { SmoothScroll } from '@/components/motion/smooth-scroll';
import { AssistantProvider } from '@/components/assistant/assistant-context';
import { LocaleProvider } from '@/components/i18n/locale-provider';
import type { Locale } from '@/lib/i18n/config';
import type { AssistantFaq } from '@/lib/assistant/faq';

export function Providers({ children, locale, faq }: { children: ReactNode; locale: Locale; faq: AssistantFaq }) {
  return (
    <LocaleProvider locale={locale}>
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
    >
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation}>
          <AssistantProvider faq={faq}>
            <SmoothScroll />
            {children}
          </AssistantProvider>
        </LazyMotion>
      </MotionConfig>
    </ThemeProvider>
    </LocaleProvider>
  );
}
