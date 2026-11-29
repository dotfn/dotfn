import projectsData from '@/data/projects.json';
import { localizePath, type Locale } from './i18n/config';
import type { Copy } from './i18n/copy';

export interface HomeAnchor {
  id: string;
  href: string;
  label: string;
}

export interface PageLink {
  href: string;
  label: string;
}

export interface IndexableRoute {
  path: string;
  changefreq?: string;
  priority?: number;
}

/** Ids and order only (locale independent): use for slugs, sitemap and static params. */
export const PUBLISHED_PROJECTS = projectsData.filter(
  (project) => !('archive' in project && project.archive),
);

// Section ids are shared by both languages on purpose: the language switch keeps the
// visitor on the same section (`/#proceso` ↔ `/en#proceso`).
const HOME_ANCHOR_LABELS: Copy<Record<string, string>> = {
  es: {
    trabajo: 'Trabajo',
    stack: 'Stack',
    trayectoria: 'Trayectoria',
    proceso: 'Proceso',
    quien: 'Quién',
    contacto: 'Contacto',
  },
  en: {
    trabajo: 'Work',
    stack: 'Stack',
    trayectoria: 'Journey',
    proceso: 'Process',
    quien: 'Who',
    contacto: 'Contact',
  },
};

const HOME_ANCHOR_IDS = ['trabajo', 'stack', 'trayectoria', 'proceso', 'quien', 'contacto'] as const;

export function getHomeAnchors(locale: Locale): HomeAnchor[] {
  return HOME_ANCHOR_IDS.map((id) => ({
    id,
    href: localizePath(`/#${id}`, locale),
    label: HOME_ANCHOR_LABELS[locale][id],
  }));
}

const PAGE_LABELS: Copy<Record<string, string>> = {
  es: {
    '/': 'Inicio',
    '/proyectos': 'Proyectos',
    '/about': 'Sobre mí',
    '/cv': 'CV',
    '/links': 'Links',
    '/contact': 'Contacto',
    '/privacy': 'Privacidad',
  },
  en: {
    '/': 'Home',
    '/proyectos': 'Projects',
    '/about': 'About',
    '/cv': 'CV',
    '/links': 'Links',
    '/contact': 'Contact',
    '/privacy': 'Privacy',
  },
};

function pageLinks(paths: readonly string[], locale: Locale): PageLink[] {
  return paths.map((path) => ({ href: localizePath(path, locale), label: PAGE_LABELS[locale][path] }));
}

export function getFooterPageLinks(locale: Locale): PageLink[] {
  return pageLinks(['/proyectos', '/about', '/cv', '/links', '/contact', '/privacy'], locale);
}

export function getSubpageNavItems(locale: Locale): PageLink[] {
  return pageLinks(['/', '/proyectos', '/about', '/cv', '/links', '/contact'], locale);
}

export const PROJECT_ROUTES: readonly IndexableRoute[] = PUBLISHED_PROJECTS.map((project) => ({
  path: `/proyectos/${project.id}`,
  changefreq: 'monthly',
  priority: 0.8,
}));

/** Internal route paths; the sitemap emits every one in both languages with hreflang alternates. */
export const INDEXABLE_ROUTES: readonly IndexableRoute[] = [
  { path: '/', changefreq: 'weekly', priority: 1.0 },
  { path: '/proyectos', changefreq: 'weekly', priority: 0.9 },
  ...PROJECT_ROUTES,
  { path: '/about', changefreq: 'monthly', priority: 0.8 },
  { path: '/cv', changefreq: 'monthly', priority: 0.8 },
  { path: '/contact', changefreq: 'monthly', priority: 0.7 },
  { path: '/privacy', changefreq: 'yearly', priority: 0.3 },
];
