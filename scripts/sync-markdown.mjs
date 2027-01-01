// The markdown twins in content/*.md and data/projects.json are the source of
// truth for `Accept: text/markdown` responses. Next's proxy bundle cannot
// import raw files, so this small build step turns them into a typed TS module
// that can be imported from proxy.ts without touching the originals.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const SITE_URL = 'https://dotfn.dev';

const LOCALES = ['es', 'en'];
// Public URL for an internal path, mirrors localizePath() in lib/i18n/config.ts.
function publicPath(path, locale) {
  if (locale === 'es') return path;
  const segments = path.split('/').filter(Boolean);
  if (segments[0] === 'proyectos') segments[0] = 'projects';
  return segments.length ? `/en/${segments.join('/')}` : '/en';
}
const abs = (path, locale) => `${SITE_URL}${publicPath(path, locale) === '/' ? '' : publicPath(path, locale)}`;

const L = {
  es: {
    projectsTitle: '# Proyectos · Nicolás Jiménez (dotfn)',
    projectsIntro:
      'Casos de estudio y productos digitales diseñados, programados y publicados por Nicolás Jiménez desde Mar del Plata, Argentina.',
    fullCase: 'Ficha completa',
    site: 'Sitio',
    repo: 'Repositorio',
    impact: 'Impacto',
    team: 'Equipo',
    role: 'Rol',
    problem: 'El problema',
    approach: 'Enfoque y decisiones',
    outcome: 'Resultado',
    award: 'Premio',
    period: 'Período',
    verified: 'Resultados verificados',
    press: 'Prensa',
    pressFeatures: 'Notas y entrevistas',
    pressMentions: 'Menciones',
    tech: 'Tecnologías',
    links: 'Enlaces',
    liveSite: 'Sitio en producción',
    source: 'Código fuente',
    allProjects: 'Todos los proyectos',
    contact: 'Contacto',
    footer: (l) =>
      `Inicio: ${abs('/', l)} · Sobre mí: ${abs('/about', l)} · CV: ${abs('/cv', l)} · Contacto: ${abs('/contact', l)}`,
  },
  en: {
    projectsTitle: '# Projects · Nicolás Jiménez (dotfn)',
    projectsIntro:
      'Case studies and digital products designed, built and shipped by Nicolás Jiménez from Mar del Plata, Argentina.',
    fullCase: 'Full case study',
    site: 'Site',
    repo: 'Repository',
    impact: 'Impact',
    team: 'Team',
    role: 'Role',
    problem: 'The problem',
    approach: 'Approach and decisions',
    outcome: 'Outcome',
    award: 'Award',
    period: 'Timeline',
    verified: 'Verified results',
    press: 'Press',
    pressFeatures: 'Articles and interviews',
    pressMentions: 'Mentions',
    tech: 'Technologies',
    links: 'Links',
    liveSite: 'Live site',
    source: 'Source code',
    allProjects: 'All projects',
    contact: 'Contact',
    footer: (l) =>
      `Home: ${abs('/', l)} · About: ${abs('/about', l)} · CV: ${abs('/cv', l)} · Contact: ${abs('/contact', l)}`,
  },
};

const staticRoutes = [
  { path: '/', file: 'home.md' },
  { path: '/cv', file: 'cv.md' },
  { path: '/links', file: 'links.md' },
  { path: '/about', file: 'about.md' },
  { path: '/contact', file: 'contact.md' },
  { path: '/privacy', file: 'privacy.md' },
];

const docs = new Map();

for (const locale of LOCALES) {
  for (const { path, file } of staticRoutes) {
    const dir = locale === 'es' ? 'content' : join('content', locale);
    const markdown = readFileSync(join(root, dir, file), 'utf8');
    docs.set(publicPath(path, locale), markdown);
  }
}

function buildProjectsIndexMarkdown(projects, locale) {
  const t = L[locale];
  const sections = projects.map((project) => {
    const lines = [
      `## ${project.name}`,
      `${project.category} · ${project.year} · ${project.highlight}`,
      '',
      project.description,
      '',
      `- Stack: ${project.tech.join(', ')}`,
      `- ${t.fullCase}: ${abs(`/proyectos/${project.id}`, locale)}`,
    ];
    if (project.url) lines.push(`- ${t.site}: ${project.url}`);
    if (project.repoUrl) lines.push(`- ${t.repo}: ${project.repoUrl}`);
    if (Array.isArray(project.stats) && project.stats.length > 0) {
      const statsText = project.stats.map((s) => `${s.value} ${s.label}`).join(' · ');
      lines.push(`- ${t.impact}: ${statsText}`);
    }
    return lines.join('\n');
  });

  return [t.projectsTitle, '', t.projectsIntro, '', ...sections, '', '---', t.footer(locale), ''].join('\n');
}

