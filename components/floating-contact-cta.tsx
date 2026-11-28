'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

const SCROLL_THRESHOLD_PX = 320;

export function FloatingContactCTA() {
  const pathname = usePathname();
  const [pastHero, setPastHero] = useState(false);
  const [contactVisible, setContactVisible] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      setPastHero(window.scrollY > SCROLL_THRESHOLD_PX);
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });

    const contactEl = document.getElementById('contacto');
    let observer: IntersectionObserver | null = null;

    if (contactEl && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          setContactVisible(entries.some((entry) => entry.isIntersecting));
        },
        { threshold: 0.05 },
      );
      observer.observe(contactEl);
    }

    return () => {
      window.removeEventListener('scroll', updateScroll);
      observer?.disconnect();
    };
  }, [pathname]);

  const isContactPage = pathname === '/contact';
  const visible = pastHero && !contactVisible && !isContactPage;
  const isHome = pathname === '/';
  const contactHref = isHome ? '#contacto' : '/#contacto';
  const tabIndex = visible ? undefined : -1;

  const visibilityClass = visible
    ? 'visible pointer-events-auto opacity-100 translate-y-0'
    : 'invisible pointer-events-none opacity-0 motion-safe:translate-y-4';

  return (
    <>
      {/* Desktop floating pill */}
      <div
        aria-hidden={!visible}
        className={cn(
          'no-print fixed right-6 bottom-6 z-40 hidden items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--surface-glass)] p-2 backdrop-blur-md shadow-[var(--shadow-float)] motion-safe:transition-[opacity,transform,visibility] motion-safe:duration-[var(--dur-base)] motion-safe:ease-[var(--ease-out)] md:flex',
          visibilityClass,
        )}
      >
        <Image
          src="/contact-profile.jpg"
          alt=""
          width={32}
          height={32}
          aria-hidden="true"
          className="h-8 w-8 shrink-0 rounded-full border border-[var(--border-subtle)] object-cover"
        />
        <Button href={contactHref} variant="primary" size="sm" shape="pill" tabIndex={tabIndex}>
          <span className="tabular-nums">Hablemos · &lt;24h</span>
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1"
          />
        </Button>
      </div>

      {/* Mobile sticky bottom bar */}
      <div
        aria-hidden={!visible}
        className={cn(
          'no-print fixed inset-x-4 bottom-4 z-40 flex items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-glass)] py-2 pr-2 pl-3 backdrop-blur-md shadow-[var(--shadow-float)] motion-safe:transition-[opacity,transform,visibility] motion-safe:duration-[var(--dur-base)] motion-safe:ease-[var(--ease-out)] md:hidden',
          visibilityClass,
        )}
      >
        <Image
          src="/contact-profile.jpg"
          alt=""
          width={32}
          height={32}
          aria-hidden="true"
          className="h-8 w-8 shrink-0 rounded-full border border-[var(--border-subtle)] object-cover"
        />
        <Button
          href={contactHref}
          variant="primary"
          size="lg"
          tabIndex={tabIndex}
          className="w-full flex-1"
        >
          <span className="tabular-nums">Hablemos · &lt;24h</span>
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
          />
        </Button>
      </div>
    </>
  );
}
