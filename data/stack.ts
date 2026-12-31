import projectsData from '@/data/projects.json';
import { getToolLogo, type ToolLogo } from '@/data/tool-logos';
import projectsEn from '@/data/en/projects.json';
import { localizePath, type Locale } from '@/lib/i18n/config';

export type StackLayerId = 'interfaz' | 'nativo' | 'backend-infra' | 'ia-flujo';

export type StackToolName =
  | 'React'
  | 'Next.js'
  | 'Astro'
  | 'Tailwind CSS'
  | 'Three.js'
  | 'GSAP'
  | 'Swift / SwiftUI'
  | 'Tauri'
  | 'Node.js'
  | 'Supabase'
  | 'Python'
  | 'Vercel'
  | 'Claude'
  | 'Cursor'
  | 'Gemini';

export interface StackToolEntry {
  name: StackToolName;
  layerId: StackLayerId;
  logo: ToolLogo | undefined;
  projectIds: string[];
  count: number;
}

export interface StackLayer {
  id: StackLayerId;
  label: string;
  tools: StackToolEntry[];
}

export type StackProductKind = 'product' | 'hackathon';

export interface StackProduct {
  id: string;
  name: string;
  category: string;
  kind: StackProductKind;
  image?: string;
  highlight?: string;
  href: string;
  tools: StackToolName[];
}

interface RawProject {
  id: string;
  name: string;
  category: string;
  highlight?: string;
  image?: string;
  tech?: string[];
  stack?: string[];
  archive?: boolean;
}

const LAYER_DEFINITIONS: ReadonlyArray<{
  id: StackLayerId;
  label: string;
  tools: readonly StackToolName[];
}> = [
  {
    id: 'interfaz',
    label: 'Interfaz',
    tools: ['React', 'Next.js', 'Astro', 'Tailwind CSS', 'Three.js', 'GSAP'],
  },
  {
    id: 'nativo',
    label: 'Nativo',
    tools: ['Swift / SwiftUI', 'Tauri'],
  },
  {
    id: 'backend-infra',
    label: 'Backend e infra',
    tools: ['Node.js', 'Supabase', 'Python', 'Vercel'],
  },
  {
    id: 'ia-flujo',
    label: 'IA y flujo',
    tools: ['Claude', 'Cursor', 'Gemini'],
  },
];

const CANONICAL_TOOL_MAP: Record<string, StackToolName> = {
  'react': 'React',
  'next.js': 'Next.js',
  'next.js 16': 'Next.js',
  'nextjs': 'Next.js',
  'astro': 'Astro',
  'tailwind': 'Tailwind CSS',
  'tailwind css': 'Tailwind CSS',
  'three.js': 'Three.js',
  'threejs': 'Three.js',
  'gsap': 'GSAP',
  'swift': 'Swift / SwiftUI',
  'swiftui': 'Swift / SwiftUI',
  'swift / swiftui': 'Swift / SwiftUI',
  'tauri': 'Tauri',
  'node': 'Node.js',
  'node.js': 'Node.js',
  'nodejs': 'Node.js',
  'supabase': 'Supabase',
  'python': 'Python',
  'vercel': 'Vercel',
  'claude': 'Claude',
  'cursor': 'Cursor',
  'gemini': 'Gemini',
  'google gemini': 'Gemini',
};

// Ground truth stack across the published products when projects.json omits `stack`.
const FALLBACK_PROJECT_STACK: Record<string, readonly StackToolName[]> = {
  'bondimdp': ['Next.js', 'React', 'Tailwind CSS', 'Vercel', 'Claude', 'Cursor'],
  'dotfn-macroblank': ['Next.js', 'React', 'Tailwind CSS', 'Vercel', 'GSAP', 'Claude', 'Cursor'],
  'dotphin': ['Swift / SwiftUI', 'Claude', 'Cursor'],
  'lumus-control': ['Tauri', 'Three.js', 'React', 'Tailwind CSS', 'Cursor'],
  'brewmenu': ['Swift / SwiftUI', 'Astro', 'Tailwind CSS', 'Vercel'],
  'hackathon-cursor-mdp': [
    'Next.js',
    'React',
    'Node.js',
    'Supabase',
    'Python',
    'Claude',
    'Cursor',
    'Gemini',
  ],
};

