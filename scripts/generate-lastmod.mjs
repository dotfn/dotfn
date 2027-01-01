// Generates lib/lastmod.ts with real per-route ISO 8601 timestamps from git history.
// Routes are internal (Spanish) paths; both language versions share one lastmod.
// Run via `node scripts/generate-lastmod.mjs` (wired into prebuild by coordinator).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();

const SECONDARY_PROJECT_ASSETS = {
  dotphin: ['public/assets/dotphin-app.png'],
  'lumus-control': ['public/assets/lumus-control-app.webp'],
  brewmenu: ['public/assets/brewmenu-dashboard.webp'],
};

function getGitLastmod(files) {
  const existing = files.filter((file) => existsSync(join(root, file)));
  if (existing.length === 0) return null;

  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', ...existing], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out) return out;
  } catch {
    // Fallback to file mtime if git metadata is unavailable
  }

  let latestMs = 0;
  for (const file of existing) {
    try {
      const mtimeMs = statSync(join(root, file)).mtimeMs;
      if (mtimeMs > latestMs) latestMs = mtimeMs;
    } catch {
      // ignore missing file
    }
  }
  return latestMs > 0 ? new Date(latestMs).toISOString() : null;
}

const rawProjects = JSON.parse(readFileSync(join(root, 'data', 'projects.json'), 'utf8'));
const publishedProjects = rawProjects.filter((project) => !project.archive);

const routeFileMap = {
  '/': [
    'app/[lang]/page.tsx',
    'content/home.md',
    'content/en/home.md',
    'components/sections/hero.tsx',
    'components/sections/hero-product-deck.tsx',
    'components/sections/projects.tsx',
    'components/sections/stack-index.tsx',
    'components/sections/journey.tsx',
    'components/sections/focus.tsx',
    'components/sections/who.tsx',
    'components/sections/quien/film-strip.tsx',
    'components/sections/timezone-comparator.tsx',
    'components/sections/contact.tsx',
  ],
  '/proyectos': ['app/[lang]/proyectos/page.tsx', 'data/projects.json', 'data/en/projects.json'],
  '/about': ['app/[lang]/about/page.tsx', 'content/about.md', 'content/en/about.md'],
  '/cv': [
    'app/[lang]/cv/page.tsx',
    'data/cv.json',
    'data/en/cv.json',
    'components/cv/cv-header.tsx',
    'components/cv/cv-toolbar.tsx',
  ],
  '/contact': ['app/[lang]/contact/page.tsx', 'content/contact.md', 'content/en/contact.md'],
  '/privacy': ['app/[lang]/privacy/page.tsx', 'content/privacy.md', 'content/en/privacy.md'],
};

for (const project of publishedProjects) {
  const projectAssets = [];
  if (project.image) projectAssets.push(`public${project.image}`);
  if (project.video) projectAssets.push(`public${project.video}`);
  if (project.icon) projectAssets.push(`public${project.icon}`);
  const extra = SECONDARY_PROJECT_ASSETS[project.id] ?? [];
  projectAssets.push(...extra);

  // Prefer the project's own asset commit history when available, falling back to the
  // dynamic route template and projects data if the project has no dedicated assets.
  routeFileMap[`/proyectos/${project.id}`] =
    projectAssets.length > 0
      ? projectAssets
      : ['app/[lang]/proyectos/[slug]/page.tsx', 'data/projects.json'];
}

// Last commit that changed one project's own entry in data/projects.json or
// data/en/projects.json. Asset history alone misses copy edits (press, interview,
// metrics), and the whole file would bump every case on any edit.
const PROJECT_DATA_FILES = ['data/projects.json', 'data/en/projects.json'];

function readProjectsAt(sha, file) {
  try {
    const raw = execFileSync('git', ['show', `${sha}:${file}`], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 32 * 1024 * 1024,
    });
    const list = JSON.parse(raw);
    return new Map(list.map((project) => [project.id, JSON.stringify(project)]));
  } catch {
    return new Map();
  }
}

function getProjectDataLastmods() {
  const result = {};
  let commits = [];
  try {
    commits = execFileSync('git', ['log', '--format=%H %P|%cI', '--', ...PROJECT_DATA_FILES], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .trim()
      .split('\n')
      .filter(Boolean);
  } catch {
    return result;
  }
  const pending = new Set(publishedProjects.map((project) => project.id));
  for (const line of commits) {
    if (pending.size === 0) break;
    const [shas, iso] = line.split('|');
    const [sha, parent] = shas.split(' ');
    for (const file of PROJECT_DATA_FILES) {
      const after = readProjectsAt(sha, file);
      const before = parent ? readProjectsAt(parent, file) : new Map();
      for (const id of pending) {
        if (after.has(id) && after.get(id) !== before.get(id)) {
          result[id] = iso;
          pending.delete(id);
        }
      }
    }
  }
  return result;
}

const projectDataLastmod = getProjectDataLastmods();

const fallbackIso = getGitLastmod(['package.json']) ?? '2026-11-28T00:00:00Z';
const lastmodByPath = {};

for (const [routePath, files] of Object.entries(routeFileMap)) {
  lastmodByPath[routePath] = getGitLastmod(files) ?? fallbackIso;
}

for (const [id, iso] of Object.entries(projectDataLastmod)) {
  const routePath = `/proyectos/${id}`;
  const current = lastmodByPath[routePath];
  if (!current || Date.parse(iso) > Date.parse(current)) lastmodByPath[routePath] = iso;
}

const siteLastmod = Object.values(lastmodByPath).reduce((latest, current) =>
  Date.parse(current) > Date.parse(latest) ? current : latest,
);

const entries = Object.entries(lastmodByPath).map(
  ([routePath, iso]) => `  ${JSON.stringify(routePath)}: ${JSON.stringify(iso)},`,
);

const output =
  `// GENERATED by scripts/generate-lastmod.mjs: do not edit manually.\n` +
  `// Source: git commit timestamps per route.\n\n` +
  `export const SITE_LASTMOD = ${JSON.stringify(siteLastmod)};\n\n` +
  `export const LASTMOD_BY_PATH: Record<string, string> = {\n${entries.join('\n')}\n};\n\n` +
  `export function getRouteLastmod(path: string): string {\n` +
  `  return LASTMOD_BY_PATH[path] ?? SITE_LASTMOD;\n` +
  `}\n`;

mkdirSync(join(root, 'lib'), { recursive: true });
writeFileSync(join(root, 'lib', 'lastmod.ts'), output);
console.log(`Generated real git lastmod timestamps for ${Object.keys(lastmodByPath).length} routes into lib/lastmod.ts`);
