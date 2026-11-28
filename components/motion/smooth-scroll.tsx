'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Smooth wheel scroll powered by Lenis (`lerp: 0.12`, matching dotfn/src/scripts/motion.ts:32)
 * bridged into GSAP's ticker so ScrollTrigger pins & scrubs stay frame-accurate.
 * Automatically disabled when `prefers-reduced-motion: reduce` is active.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lenis: Lenis | null = null;
    let tickCallback: ((time: number) => void) | null = null;

    const teardown = () => {
      if (tickCallback) {
        gsap.ticker.remove(tickCallback);
        tickCallback = null;
      }
      lenis?.destroy();
      lenis = null;
      lenisRef.current = null;
      document.documentElement.classList.remove('lenis', 'lenis-smooth');
    };

    const init = () => {
      teardown();
      if (media.matches) return;

      lenis = new Lenis({
        lerp: 0.12,
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      tickCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickCallback);
      gsap.ticker.lagSmoothing(0);
    };

    init();

    const onMediaChange = () => {
      init();
      ScrollTrigger.refresh();
    };
    media.addEventListener('change', onMediaChange);

    // Smoothly scroll same-page anchor links through Lenis so pinned sections compute correctly
    const onAnchorClick = (event: MouseEvent) => {
      if (!lenisRef.current) return;
      const target = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!target) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
        return;

      const url = new URL(target.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname)
        return;
      if (!url.hash || url.hash.length < 2) return;

      const destination = document.getElementById(url.hash.slice(1));
      if (!destination) return;

      event.preventDefault();
      lenisRef.current.scrollTo(destination, { offset: -72 });
      window.history.pushState(null, '', url.hash);
    };

    document.addEventListener('click', onAnchorClick);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad, { once: true });

    const onLayoutChange = () => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener('dotfn:layout-change', onLayoutChange);

    return () => {
      media.removeEventListener('change', onMediaChange);
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('dotfn:layout-change', onLayoutChange);
      teardown();
    };
  }, []);

  // Re-sync ScrollTrigger after route navigations
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      if (!window.location.hash && lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      }
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
