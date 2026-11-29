'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { SmoothScroll } from '@/components/motion/smooth-scroll';
import { AssistantProvider } from '@/components/assistant/assistant-context';

export function Providers({ children }: { children: ReactNode }) {
  return (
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
  );
}
