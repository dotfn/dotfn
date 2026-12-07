'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, m } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bot,
  ChevronDown,
  Disc3,
  FileText,
  Film,
  Layers,
  LayoutGrid,
  Link2,
  Mail,
  Menu,
  MessageCircleQuestion,
  MessageSquare,
  User,
  X,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { MOTION_DUR, MOTION_EASE } from '@/lib/motion';
import { getFooterPageLinks, getHomeAnchors } from '@/lib/routes';
import { localizePath, parseLocalePath } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';
import { playTick } from '@/lib/sound';
import { Button } from '@/components/ui/button';
import { BrandMark } from '@/components/ui/brand-mark';
import { AskNicoHeaderPill } from '@/components/assistant/ask-nico';
import { useAssistant } from '@/components/assistant/assistant-context';
import { LinkedInIcon, XIcon } from '@/components/icons';
import { AticmaLogo } from '@/components/award/aticma-badge';

const LINKEDIN_URL = 'https://www.linkedin.com/in/dotfn/';
const X_URL = 'https://x.com/dotfn_';
const EMAIL = 'dotfn.contact@gmail.com';

type DesktopMenuKey = 'work' | 'about' | 'contact' | null;

const HEADER_COPY = {
  es: {
    home: 'dotfn.dev · inicio',
    main: 'Navegación principal',
    openMenu: 'Abrir menú de navegación',
    closeMenu: 'Cerrar menú',
    onPage: 'En esta página',
    sections: 'Secciones de la página',
    pages: 'Páginas y recursos',
    mobileNav: 'Navegación móvil',
    ask: 'Preguntale a Nico',
    linkedin: 'Hablemos por LinkedIn',
    moreContact: 'Más formas de contacto',
    nav: {
      work: 'Trabajo',
      process: 'Proceso',
      journey: 'Trayectoria',
      about: 'Sobre mí',
      cv: 'CV',
      cvBadge: 'PDF',
    },
    workMenu: {
      label: 'Menú de trabajo y proyectos',
      featuredTitle: 'BondiMDP',
      featuredBadge: 'ATiCMA 2026',
      featuredDesc: 'Cuándo llega tu colectivo en Mar del Plata. 22,9k usuarios en 90 días, 100% orgánico.',
      featuredCta: 'Ver caso de estudio',
      productsCol: 'Productos',
      exploreCol: 'Explorar',
      items: {
        macroblank: { title: 'dotfn-macroblank', sub: 'Catálogo de 79 discos' },
        dotphin: { title: 'dotphin', sub: 'Alternativa a Finder' },
        lumus: { title: 'lumus-control', sub: 'Lámparas WiZ sin nube' },
        brewmenu: { title: 'brewmenu', sub: 'Homebrew en 1 clic' },
        all: { title: 'Todos los proyectos (6)', sub: 'Índice y casos de estudio' },
        hackathon: { title: 'Hackathon Cursor MdP', sub: 'Demo en vivo en <6 h' },
        stack: { title: 'Stack en producción', sub: 'Herramientas que uso' },
        section: { title: 'Trabajo seleccionado', sub: 'Ir a la sección en inicio' },
      },
    },
    aboutMenu: {
      label: 'Menú sobre mí y recursos',
      profileCol: 'Perfil',
      resourcesCol: 'Recursos',
      items: {
        about: { title: 'Sobre mí', sub: 'Historia y forma de trabajar' },
        who: { title: 'Quién hace el trabajo', sub: 'Rollo 35 mm y ficha rápida' },
        cv: { title: 'CV completo', sub: 'Experiencia, formación y PDF' },
        links: { title: 'Links y redes', sub: 'GitHub, LinkedIn, X y contacto' },
        llms: { title: 'Para agentes IA', sub: 'Resumen estructurado (llms.txt)' },
      },
    },
    contactMenu: {
      label: 'Opciones de contacto',
      contact: { title: 'Ir a Contacto', sub: 'Elegí motivo, compará horarios o copiá el email' },
      email: { title: 'Escribirme por email', sub: EMAIL },
      linkedin: { title: 'Hablemos por LinkedIn', sub: 'Respuesta en menos de 24 h' },
      x: { title: 'Mensaje directo en X', sub: '@dotfn_' },
    },
  },
  en: {
    home: 'dotfn.dev · home',
    main: 'Main navigation',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close menu',
    onPage: 'On this page',
    sections: 'Page sections',
    pages: 'Pages and resources',
    mobileNav: 'Mobile navigation',
    ask: 'Ask Nico',
    linkedin: "Let's talk on LinkedIn",
    moreContact: 'More ways to reach out',
    nav: {
      work: 'Work',
      process: 'Process',
      journey: 'Journey',
      about: 'About',
      cv: 'CV',
      cvBadge: 'PDF',
    },
    workMenu: {
      label: 'Work and projects menu',
      featuredTitle: 'BondiMDP',
      featuredBadge: 'ATiCMA 2026',
      featuredDesc: 'Real bus arrivals in Mar del Plata. 22.9k riders in 90 days, 100% organic.',
      featuredCta: 'Read case study',
      productsCol: 'Products',
      exploreCol: 'Explore',
      items: {
        macroblank: { title: 'dotfn-macroblank', sub: '79-record interactive crate' },
        dotphin: { title: 'dotphin', sub: 'Finder alternative for macOS' },
        lumus: { title: 'lumus-control', sub: 'WiZ lamps, no cloud' },
        brewmenu: { title: 'brewmenu', sub: '1-click Homebrew updates' },
        all: { title: 'All projects (6)', sub: 'Full index & case studies' },
        hackathon: { title: 'Hackathon Cursor MdP', sub: 'Live demo in under 6h' },
        stack: { title: 'Stack in production', sub: 'Tools behind the work' },
        section: { title: 'Selected work', sub: 'Jump to work on home' },
      },
    },
    aboutMenu: {
      label: 'About and resources menu',
      profileCol: 'Profile',
      resourcesCol: 'Resources',
      items: {
        about: { title: 'About me', sub: 'Background & how I work' },
        who: { title: 'Who does the work', sub: '35mm roll & quick fact sheet' },
        cv: { title: 'Full CV', sub: 'Experience, education & PDF' },
        links: { title: 'Links & socials', sub: 'GitHub, LinkedIn, X & email' },
        llms: { title: 'For AI agents', sub: 'Structured brief (llms.txt)' },
      },
    },
    contactMenu: {
      label: 'Contact options',
      contact: { title: 'Go to Contact', sub: 'Pick a reason, compare hours or copy email' },
      email: { title: 'Email me', sub: EMAIL },
      linkedin: { title: "Let's talk on LinkedIn", sub: 'Replies in under 24h' },
      x: { title: 'DM on X', sub: '@dotfn_' },
    },
  },
};

