'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { m } from 'motion/react';
import { ArrowUpRight, Menu, MessageCircleQuestion, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { MOTION_SPRING } from '@/lib/motion';
import { FOOTER_PAGE_LINKS, HOME_ANCHORS } from '@/lib/routes';
import { playTick } from '@/lib/sound';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/ui/brand-mark';
import { ThemeToggle } from './theme-toggle';
import { AskNico } from '@/components/assistant/ask-nico';
import { useAssistant } from '@/components/assistant/assistant-context';

const LINKEDIN_URL = 'https://www.linkedin.com/in/dotfn/';

const SUBPAGE_NAV_ITEMS = [
  { href: '/', label: 'Inicio' },
  { href: '/proyectos', label: 'Proyectos' },
  { href: '/about', label: 'Sobre mí' },
  { href: '/cv', label: 'CV' },
  { href: '/links', label: 'Links' },
  { href: '/contact', label: 'Contacto' },
] as const;

const TRACKED_SECTION_IDS = [
  'inicio',
  'trabajo',
  'stack',
  'trayectoria',
  'proceso',
  'quien',
  'contacto',
] as const;

const FOCUS_LINK_CLASS = '';

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('inicio');
  const { setDialogOpen, prepare } = useAssistant();

  useEffect(() => {
    if (!isHome) return;

    const elements = TRACKED_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    const pickActive = () => {
      if (window.scrollY < 100) {
        setActiveSection('inicio');
        return;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveSection('contacto');
        return;
      }

      const probeY = Math.min(260, window.innerHeight * 0.34);
      let current: string = 'inicio';
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = el.id;
        }
      }
      setActiveSection(current);
    };

    const observer = new IntersectionObserver(
      () => {
        pickActive();
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', pickActive, { passive: true });
    pickActive();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', pickActive);
    };
  }, [isHome]);

  const isSubpageActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/proyectos') return pathname === '/proyectos' || pathname.startsWith('/proyectos/');
    return pathname === href;
  };

  return (
    <header className="no-print sticky top-0 z-50 border-b border-[var(--hairline)] bg-[var(--surface-glass)] backdrop-blur-md">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-12">
        <Link
          href={isHome ? '#inicio' : '/'}
          onClick={() => playTick()}
          aria-label="dotfn.dev · inicio"
          className={cn(
            'inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-sm)] px-2 text-[var(--ink-primary)] no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] lg:min-h-9 lg:min-w-0',
            FOCUS_LINK_CLASS,
          )}
        >
          <BrandMark size="md" />
        </Link>

        {/* Desktop navigation: scroll-spy anchors on /, route links on SEO subpages */}
        <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
          {isHome
            ? HOME_ANCHORS.map((anchor) => {
                const active = activeSection === anchor.id;
                return (
                  <a
                    key={anchor.id}
                    href={`#${anchor.id}`}
                    onClick={() => {
                      playTick();
                      setActiveSection(anchor.id);
                    }}
                    aria-current={active ? 'location' : undefined}
                    className={cn(
                      'relative inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:min-h-9 xl:px-4',
                      FOCUS_LINK_CLASS,
                      active
                        ? 'text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                    )}
                  >
                    {active ? (
                      <m.span
                        layoutId="nav-active-pill"
                        transition={MOTION_SPRING.snap}
                        className="absolute inset-0 -z-10 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-raised)]"
                      />
                    ) : null}
                    <span>{anchor.label}</span>
                  </a>
                );
              })
            : SUBPAGE_NAV_ITEMS.map((item) => {
                const active = isSubpageActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => playTick()}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:min-h-9 xl:px-4',
                      FOCUS_LINK_CLASS,
                      active
                        ? 'text-[var(--ink-primary)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                    )}
                  >
                    {active ? (
                      <m.span
                        layoutId="nav-active-pill"
                        transition={MOTION_SPRING.snap}
                        className="absolute inset-0 -z-10 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-raised)]"
                      />
                    ) : null}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
        </nav>

        {/* Right controls: ThemeToggle + LinkedIn CTA on desktop, ThemeToggle + Menu on mobile (sound lives in footer) */}
        <div className="flex items-center gap-2">
          <AskNico />
          <ThemeToggle id="themeToggleNav" />

          <Button
            href={LINKEDIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            size="sm"
            className="hidden sm:inline-flex"
          >
            <span>LinkedIn</span>
            <ArrowUpRight
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Button>

          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <Button
                variant="secondary"
                size="sm"
                iconOnly
                aria-label="Abrir menú de navegación"
                className="md:hidden"
              >
                <Menu size={20} strokeWidth={1.75} aria-hidden="true" />
              </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[oklch(0.10_0.008_75_/_0.52)] backdrop-blur-xs" />
              <Dialog.Content
                aria-describedby={undefined}
                className="dialog-sheet fixed inset-x-4 top-4 z-50 max-h-[calc(100dvh-32px)] overflow-y-auto rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-4 shadow-[var(--shadow-float)]"
              >
                <div className="mb-4 flex items-center justify-between border-b border-[var(--hairline)] pb-4">
                  <Dialog.Title className="flex items-center text-[var(--ink-primary)]">
                    <BrandMark size="md" />
                    <span className="sr-only">dotfn.dev</span>
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <Button variant="secondary" size="sm" iconOnly aria-label="Cerrar menú">
                      <X size={20} strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                  </Dialog.Close>
                </div>

                {isHome ? (
                  <div className="mb-4 border-b border-[var(--hairline)] pb-4">
                    <span className="mb-2 block font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      En esta página
                    </span>
                    <nav aria-label="Secciones de la página" className="grid grid-cols-2 gap-1">
                      {HOME_ANCHORS.map((anchor) => {
                        const active = activeSection === anchor.id;
                        return (
                          <a
                            key={anchor.id}
                            href={`#${anchor.id}`}
                            onClick={() => {
                              playTick();
                              setActiveSection(anchor.id);
                              setOpen(false);
                            }}
                            aria-current={active ? 'location' : undefined}
                            className={cn(
                              'flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 py-2 text-sm font-semibold no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                              FOCUS_LINK_CLASS,
                              active
                                ? 'bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                                : 'text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]',
                            )}
                          >
                            <span>{anchor.label}</span>
                          </a>
                        );
                      })}
                    </nav>
                  </div>
                ) : null}

                <span className="mb-2 block font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                  Páginas
                </span>
                <nav aria-label="Navegación móvil" className="divide-y divide-[var(--hairline)]">
                  {FOOTER_PAGE_LINKS.map((item) => {
                    const active = isSubpageActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex min-h-12 items-center justify-between gap-4 py-3 no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)]',
                          FOCUS_LINK_CLASS,
                        )}
                      >
                        <span
                          className={cn(
                            'font-[family-name:var(--font-sans)] text-base font-semibold',
                            active ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-primary)]',
                          )}
                        >
                          {item.label}
                        </span>
                        <ArrowUpRight
                          size={16}
                          strokeWidth={1.75}
                          className="shrink-0 text-[var(--ink-muted)]"
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </nav>

                <Button
                  variant="secondary"
                  size="lg"
                  className="mt-4 w-full"
                  onClick={() => {
                    setOpen(false);
                    prepare();
                    setDialogOpen(true);
                  }}
                >
                  <MessageCircleQuestion size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>Preguntale a Nico</span>
                </Button>

                <Button
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="lg"
                  className="mt-2 w-full"
                  onClick={() => setOpen(false)}
                >
                  <span>Hablemos por LinkedIn</span>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Button>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
