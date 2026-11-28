'use client';

import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { domAnimation, LazyMotion, MotionConfig } from 'motion/react';
import { SmoothScroll } from '@/components/motion/smooth-scroll';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="data-theme"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <LazyMotion features={domAnimation}>
          <SmoothScroll />
          {children}
        </LazyMotion>
      </MotionConfig>
    </ThemeProvider>
  );
}
