'use client';

import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Box, Columns2, Cpu, Disc3, Route, Terminal } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  STACK_PRODUCTS,
  getStackLayers,
  getStackProducts,
  type StackToolEntry,
  type StackToolName,
} from '@/data/stack';
import { useLocale } from '@/components/i18n/locale-provider';
import type { Locale } from '@/lib/i18n/config';
import { cn } from '@/lib/cn';
import { GSAP_ENTER } from '@/lib/motion';
import { playTick } from '@/lib/sound';
import { SectionHeader } from '@/components/ui/section-header';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const PRODUCT_COUNT = STACK_PRODUCTS.filter((p) => p.kind === 'product').length;
const HACKATHON_COUNT = STACK_PRODUCTS.filter((p) => p.kind === 'hackathon').length;
const COPY = {
  es: {
    title: 'Stack en producción',
    toolbar: 'Herramientas del stack en producción',
    aside: 'Productos donde corre el stack',
    clear: 'Limpiar',
    tools: (n: number) => `${n} herramientas`,
    products: (n: number) => `${n} ${n === 1 ? 'producto' : 'productos'}`,
    and: 'y',
  },
  en: {
    title: 'Stack in production',
    toolbar: 'Production stack tools',
    aside: 'Products the stack runs on',
    clear: 'Clear',
    tools: (n: number) => `${n} tools`,
    products: (n: number) => `${n} ${n === 1 ? 'product' : 'products'}`,
    and: 'and',
  },
};

function defaultStatusLabel(locale: Locale): string {
  const t = COPY[locale];
  return `${t.products(PRODUCT_COUNT)} ${t.and} ${HACKATHON_COUNT} hackathon`;
}

function formatToolProjectsSummary(projectIds: string[], locale: Locale): string {
  const t = COPY[locale];
  let products = 0;
  let hackathons = 0;

  for (const id of projectIds) {
    const product = STACK_PRODUCTS.find((item) => item.id === id);
    if (product?.kind === 'hackathon') {
      hackathons += 1;
    } else {
      products += 1;
    }
  }

  if (products > 0 && hackathons > 0) {
    return `${t.products(products)} ${t.and} ${hackathons} hackathon`;
  }
  if (hackathons > 0) {
    return `${hackathons} hackathon`;
  }
  return t.products(products);
}

function getLayerGridClass(count: number): string {
  if (count === 4) {
    return 'grid grid-cols-2 items-center justify-items-start gap-x-4 gap-y-2 lg:grid-cols-4';
  }
  if (count === 3) {
    return 'grid grid-cols-3 items-center justify-items-start gap-x-2 gap-y-2 sm:gap-x-4';
  }
  return 'grid grid-cols-2 items-center justify-items-start gap-x-4 gap-y-2 sm:grid-cols-3';
}

function ProductMark({ id, className }: { id: string; className?: string }) {
  const iconClass = cn('shrink-0', className);

  switch (id) {
    case 'bondimdp':
      return <Route size={16} strokeWidth={1.75} aria-hidden="true" className={iconClass} />;
    case 'dotfn-macroblank':
      return <Disc3 size={16} strokeWidth={1.75} aria-hidden="true" className={iconClass} />;
    case 'dotphin':
      return <Columns2 size={16} strokeWidth={1.75} aria-hidden="true" className={iconClass} />;
    case 'lumus-control':
      return <Box size={16} strokeWidth={1.75} aria-hidden="true" className={iconClass} />;
    case 'brewmenu':
      return <Terminal size={16} strokeWidth={1.75} aria-hidden="true" className={iconClass} />;
    default:
      return <Cpu size={16} strokeWidth={1.75} aria-hidden="true" className={iconClass} />;
  }
}

