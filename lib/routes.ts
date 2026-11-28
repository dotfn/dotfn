import projectsData from '@/data/projects.json';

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

export const PUBLISHED_PROJECTS = projectsData.filter(
  (project) => !('archive' in project && project.archive),
);

export const HOME_ANCHORS: readonly HomeAnchor[] = [
  { id: 'trabajo', href: '/#trabajo', label: 'Trabajo' },
  { id: 'stack', href: '/#stack', label: 'Stack' },
  { id: 'trayectoria', href: '/#trayectoria', label: 'Trayectoria' },
  { id: 'proceso', href: '/#proceso', label: 'Proceso' },
  { id: 'vida', href: '/#vida', label: 'Vida' },
  { id: 'contacto', href: '/#contacto', label: 'Contacto' },
];

export const FOOTER_PAGE_LINKS: readonly PageLink[] = [
  { href: '/proyectos', label: 'Proyectos' },
  { href: '/about', label: 'Sobre mí' },
  { href: '/cv', label: 'CV' },
  { href: '/links', label: 'Links' },
  { href: '/contact', label: 'Contacto' },
  { href: '/privacy', label: 'Privacidad' },
];

export const PROJECT_ROUTES: readonly IndexableRoute[] = PUBLISHED_PROJECTS.map((project) => ({
  path: `/proyectos/${project.id}`,
  changefreq: 'monthly',
  priority: 0.8,
}));

export const INDEXABLE_ROUTES: readonly IndexableRoute[] = [
  { path: '/', changefreq: 'weekly', priority: 1.0 },
  { path: '/proyectos', changefreq: 'weekly', priority: 0.9 },
  ...PROJECT_ROUTES,
  { path: '/about', changefreq: 'monthly', priority: 0.8 },
  { path: '/cv', changefreq: 'monthly', priority: 0.8 },
  { path: '/contact', changefreq: 'monthly', priority: 0.7 },
  { path: '/links', changefreq: 'monthly', priority: 0.6 },
  { path: '/privacy', changefreq: 'yearly', priority: 0.3 },
];
