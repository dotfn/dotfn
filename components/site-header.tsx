'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { m } from 'motion/react';
import { ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { playTick } from '@/lib/sound';
import { Button } from '@/components/ui/button';
import { SoundToggle } from './sound-toggle';
import { ThemeToggle } from './theme-toggle';

const NAV_ITEMS = [
  { href: '/#proyectos', match: '/', label: 'Proyectos' },
  { href: '/about', match: '/about', label: 'Sobre mí' },
  { href: '/cv', match: '/cv', label: 'CV' },
  { href: '/links', match: '/links', label: 'Links' },
  { href: '/contact', match: '/contact', label: 'Contacto' },
];

const MOBILE_ITEMS = [
  { href: '/', label: 'Inicio', description: 'Casos de impacto y cómo trabajo' },
  { href: '/about', label: 'Sobre mí', description: 'Historia, enfoque y trayectoria' },
  { href: '/cv', label: 'CV', description: 'Versión interactiva y PDF A4' },
  { href: '/links', label: 'Links', description: 'Tarjeta digital y redes' },
  { href: '/contact', label: 'Contacto', description: 'Email directo y canales' },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const currentIndex = NAV_ITEMS.findIndex((item) => item.match === pathname);
  const isHome = pathname === '/';
  const contactHref = isHome ? '#contacto' : '/#contacto';

  return (
    <header className="no-print sticky top-0 z-50 border-b border-[var(--hairline)] bg-[var(--surface-glass)] backdrop-blur-md">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-12">
        <Link
          href="/"
          transitionTypes={currentIndex > 0 ? ['nav-back'] : undefined}
          onClick={() => playTick()}
          aria-label="dotfn.dev · inicio"
          className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] px-2 font-[family-name:var(--font-display)] text-lg font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] no-underline transition-colors duration-[var(--dur-fast)] hover:text-[var(--accent-ink)] lg:min-h-9"
        >
          <span
            className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--accent-fill)]"
            aria-hidden="true"
          />
          <span>fn</span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item, idx) => {
            const active = pathname === item.match;
            const transitionTypes =
              currentIndex >= 0 && idx !== currentIndex
                ? [idx > currentIndex ? 'nav-forward' : 'nav-back']
                : undefined;
            return (
              <Link
                key={item.href}
                href={item.href}
                transitionTypes={transitionTypes}
                onClick={() => playTick()}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative inline-flex min-h-11 items-center rounded-[var(--radius-pill)] px-4 text-sm font-medium no-underline transition-colors duration-[var(--dur-fast)] lg:min-h-9',
                  active
                    ? 'text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                )}
              >
                {active ? (
                  <m.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 36, mass: 0.9 }}
                    className="absolute inset-0 -z-10 rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--surface-raised)]"
                  />
                ) : null}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <SoundToggle id="soundToggleNav" />
          <ThemeToggle id="themeToggleNav" />

          <Button
            href={contactHref}
            variant="primary"
            size="sm"
            shape="pill"
            className="hidden sm:inline-flex"
          >
            <span>Hablemos</span>
            <ArrowRight
              size={15}
              aria-hidden="true"
              className="transition-transform duration-[var(--dur-fast)] ease-[var(--ease-out)] group-hover:translate-x-1"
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
                <Menu size={18} aria-hidden="true" />
              </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="dialog-overlay fixed inset-0 z-50 bg-[oklch(0.10_0.008_75_/_0.52)] backdrop-blur-xs" />
              <Dialog.Content
                aria-describedby={undefined}
                className="dialog-sheet fixed inset-x-4 top-4 z-50 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-4 shadow-[var(--shadow-float)]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <Dialog.Title className="flex items-center gap-2 font-[family-name:var(--font-display)] text-base font-extrabold tracking-[-0.02em] text-[var(--ink-primary)]">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--accent-fill)]"
                      aria-hidden="true"
                    />
                    dotfn.dev
                  </Dialog.Title>
                  <Dialog.Close asChild>
                    <Button variant="secondary" size="sm" iconOnly aria-label="Cerrar menú">
                      <X size={18} aria-hidden="true" />
                    </Button>
                  </Dialog.Close>
                </div>

                <nav aria-label="Navegación móvil" className="grouped-list">
                  {MOBILE_ITEMS.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <div key={item.href} className="grouped-row">
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? 'page' : undefined}
                          className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-fast)] hover:bg-[var(--surface-subtle)]"
                        >
                          <span className="flex flex-col">
                            <span
                              className={cn(
                                'font-[family-name:var(--font-display)] text-base font-bold',
                                active ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-primary)]',
                              )}
                            >
                              {item.label}
                            </span>
                            <span className="text-xs text-[var(--ink-muted)]">{item.description}</span>
                          </span>
                          <ArrowUpRight
                            size={16}
                            className="shrink-0 text-[var(--ink-muted)]"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    );
                  })}
                </nav>

                <Button
                  href={contactHref}
                  variant="primary"
                  size="lg"
                  className="mt-4 w-full"
                  onClick={() => setOpen(false)}
                >
                  <span className="tabular-nums">Escribime · &lt;24h</span>
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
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
