'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isScrollPositionKept, keptScrollTarget } from '@/lib/nav-scroll';

gsap.registerPlugin(ScrollTrigger);
// The mobile address bar showing/hiding resizes the viewport on every scroll direction
// change; refreshing every trigger then would jump pinned and scrubbed sections.
ScrollTrigger.config({ ignoreMobileResize: true });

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
    // Touch screens keep native momentum scrolling: Lenis only smooths the wheel, so on a
    // phone it would just add a per-frame loop (and GSAP without lag smoothing) for nothing.
    const touch = window.matchMedia('(pointer: coarse)');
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
      gsap.ticker.lagSmoothing(500, 33);
    };

    const init = () => {
      teardown();
      if (media.matches || touch.matches) return;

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
    touch.addEventListener('change', onMediaChange);

    const getAnchorOffset = (destination: HTMLElement) => {
      // Lenis already subtracts CSS `scroll-margin-top` inside `scrollTo(element)`.
      // Only apply a fallback header offset when the target has no scroll-margin-top set.
      const scrollMargin = Number.parseFloat(getComputedStyle(destination).scrollMarginTop);
      if (Number.isFinite(scrollMargin) && scrollMargin > 0) return 0;
      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 64;
      return -(Math.round(headerHeight) + 24);
    };

    const scrollToTargetId = (id: string, updateHash = true) => {
      const lenis = lenisRef.current;
      if (id === 'inicio') {
        if (lenis) {
          lenis.resize();
          lenis.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        if (updateHash && window.location.hash !== '') {
          window.history.pushState(null, '', window.location.pathname + window.location.search);
        }
        return true;
      }

      const destination = document.getElementById(id);
      if (!destination) return false;

      if (!lenis) {
        // Native scroll (touch screens, reduced motion): sections carry scroll-margin-top.
        destination.scrollIntoView({ behavior: media.matches ? 'auto' : 'smooth', block: 'start' });
        if (updateHash && window.location.hash !== `#${id}`) {
          window.history.pushState(null, '', `#${id}`);
        }
        return true;
      }

      const offset = getAnchorOffset(destination);
      const scrollMargin = Number.parseFloat(getComputedStyle(destination).scrollMarginTop);
      const expectedTop =
        Number.isFinite(scrollMargin) && scrollMargin > 0 ? scrollMargin : -offset;

      lenis.resize();
      lenis.scrollTo(destination, {
        offset,
        onComplete: () => {
          // If a scrubbed section or lazy content above shifted height mid-flight,
          // do one tiny settle pass so the landed section aligns to the exact pixel.
          if (!lenisRef.current) return;
          lenisRef.current.resize();
          const drift = destination.getBoundingClientRect().top - expectedTop;
          const maxScroll = Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight,
          );
          const atBottomClamp = window.scrollY >= maxScroll - 2 && drift > 0;
          if (Math.abs(drift) > 4 && !atBottomClamp) {
            lenisRef.current.scrollTo(destination, { offset, duration: 0.25 });
          }
        },
      });
      if (updateHash && window.location.hash !== `#${id}`) {
        window.history.pushState(null, '', `#${id}`);
      }
      return true;
    };

    // Smoothly scroll same-page anchor links through Lenis so pinned sections compute correctly
    const onAnchorClick = (event: MouseEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href*="#"]');
      if (!target) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
        return;

      const url = new URL(target.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname !== window.location.pathname)
        return;
      if (!url.hash || url.hash.length < 2) return;

      const id = decodeURIComponent(url.hash.slice(1));
      if (scrollToTargetId(id, true)) {
        event.preventDefault();
      }
    };

    document.addEventListener('click', onAnchorClick);

    const onScrollToEvent = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (typeof id === 'string' && id.length > 0) {
        scrollToTargetId(id, true);
      }
    };
    window.addEventListener('dotfn:scroll-to', onScrollToEvent);

    // Pause Lenis automatically whenever any modal dialog locks body scroll
    // (Radix Dialog sets `data-scroll-locked` on <body> via react-remove-scroll).
    const syncBodyScrollLock = () => {
      const lenis = lenisRef.current;
      if (!lenis) return;
      const locked =
        document.body.hasAttribute('data-scroll-locked') ||
        document.body.style.overflow === 'hidden';
      if (locked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    const bodyObserver = new MutationObserver(syncBodyScrollLock);
    bodyObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['data-scroll-locked', 'style'],
    });
    syncBodyScrollLock();

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad, { once: true });

    const onLayoutChange = () => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener('dotfn:layout-change', onLayoutChange);

    return () => {
      media.removeEventListener('change', onMediaChange);
      touch.removeEventListener('change', onMediaChange);
      document.removeEventListener('click', onAnchorClick);
      window.removeEventListener('dotfn:scroll-to', onScrollToEvent);
      bodyObserver.disconnect();
      window.removeEventListener('load', onLoad);
      window.removeEventListener('dotfn:layout-change', onLayoutChange);
      teardown();
    };
  }, []);

  // Re-sync ScrollTrigger & hash targets after route navigations
  useEffect(() => {
    // A language switch or a back/forward already placed the scroll: only re-measure.
    if (isScrollPositionKept()) {
      const raf = window.requestAnimationFrame(() => {
        lenisRef.current?.resize();
        ScrollTrigger.refresh();
        // The refresh may shift the scroll by pin spacing: put the reader back, same frame.
        const y = keptScrollTarget();
        if (y !== null && Math.abs(window.scrollY - y) > 1) {
          if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true, force: true });
          else window.scrollTo({ top: y, behavior: 'instant' });
        }
      });
      return () => window.cancelAnimationFrame(raf);
    }
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        const lenis = lenisRef.current;
        lenis?.resize();
        const hash = window.location.hash;
        if (hash && hash.length > 1) {
          const id = decodeURIComponent(hash.slice(1));
          const destination = id === 'inicio' ? null : document.getElementById(id);
          if (id === 'inicio') {
            lenis?.scrollTo(0, { immediate: true });
          } else if (destination && lenis) {
            const scrollMargin = Number.parseFloat(getComputedStyle(destination).scrollMarginTop);
            const fallback =
              -(Math.round(document.querySelector('header')?.getBoundingClientRect().height ?? 64) + 24);
            lenis.scrollTo(destination, {
              immediate: true,
              offset: Number.isFinite(scrollMargin) && scrollMargin > 0 ? 0 : fallback,
            });
          }
        } else if (lenis) {
          lenis.scrollTo(0, { immediate: true });
        }
        ScrollTrigger.refresh();
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [pathname]);

  return null;
}
