'use client';

import type { ReactNode } from 'react';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { SmoothScroll } from '@/components/motion/smooth-scroll';
import { HistoryViewTransition } from '@/components/motion/history-view-transition';
import { AssistantProvider } from '@/components/assistant/assistant-context';
import { LocaleProvider } from '@/components/i18n/locale-provider';
import { ThemeProvider } from '@/components/theme-provider';
import type { Locale } from '@/lib/i18n/config';
import type { AssistantFaq } from '@/lib/assistant/faq';

export function Providers({ children, locale, faq }: { children: ReactNode; locale: Locale; faq: AssistantFaq }) {
  return (
    <LocaleProvider locale={locale}>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domAnimation}>
            <AssistantProvider faq={faq}>
              <SmoothScroll />
              <HistoryViewTransition />
              {children}
            </AssistantProvider>
          </LazyMotion>
        </MotionConfig>
      </ThemeProvider>
    </LocaleProvider>
  );
}