function buildProjectDetailMarkdown(project, locale) {
  const t = L[locale];
  const lines = [
    `# ${project.name} · Nicolás Jiménez (dotfn)`,
    '',
    `${project.category} · ${project.year} · ${project.highlight}`,
    '',
    ...(project.caseStudy?.lead ? [project.caseStudy.lead, ''] : []),
    project.caseStudy?.subtitle ?? project.description,
    '',
  ];

  const cs = project.caseStudy;
  if (cs?.role) lines.push(`- ${t.role}: ${cs.role}`);
  if (cs?.team) lines.push(`- ${t.team}: ${cs.team}`);
  if (cs?.award) lines.push(`- ${t.award}: ${cs.award}`);
  if (cs?.timeline) lines.push(`- ${t.period}: ${cs.timeline}`);
  if (cs?.role || cs?.team || cs?.award || cs?.timeline) lines.push('');

  // Same narrative the HTML case page shows, so agents reading the twin get the case,
  // not only its metadata.
  if (cs?.problem) lines.push(`## ${t.problem}`, '', cs.problem, '');
  if (cs?.approach || (Array.isArray(cs?.decisions) && cs.decisions.length > 0)) {
    lines.push(`## ${t.approach}`, '');
    if (cs.approach) lines.push(cs.approach, '');
    if (Array.isArray(cs.decisions) && cs.decisions.length > 0) {
      lines.push(...cs.decisions.map((decision) => `- ${decision}`), '');
    }
  }
  if (cs?.outcome) lines.push(`## ${t.outcome}`, '', cs.outcome, '');

  if (Array.isArray(cs?.metricsPeriods) && cs.metricsPeriods.length > 0) {
    lines.push(`## ${t.verified}`, '');
    for (const period of cs.metricsPeriods) {
      lines.push(`### ${period.title} (${period.source})`);
      for (const item of period.items) {
        lines.push(`- ${item.value} ${item.label}`);
      }
      lines.push('');
    }
  } else if (Array.isArray(project.stats) && project.stats.length > 0) {
    lines.push(`## ${t.impact}`, '');
    for (const stat of project.stats) {
      lines.push(`- ${stat.value} ${stat.label}`);
    }
    lines.push('');
  }

  if (Array.isArray(cs?.press) && cs.press.length > 0) {
    lines.push(`## ${t.press}`, '');
    const pressLine = (item) =>
      item.url ? `- ${item.outlet} (${item.date}): ${item.title} (${item.url})` : `- ${item.outlet} (${item.date}): ${item.title}`;
    const features = cs.press.filter((item) => item.kind !== 'mention');
    const mentions = cs.press.filter((item) => item.kind === 'mention');
    if (mentions.length === 0) {
      for (const item of features) lines.push(pressLine(item));
      lines.push('');
    } else {
      if (features.length > 0) {
        lines.push(`### ${t.pressFeatures}`, '', ...features.map(pressLine), '');
      }
      lines.push(`### ${t.pressMentions}`, '', ...mentions.map(pressLine), '');
    }
  }

  lines.push(`## ${t.tech}`, '', project.tech.join(', '), '');

  const linkLines = [];
  if (project.url) linkLines.push(`- ${t.liveSite}: ${project.url}`);
  if (project.repoUrl) linkLines.push(`- ${t.source}: ${project.repoUrl}`);
  if (Array.isArray(cs?.links)) {
    for (const link of cs.links) linkLines.push(`- ${link.label}: ${link.url}`);
  }
  linkLines.push(`- ${t.allProjects}: ${abs('/proyectos', locale)}`);
  linkLines.push(`- ${t.contact}: ${abs('/contact', locale)} (dotfn.contact@gmail.com)`);

  lines.push(`## ${t.links}`, '', ...linkLines, '');
  return lines.join('\n');
}

for (const locale of LOCALES) {
  const file = locale === 'es' ? join('data', 'projects.json') : join('data', locale, 'projects.json');
  const rawProjects = JSON.parse(readFileSync(join(root, file), 'utf8'));
  const publishedProjects = rawProjects.filter((project) => !project.archive);
  docs.set(publicPath('/proyectos', locale), buildProjectsIndexMarkdown(publishedProjects, locale));
  for (const project of publishedProjects) {
    docs.set(publicPath(`/proyectos/${project.id}`, locale), buildProjectDetailMarkdown(project, locale));
  }
}

const entries = Array.from(docs.entries()).map(
  ([path, markdown]) => `  ${JSON.stringify(path)}: ${JSON.stringify(markdown)},`,
);

const output =
  `// GENERATED by scripts/sync-markdown.mjs: do not edit.\n` +
  `// Source: content/*.md, content/en/*.md, data/projects.json and data/en/projects.json.\n` +
  `// Keys are public paths (Spanish at the root, English under /en).\n\n` +
  `export const MARKDOWN_BY_PATH: Record<string, string> = {\n${entries.join('\n')}\n};\n`;

mkdirSync(join(root, 'lib'), { recursive: true });
writeFileSync(join(root, 'lib', 'markdown-docs.ts'), output);
console.log(`Synced ${docs.size} markdown twins into lib/markdown-docs.ts`);
