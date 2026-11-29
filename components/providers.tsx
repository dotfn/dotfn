'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { SmoothScroll } from '@/components/motion/smooth-scroll';
import { AssistantProvider } from '@/components/assistant/assistant-context';
import { LocaleProvider } from '@/components/i18n/locale-provider';
import type { Locale } from '@/lib/i18n/config';

export function Providers({ children, locale }: { children: ReactNode; locale: Locale }) {
  return (
    <LocaleProvider locale={locale}>
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
    >
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation}>
          <AssistantProvider>
            <SmoothScroll />
            {children}
          </AssistantProvider>
        </LazyMotion>
      </MotionConfig>
    </ThemeProvider>
    </LocaleProvider>
  );
}