const TRACKED_SECTION_IDS = [
  'inicio',
  'trabajo',
  'stack',
  'trayectoria',
  'proceso',
  'quien',
  'contacto',
] as const;

const MENU_PANEL_CLASS =
  'absolute top-full z-50 mt-2.5 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-2 shadow-[var(--shadow-float)]';

const MENU_ROW_CLASS =
  'group/item flex items-start gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-2 no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--surface-subtle)] focus-visible:bg-[var(--surface-subtle)]';

const NAV_ITEM_BASE =
  'inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full px-3 text-sm font-medium no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:min-h-9 xl:px-3.5';

function HeaderNavLink({
  href,
  className,
  onClick,
  ariaCurrent,
  ariaLabel,
  children,
}: {
  href: string;
  className?: string;
  onClick?: () => void;
  ariaCurrent?: 'page' | 'location';
  ariaLabel?: string;
  children: ReactNode;
}) {
  // Same-page hash anchors use native <a> so Lenis smooth scrolling owns the scroll
  // without racing Next.js's client router scroll restoration.
  if (href.startsWith('#')) {
    return (
      <a
        href={href}
        onClick={onClick}
        aria-current={ariaCurrent}
        aria-label={ariaLabel}
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={ariaCurrent}
      aria-label={ariaLabel}
      className={className}
    >
      {children}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = HEADER_COPY[locale];
  const currentPath = parseLocalePath(pathname).path;
  const isHome = currentPath === '/';
  const HOME_ANCHORS = getHomeAnchors(locale);
  const FOOTER_PAGE_LINKS = getFooterPageLinks(locale);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('inicio');
  const [openMenu, setOpenMenu] = useState<DesktopMenuKey>(null);
  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const { openPalette: openAssistant } = useAssistant();

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const showMenu = useCallback(
    (menu: Exclude<DesktopMenuKey, null>) => {
      clearCloseTimer();
      setOpenMenu(menu);
    },
    [clearCloseTimer],
  );

  const scheduleCloseMenu = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 150);
  }, [clearCloseTimer]);

  const closeMenuNow = useCallback(() => {
    clearCloseTimer();
    setOpenMenu(null);
  }, [clearCloseTimer]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  // Close open dropdown on Escape or outside click
  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenuNow();
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && !headerRef.current?.contains(target)) {
        closeMenuNow();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [openMenu, closeMenuNow]);

  // Scroll-spy on home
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

      const probeY = Math.min(180, window.innerHeight * 0.28);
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

  const isSubpageActive = (localizedHref: string) => {
    const href = parseLocalePath(localizedHref).path;
    if (href === '/') return currentPath === '/';
    if (href === '/proyectos')
      return currentPath === '/proyectos' || currentPath.startsWith('/proyectos/');
    return currentPath === href;
  };

  const workActive =
    (isHome && (activeSection === 'trabajo' || activeSection === 'stack')) ||
    currentPath === '/proyectos' ||
    currentPath.startsWith('/proyectos/');
  const processActive = isHome && activeSection === 'proceso';
  const journeyActive = isHome && activeSection === 'trayectoria';
  const aboutActive =
    (isHome && activeSection === 'quien') ||
    currentPath === '/about' ||
    currentPath === '/links';
  const cvActive = currentPath === '/cv';

  const anchorHref = (id: string) => (isHome ? `#${id}` : localizePath(`/#${id}`, locale));
  const llmsHref = locale === 'en' ? '/en/llms.txt' : '/llms.txt';

  return (
    <header
      ref={headerRef}
      // Anchored during page transitions: only the content below it moves.
      style={{ viewTransitionName: 'site-header' }}
      className="no-print sticky top-0 z-50 border-b border-[var(--hairline)] bg-[var(--surface-glass)] backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-12">
        <div className="flex items-center gap-4 lg:gap-6">
          <HeaderNavLink
            href={isHome ? '#inicio' : localizePath('/', locale)}
            onClick={() => {
              playTick();
              closeMenuNow();
              if (isHome) setActiveSection('inicio');
            }}
            ariaLabel={t.home}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] px-2 text-[var(--ink-primary)] no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] lg:min-h-9 lg:min-w-0"
          >
            <BrandMark size="md" />
          </HeaderNavLink>

          {/* Desktop Akila-inspired discoverable navigation (unified across home & subpages) */}
          <nav aria-label={t.main} className="hidden items-center gap-0.5 md:flex">
            {/* 1. Work / Trabajo mega-dropdown */}
            <div
              className="relative"
              onMouseEnter={() => showMenu('work')}
              onMouseLeave={scheduleCloseMenu}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'work'}
                aria-haspopup="menu"
                onClick={() => {
                  playTick();
                  setOpenMenu((prev) => (prev === 'work' ? null : 'work'));
                }}
                className={cn(
                  NAV_ITEM_BASE,
                  workActive || openMenu === 'work'
                    ? 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]',
                )}
              >
                <span>{t.nav.work}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={cn(
                    'opacity-70 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                    openMenu === 'work' && 'rotate-180 opacity-100',
                  )}
                />
              </button>

              <AnimatePresence>
                {openMenu === 'work' ? (
                  <m.div
                    key="work-menu"
                    role="menu"
                    aria-label={t.workMenu.label}
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
                    onMouseEnter={clearCloseTimer}
                    onMouseLeave={scheduleCloseMenu}
                    className={cn(
                      MENU_PANEL_CLASS,
                      'left-0 grid w-[min(640px,calc(100vw-32px))] origin-top-left grid-cols-[216px_1fr_1fr] gap-2 p-2.5',
                    )}
                  >
                    {/* Featured flagship card (Akila "Full Build" slot -> BondiMDP) */}
                    <Link
                      href={localizePath('/proyectos/bondimdp', locale)}
                      onClick={() => {
                        playTick();
                        closeMenuNow();
                      }}
                      className="group/feat flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface-subtle)] p-3.5 no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:border-[var(--border-strong)]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <Image
                            src="/assets/bondimdp-icono.jpg"
                            alt=""
                            width={32}
                            height={32}
                            className="h-8 w-8 rounded-[var(--radius-xs)] border border-[var(--hairline)] object-cover"
                          />
                          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--warm-border)] bg-[var(--warm-soft)] px-2 py-0.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--warm-ink)]">
                            <AticmaLogo size={12} />
                            <span>{t.workMenu.featuredBadge}</span>
                          </span>
                        </div>
                        <p className="mt-3 font-[family-name:var(--font-sans)] text-sm font-bold text-[var(--ink-primary)]">
                          {t.workMenu.featuredTitle}
                        </p>
                        <p className="mt-1 text-xs leading-[1.45] text-[var(--ink-secondary)]">
                          {t.workMenu.featuredDesc}
                        </p>
                      </div>

                      <span className="mt-3 inline-flex items-center gap-1 font-[family-name:var(--font-sans)] text-xs font-semibold text-[var(--accent-ink)]">
                        <span>{t.workMenu.featuredCta}</span>
                        <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                      </span>
                    </Link>

                    {/* Column 1: Shipped products */}
                    <div className="flex flex-col py-1">
                      <span className="px-2.5 pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        {t.workMenu.productsCol}
                      </span>
                      <Link
                        href={localizePath('/proyectos/dotfn-macroblank', locale)}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <Disc3 size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.workMenu.items.macroblank.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.workMenu.items.macroblank.sub}
                          </span>
                        </span>
                      </Link>
                      <Link
                        href={localizePath('/proyectos/dotphin', locale)}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <Image
                          src="/assets/dotphin-icono.png"
                          alt=""
                          width={20}
                          height={20}
                          className="mt-0.5 h-5 w-5 shrink-0 object-contain"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.workMenu.items.dotphin.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.workMenu.items.dotphin.sub}
                          </span>
                        </span>
                      </Link>
                      <Link
                        href={localizePath('/proyectos/lumus-control', locale)}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <Image
                          src="/assets/lumus-control-icono.png"
                          alt=""
                          width={20}
                          height={20}
                          className="mt-0.5 h-5 w-5 shrink-0 object-contain"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.workMenu.items.lumus.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.workMenu.items.lumus.sub}
                          </span>
                        </span>
                      </Link>
                      <Link
                        href={localizePath('/proyectos/brewmenu', locale)}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <Image
                          src="/assets/brewmenu-icono.png"
                          alt=""
                          width={20}
                          height={20}
                          className="mt-0.5 h-5 w-5 shrink-0 object-contain"
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.workMenu.items.brewmenu.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.workMenu.items.brewmenu.sub}
                          </span>
                        </span>
                      </Link>
                    </div>

                    {/* Column 2: Explore index, hackathon & home anchors */}
                    <div className="flex flex-col py-1">
                      <span className="px-2.5 pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        {t.workMenu.exploreCol}
                      </span>
                      <Link
                        href={localizePath('/proyectos', locale)}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <LayoutGrid size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.workMenu.items.all.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.workMenu.items.all.sub}
                          </span>
                        </span>
                      </Link>
                      <Link
                        href={localizePath('/proyectos/hackathon-cursor-mdp', locale)}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <Zap size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.workMenu.items.hackathon.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.workMenu.items.hackathon.sub}
                          </span>
                        </span>
                      </Link>
                      <HeaderNavLink
                        href={anchorHref('stack')}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                          if (isHome) setActiveSection('stack');
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <Layers size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.workMenu.items.stack.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.workMenu.items.stack.sub}
                          </span>
                        </span>
                      </HeaderNavLink>
                      <HeaderNavLink
                        href={anchorHref('trabajo')}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                          if (isHome) setActiveSection('trabajo');
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <ArrowDown size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.workMenu.items.section.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.workMenu.items.section.sub}
                          </span>
                        </span>
                      </HeaderNavLink>
                    </div>
                  </m.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* 2. Journey / Trayectoria */}
            <HeaderNavLink
              href={anchorHref('trayectoria')}
              onClick={() => {
                playTick();
                closeMenuNow();
                if (isHome) setActiveSection('trayectoria');
              }}
              ariaCurrent={journeyActive ? 'location' : undefined}
              className={cn(
                NAV_ITEM_BASE,
                journeyActive
                  ? 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]',
              )}
            >
              {t.nav.journey}
            </HeaderNavLink>

            {/* 3. Process / Proceso */}
            <HeaderNavLink
              href={anchorHref('proceso')}
              onClick={() => {
                playTick();
                closeMenuNow();
                if (isHome) setActiveSection('proceso');
              }}
              ariaCurrent={processActive ? 'location' : undefined}
              className={cn(
                NAV_ITEM_BASE,
                processActive
                  ? 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]',
              )}
            >
              {t.nav.process}
            </HeaderNavLink>

            {/* 4. About / Sobre mí dropdown (exposes About, #quien, CV, Links, llms.txt) */}
            <div
              className="relative"
              onMouseEnter={() => showMenu('about')}
              onMouseLeave={scheduleCloseMenu}
            >
              <button
                type="button"
                aria-expanded={openMenu === 'about'}
                aria-haspopup="menu"
                onClick={() => {
                  playTick();
                  setOpenMenu((prev) => (prev === 'about' ? null : 'about'));
                }}
                className={cn(
                  NAV_ITEM_BASE,
                  aboutActive || openMenu === 'about'
                    ? 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]',
                )}
              >
                <span>{t.nav.about}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={cn(
                    'opacity-70 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                    openMenu === 'about' && 'rotate-180 opacity-100',
                  )}
                />
              </button>

              <AnimatePresence>
                {openMenu === 'about' ? (
                  <m.div
                    key="about-menu"
                    role="menu"
                    aria-label={t.aboutMenu.label}
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
                    onMouseEnter={clearCloseTimer}
                    onMouseLeave={scheduleCloseMenu}
                    className={cn(
                      MENU_PANEL_CLASS,
                      'left-0 grid w-[min(460px,calc(100vw-32px))] origin-top-left grid-cols-2 gap-2 p-2.5',
                    )}
                  >
                    <div className="flex flex-col py-1">
                      <span className="px-2.5 pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        {t.aboutMenu.profileCol}
                      </span>
                      <Link
                        href={localizePath('/about', locale)}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <User size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.aboutMenu.items.about.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.aboutMenu.items.about.sub}
                          </span>
                        </span>
                      </Link>
                      <HeaderNavLink
                        href={anchorHref('quien')}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                          if (isHome) setActiveSection('quien');
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <Film size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.aboutMenu.items.who.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.aboutMenu.items.who.sub}
                          </span>
                        </span>
                      </HeaderNavLink>
                      <Link
                        href={localizePath('/cv', locale)}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <FileText size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.aboutMenu.items.cv.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.aboutMenu.items.cv.sub}
                          </span>
                        </span>
                      </Link>
                    </div>

                    <div className="flex flex-col py-1">
                      <span className="px-2.5 pb-1.5 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
                        {t.aboutMenu.resourcesCol}
                      </span>
                      <Link
                        href={localizePath('/links', locale)}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <Link2 size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.aboutMenu.items.links.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.aboutMenu.items.links.sub}
                          </span>
                        </span>
                      </Link>
                      <a
                        href={llmsHref}
                        onClick={() => {
                          playTick();
                          closeMenuNow();
                        }}
                        className={MENU_ROW_CLASS}
                      >
                        <Bot size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                            {t.aboutMenu.items.llms.title}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {t.aboutMenu.items.llms.sub}
                          </span>
                        </span>
                      </a>
                    </div>
                  </m.div>
                ) : null}
              </AnimatePresence>
            </div>

            {/* 5. CV with subtle micro-pill (Akila "Tools [Free]" discoverability cue) */}
            <Link
              href={localizePath('/cv', locale)}
              onClick={() => {
                playTick();
                closeMenuNow();
              }}
              aria-current={cvActive ? 'page' : undefined}
              className={cn(
                NAV_ITEM_BASE,
                'gap-1.5',
                cvActive
                  ? 'bg-[var(--surface-subtle)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]',
              )}
            >
              <span>{t.nav.cv}</span>
              <span className="rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-xs font-semibold leading-none text-[var(--accent-ink)]">
                {t.nav.cvBadge}
              </span>
            </Link>
          </nav>
        </div>

        {/* Right controls: Ask Nico + Akila-style Split Primary CTA (LinkedIn | ⌄ quick contact) */}
        <div className="flex items-center gap-2">
          <AskNicoHeaderPill className="hidden lg:inline-flex" />

          <div
            className="relative hidden sm:inline-flex"
            onMouseEnter={() => showMenu('contact')}
            onMouseLeave={scheduleCloseMenu}
          >
            <div className="btn-tactile-primary inline-flex h-11 items-center rounded-full text-sm font-semibold tracking-[-0.01em] transition-[background-color,box-shadow] duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:h-9">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  playTick();
                  closeMenuNow();
                }}
                className="inline-flex h-full items-center gap-1.5 rounded-l-full pl-4 pr-2.5 text-[var(--accent-on-fill)] no-underline"
              >
                <span>LinkedIn</span>
                <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
              </a>
              <span aria-hidden="true" className="h-4 w-px bg-[var(--accent-on-fill)]/25" />
              <button
                type="button"
                aria-label={t.moreContact}
                aria-expanded={openMenu === 'contact'}
                aria-haspopup="menu"
                onClick={() => {
                  playTick();
                  setOpenMenu((prev) => (prev === 'contact' ? null : 'contact'));
                }}
                className="inline-flex h-full cursor-pointer items-center justify-center rounded-r-full pl-2 pr-3 text-[var(--accent-on-fill)]"
              >
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={cn(
                    'transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                    openMenu === 'contact' && 'rotate-180',
                  )}
                />
              </button>
            </div>

            <AnimatePresence>
              {openMenu === 'contact' ? (
                <m.div
                  key="contact-menu"
                  role="menu"
                  aria-label={t.contactMenu.label}
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: MOTION_DUR.micro, ease: MOTION_EASE.out }}
                  onMouseEnter={clearCloseTimer}
                  onMouseLeave={scheduleCloseMenu}
                  className={cn(MENU_PANEL_CLASS, 'right-0 flex w-[304px] origin-top-right flex-col gap-1 p-2')}
                >
                  <HeaderNavLink
                    href={isHome ? '#contacto' : localizePath('/contact', locale)}
                    onClick={() => {
                      playTick();
                      closeMenuNow();
                      if (isHome) setActiveSection('contacto');
                    }}
                    className={MENU_ROW_CLASS}
                  >
                    <MessageSquare size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--accent-ink)]" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                        {t.contactMenu.contact.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                        {t.contactMenu.contact.sub}
                      </span>
                    </span>
                  </HeaderNavLink>

                  <a
                    href={`mailto:${EMAIL}`}
                    onClick={() => {
                      playTick();
                      closeMenuNow();
                    }}
                    className={MENU_ROW_CLASS}
                  >
                    <Mail size={16} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                        {t.contactMenu.email.title}
                      </span>
                      <span className="mt-0.5 block font-[family-name:var(--font-mono)] text-xs leading-snug text-[var(--ink-muted)]">
                        {t.contactMenu.email.sub}
                      </span>
                    </span>
                  </a>

                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      playTick();
                      closeMenuNow();
                    }}
                    className={MENU_ROW_CLASS}
                  >
                    <LinkedInIcon size={16} className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                        {t.contactMenu.linkedin.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                        {t.contactMenu.linkedin.sub}
                      </span>
                    </span>
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)]" />
                  </a>

                  <a
                    href={X_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      playTick();
                      closeMenuNow();
                    }}
                    className={MENU_ROW_CLASS}
                  >
                    <XIcon size={16} className="mt-0.5 shrink-0 text-[var(--ink-muted)] group-hover/item:text-[var(--accent-ink)]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                        {t.contactMenu.x.title}
                      </span>
                      <span className="mt-0.5 block font-[family-name:var(--font-mono)] text-xs leading-snug text-[var(--ink-muted)]">
                        {t.contactMenu.x.sub}
                      </span>
                    </span>
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--ink-muted)]" />
                  </a>
                </m.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Mobile Menu Drawer */}
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
            <Dialog.Trigger asChild>
              <Button
                variant="secondary"
                size="sm"
                iconOnly
                aria-label={t.openMenu}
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
                    <Button variant="secondary" size="sm" iconOnly aria-label={t.closeMenu}>
                      <X size={20} strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                  </Dialog.Close>
                </div>

                {isHome ? (
                  <div className="mb-4 border-b border-[var(--hairline)] pb-4">
                    <span className="mb-2 block font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      {t.onPage}
                    </span>
                    <nav aria-label={t.sections} className="grid grid-cols-2 gap-1">
                      {HOME_ANCHORS.map((anchor) => {
                        const active = activeSection === anchor.id;
                        return (
                          <a
                            key={anchor.id}
                            href={`#${anchor.id}`}
                            onClick={() => {
                              playTick();
                              setActiveSection(anchor.id);
                              setMobileOpen(false);
                            }}
                            aria-current={active ? 'location' : undefined}
                            className={cn(
                              'flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 py-2 text-sm font-semibold no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)]',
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
                  {t.pages}
                </span>
                <nav aria-label={t.mobileNav} className="divide-y divide-[var(--hairline)]">
                  {FOOTER_PAGE_LINKS.map((item) => {
                    const active = isSubpageActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className="flex min-h-12 items-center justify-between gap-4 py-3 no-underline transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)]"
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
                    setMobileOpen(false);
                    openAssistant('chat');
                  }}
                >
                  <MessageCircleQuestion size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t.ask}</span>
                </Button>

                <Button
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="primary"
                  size="lg"
                  className="mt-2 w-full"
                  onClick={() => setMobileOpen(false)}
                >
                  <span>{t.linkedin}</span>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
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