export function StackIndex() {
  const locale = useLocale();
  const t = COPY[locale];
  const STACK_LAYERS = getStackLayers(locale);
  const STACK_PRODUCTS = getStackProducts(locale);
  const scopeRef = useRef<HTMLElement>(null);
  const allTools = STACK_LAYERS.flatMap((layer) => layer.tools);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [hoveredTool, setHoveredTool] = useState<StackToolName | null>(null);
  const [pinnedTool, setPinnedTool] = useState<StackToolName | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [focusedGlobalIndex, setFocusedGlobalIndex] = useState<number>(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-stack-heading]', {
          ...GSAP_ENTER,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-stack-heading]',
            start: 'top 86%',
            once: true,
          },
        });
      });
    },
    { scope: scopeRef },
  );

  // Active product hover/focus takes precedence so hovering a product immediately highlights its tools.
  const activeProject =
    activeProjectId !== null
      ? (STACK_PRODUCTS.find((product) => product.id === activeProjectId) ?? null)
      : null;

  const activeToolName: StackToolName | null =
    activeProject !== null ? null : (hoveredTool ?? pinnedTool);

  const activeToolEntry: StackToolEntry | null =
    activeToolName !== null
      ? (STACK_LAYERS.flatMap((layer) => layer.tools).find(
          (tool) => tool.name === activeToolName,
        ) ?? null)
      : null;

  const handleToolClick = useCallback(
    (globalIndex: number, toolName: StackToolName) => {
      playTick();
      setActiveProjectId(null);
      setFocusedGlobalIndex(globalIndex);
      setPinnedTool((prev) => {
        if (prev === toolName) {
          setHoveredTool(null);
          return null;
        }
        return toolName;
      });
    },
    [],
  );

  const handleToolKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, globalIndex: number, total: number) => {
      let nextIndex: number | null = null;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIndex = (globalIndex + 1) % total;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIndex = (globalIndex - 1 + total) % total;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = total - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        setFocusedGlobalIndex(nextIndex);
        buttonRefs.current[nextIndex]?.focus();
      }
    },
    [],
  );

  const handleSectionKeyDown = useCallback((event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      setPinnedTool(null);
      setHoveredTool(null);
      setActiveProjectId(null);
    }
  }, []);

  const statusLabel = activeProject
    ? `${activeProject.name} · ${t.tools(activeProject.tools.length)}`
    : activeToolEntry
      ? `${activeToolEntry.name} · ${formatToolProjectsSummary(activeToolEntry.projectIds, locale)}`
      : defaultStatusLabel(locale);

  return (
    <section
      ref={scopeRef}
      id="stack"
      onKeyDown={handleSectionKeyDown}
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 pt-[var(--section-y)] pb-0 sm:px-6 lg:px-12"
    >
      <SectionHeader
        index="02 / Stack"
        title={t.title}
        dataAttr={{ 'data-stack-heading': '' }}
      />

      <div className="flex flex-col gap-6 sm:gap-8 lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
        {/* 4 production layers sharing one WAI-ARIA toolbar roving tabindex (1 Tab stop for all 15 tools) */}
        <div
          role="toolbar"
          aria-label={t.toolbar}
          className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)] lg:col-span-8"
        >
          {STACK_LAYERS.map((layer, layerIdx) => {
            const layerOffset = STACK_LAYERS.slice(0, layerIdx).reduce(
              (acc, item) => acc + item.tools.length,
              0,
            );

            return (
              <div key={layer.id} className="flex flex-col gap-2 py-3 sm:gap-3 sm:py-5 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-sans)] text-[13px] font-medium leading-tight text-[var(--ink-muted)]">
                    {layer.label}
                  </h3>
                  <span className="font-[family-name:var(--font-sans)] text-[13px] font-medium tabular-nums text-[var(--ink-muted)]">
                    {layer.tools.length}
                  </span>
                </div>

                <div className={getLayerGridClass(layer.tools.length)}>
                  {layer.tools.map((tool, toolIndex) => {
                    const globalIndex = layerOffset + toolIndex;
                    const isPinned = pinnedTool === tool.name;
                    const isRelatedToProject =
                      activeProject !== null && activeProject.tools.includes(tool.name);
                    const isActive = activeToolName === tool.name || isRelatedToProject;

                    return (
                      <button
                        key={tool.name}
                        ref={(node) => {
                          buttonRefs.current[globalIndex] = node;
                        }}
                        type="button"
                        tabIndex={focusedGlobalIndex === globalIndex ? 0 : -1}
                        aria-pressed={isPinned}
                        onMouseEnter={() => {
                          setActiveProjectId(null);
                          setHoveredTool(tool.name);
                        }}
                        onMouseLeave={() =>
                          setHoveredTool((prev) => (prev === tool.name ? null : prev))
                        }
                        onFocus={() => {
                          setActiveProjectId(null);
                          setHoveredTool(tool.name);
                          setFocusedGlobalIndex(globalIndex);
                        }}
                        onBlur={() =>
                          setHoveredTool((prev) => (prev === tool.name ? null : prev))
                        }
                        onKeyDown={(event) =>
                          handleToolKeyDown(event, globalIndex, allTools.length)
                        }
                        onClick={() => handleToolClick(globalIndex, tool.name)}
                        className={cn(
                          'group relative inline-flex min-h-11 cursor-pointer items-center gap-2 py-1 sm:py-2 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:min-h-9',
                          isActive
                            ? 'text-[var(--ink-primary)]'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center"
                        >
                          {tool.logo ? (
                            <svg
                              viewBox="0 0 24 24"
                              width={20}
                              height={20}
                              fill="currentColor"
                              aria-hidden="true"
                              focusable="false"
                              className="h-5 w-5"
                            >
                              <path d={tool.logo.path} />
                            </svg>
                          ) : null}
                        </span>

                        <span className="whitespace-nowrap font-[family-name:var(--font-sans)] text-sm font-semibold leading-none tracking-[-0.01em]">
                          {tool.name}
                        </span>

                        <span className="font-[family-name:var(--font-mono)] text-xs font-medium tabular-nums text-[var(--ink-muted)]">
                          ×{tool.count}
                        </span>

                        <span
                          aria-hidden="true"
                          className={cn(
                            'pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left rounded-[var(--radius-pill)] bg-[var(--accent-fill)] transition-[transform,opacity] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                            isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0',
                          )}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Linked products: hairline-separated editorial index, sticky on desktop */}
        <aside
          aria-label={t.aside}
          className="lg:sticky lg:top-24 lg:col-span-4 lg:border-l lg:border-[var(--hairline)] lg:pl-8"
        >
          <div className="mb-3 flex min-h-8 items-center justify-between gap-2">
            <span
              aria-live="polite"
              className="truncate font-[family-name:var(--font-sans)] text-[13px] font-medium tabular-nums text-[var(--ink-muted)]"
            >
              {statusLabel}
            </span>
            {pinnedTool ? (
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setPinnedTool(null);
                  setHoveredTool(null);
                }}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center px-2 font-[family-name:var(--font-sans)] text-[13px] font-medium text-[var(--accent-ink)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:underline lg:min-h-8"
              >
                {t.clear}
              </button>
            ) : null}
          </div>

          <div className="divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
            {STACK_PRODUCTS.map((product) => {
              const isRelatedToTool =
                activeToolEntry !== null && activeToolEntry.projectIds.includes(product.id);
              const isDimmed = activeToolEntry !== null && !isRelatedToTool;
              const isHighlighted = isRelatedToTool || activeProjectId === product.id;

              return (
                <Link
                  key={product.id}
                  href={product.href}
                  onMouseEnter={() => setActiveProjectId(product.id)}
                  onMouseLeave={() =>
                    setActiveProjectId((prev) => (prev === product.id ? null : prev))
                  }
                  onFocus={() => setActiveProjectId(product.id)}
                  onBlur={() =>
                    setActiveProjectId((prev) => (prev === product.id ? null : prev))
                  }
                  className={cn(
                    'group relative flex min-h-11 items-center gap-3 px-2 py-2 sm:py-3 transition-[opacity,background-color,color] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                    isHighlighted
                      ? 'bg-[var(--surface-raised)] opacity-100'
                      : 'bg-transparent hover:bg-[var(--surface-raised)]',
                    isDimmed ? 'opacity-35' : 'opacity-100',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'pointer-events-none absolute inset-y-2 left-0 w-[2px] origin-center rounded-[var(--radius-pill)] bg-[var(--accent-fill)] transition-[transform,opacity] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                      isHighlighted ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0',
                    )}
                  />

                  <ProductMark
                    id={product.id}
                    className={cn(
                      'transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                      isHighlighted
                        ? 'text-[var(--accent-ink)]'
                        : 'text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)]',
                    )}
                  />

                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-[family-name:var(--font-sans)] text-sm font-semibold leading-tight text-[var(--ink-primary)]">
                      {product.name}
                    </span>
                    <span className="mt-1 block truncate font-[family-name:var(--font-sans)] text-[13px] font-medium leading-tight text-[var(--ink-muted)]">
                      {product.category}
                    </span>
                  </span>

                  <ArrowRight
                    size={14}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className={cn(
                      'shrink-0 transition-[transform,color] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                      isHighlighted
                        ? 'translate-x-1 text-[var(--accent-ink)]'
                        : 'text-[var(--ink-muted)] group-hover:translate-x-1 group-hover:text-[var(--ink-primary)]',
                    )}
                  />
                </Link>
              );
            })}
          </div>
        </aside>
      </div>
    </section>
  );
}