function normalizeToolName(raw: string): StackToolName | undefined {
  return CANONICAL_TOOL_MAP[raw.trim().toLowerCase()];
}

function resolveProjectTools(project: RawProject): StackToolName[] {
  const sources =
    Array.isArray(project.stack) && project.stack.length > 0
      ? project.stack
      : [...(project.tech ?? []), ...(FALLBACK_PROJECT_STACK[project.id] ?? [])];

  const seen = new Set<StackToolName>();
  for (const item of sources) {
    const canonical = normalizeToolName(item);
    if (canonical) {
      seen.add(canonical);
    }
  }
  return Array.from(seen);
}

const PUBLISHED_PROJECTS = (projectsData as RawProject[]).filter((project) => !project.archive);

export const STACK_PRODUCTS: StackProduct[] = PUBLISHED_PROJECTS.map((project) => ({
  id: project.id,
  name: project.name,
  category: project.category,
  kind:
    project.id === 'hackathon-cursor-mdp' || project.id === 'merry-shipmas-nerdconf'
      ? 'hackathon'
      : 'product',
  image: project.image,
  highlight: project.highlight,
  href: `/proyectos/${project.id}`,
  tools: resolveProjectTools(project),
}));

const PROJECTS_BY_TOOL = new Map<StackToolName, string[]>();
for (const product of STACK_PRODUCTS) {
  for (const tool of product.tools) {
    const existing = PROJECTS_BY_TOOL.get(tool) ?? [];
    if (!existing.includes(product.id)) {
      existing.push(product.id);
    }
    PROJECTS_BY_TOOL.set(tool, existing);
  }
}

export const STACK_LAYERS: StackLayer[] = LAYER_DEFINITIONS.map((layer) => ({
  id: layer.id,
  label: layer.label,
  tools: layer.tools.map((toolName) => {
    const projectIds = PROJECTS_BY_TOOL.get(toolName) ?? [];
    return {
      name: toolName,
      layerId: layer.id,
      logo: getToolLogo(toolName),
      projectIds,
      count: projectIds.length,
    };
  }),
}));

export const STACK_TOOLS: StackToolEntry[] = STACK_LAYERS.flatMap((layer) => layer.tools);

export const STACK_TOOL_COUNT = STACK_TOOLS.length;

export function getProjectsForTool(toolName: StackToolName): string[] {
  return PROJECTS_BY_TOOL.get(toolName) ?? [];
}

export function getToolsForProject(projectId: string): StackToolName[] {
  const found = STACK_PRODUCTS.find((product) => product.id === projectId);
  return found ? found.tools : [];
}

const LAYER_LABELS: Record<Locale, Record<StackLayerId, string>> = {
  es: { interfaz: 'Interfaz', nativo: 'Nativo', 'backend-infra': 'Backend e infra', 'ia-flujo': 'IA y flujo' },
  en: { interfaz: 'Interface', nativo: 'Native', 'backend-infra': 'Backend & infra', 'ia-flujo': 'AI & workflow' },
};

const CATEGORY_EN = new Map((projectsEn as RawProject[]).map((project) => [project.id, project.category]));

/** Stack products with category and case-study link in the given locale. */
export function getStackProducts(locale: Locale): StackProduct[] {
  return STACK_PRODUCTS.map((product) => ({
    ...product,
    category: locale === 'en' ? (CATEGORY_EN.get(product.id) ?? product.category) : product.category,
    href: localizePath(product.href, locale),
  }));
}

/** Stack layers with labels in the given locale. */
export function getStackLayers(locale: Locale): StackLayer[] {
  return STACK_LAYERS.map((layer) => ({ ...layer, label: LAYER_LABELS[locale][layer.id] }));
}
