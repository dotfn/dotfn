'use client';

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  STACK_LAYERS,
  STACK_PRODUCTS,
  type StackProduct,
  type StackToolEntry,
  type StackToolName,
} from '@/data/stack';
import { cn } from '@/lib/cn';
import { GSAP_ENTER } from '@/lib/motion';
import { playTick } from '@/lib/sound';
import { SectionHeader } from '@/components/ui/section-header';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function ProductThumbTile({ product }: { product: StackProduct }) {
  if (product.image) {
    return (
      <span className="relative block h-10 w-16 shrink-0 overflow-hidden rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)]">
        <Image
          src={product.image}
          alt=""
          width={128}
          height={80}
          sizes="64px"
          className="h-full w-full object-cover object-top"
        />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className="inline-flex h-10 w-16 shrink-0 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--warm-border)] bg-[var(--warm-soft)] font-[family-name:var(--font-mono)] text-xs font-semibold tabular-nums text-[var(--warm-ink)]"
    >
      &lt;6h
    </span>
  );
}

export function StackIndex() {
  const scopeRef = useRef<HTMLElement>(null);
  const [hoveredTool, setHoveredTool] = useState<StackToolName | null>(null);
  const [pinnedTool, setPinnedTool] = useState<StackToolName | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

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

  const handleToolClick = useCallback((toolName: StackToolName) => {
    playTick();
    setActiveProjectId(null);
    setPinnedTool((prev) => {
      if (prev === toolName) {
        setHoveredTool(null);
        return null;
      }
      return toolName;
    });
  }, []);

  const handleKeyDown = useCallback((event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      setPinnedTool(null);
      setHoveredTool(null);
      setActiveProjectId(null);
    }
  }, []);

  const statusLabel = activeProject
    ? `${activeProject.name} · ${activeProject.tools.length} herramientas`
    : activeToolEntry
      ? `${activeToolEntry.name} · ${activeToolEntry.count} ${activeToolEntry.count === 1 ? 'producto' : 'productos'}`
      : `${STACK_PRODUCTS.length} productos en producción`;

  return (
    <section
      ref={scopeRef}
      id="stack"
      onKeyDown={handleKeyDown}
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 py-[var(--section-y-tight)] sm:px-6 lg:px-12"
    >
      <SectionHeader
        index="02 / Stack"
        title="Stack en producción"
        description="Cada herramienta conectada a los productos donde corre hoy."
        dataAttr={{ 'data-stack-heading': '' }}
      />

      <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Product thumbnails: top strip on mobile, sticky right rail on desktop */}
          <aside
            aria-label="Productos donde corre el stack"
            className="order-1 border-b border-[var(--hairline)] pb-6 lg:sticky lg:top-24 lg:order-2 lg:col-span-4 lg:border-b-0 lg:border-l lg:pb-0 lg:pl-8"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <span
                aria-live="polite"
                className="truncate font-[family-name:var(--font-mono)] text-xs font-medium tabular-nums text-[var(--ink-muted)]"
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
                  className="shrink-0 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)] underline-offset-4 hover:underline"
                >
                  Limpiar
                </button>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1 lg:gap-2">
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
                      'group flex min-h-11 flex-col items-start gap-2 rounded-[var(--radius-sm)] border p-2 transition-[opacity,border-color,background-color] duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:flex-row lg:items-center lg:gap-3',
                      isHighlighted
                        ? 'border-[var(--accent-fill)] bg-[var(--surface-canvas)] opacity-100'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-canvas)] hover:border-[var(--border-strong)]',
                      isDimmed ? 'opacity-35' : 'opacity-100',
                    )}
                  >
                    <ProductThumbTile product={product} />

                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-[family-name:var(--font-sans)] text-xs font-medium leading-tight text-[var(--ink-primary)] lg:text-sm">
                        {product.name}
                      </span>
                      <span className="mt-1 hidden truncate font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] lg:block">
                        {product.category}
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </aside>

          {/* 4 production layers with 15 always-visible tools */}
          <div className="order-2 divide-y divide-[var(--hairline)] lg:order-1 lg:col-span-8">
            {STACK_LAYERS.map((layer) => (
              <div
                key={layer.id}
                className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                    {layer.label}
                  </h3>
                  <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[var(--ink-muted)]">
                    {layer.tools.length}
                  </span>
                </div>

                <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 sm:gap-x-6">
                  {layer.tools.map((tool) => {
                    const isPinned = pinnedTool === tool.name;
                    const isRelatedToProject =
                      activeProject !== null && activeProject.tools.includes(tool.name);
                    const isActive = activeToolName === tool.name || isRelatedToProject;

                    return (
                      <li key={tool.name} className="inline-flex">
                        <button
                          type="button"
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
                          }}
                          onBlur={() =>
                            setHoveredTool((prev) => (prev === tool.name ? null : prev))
                          }
                          onClick={() => handleToolClick(tool.name)}
                          className={cn(
                            'group relative inline-flex min-h-11 cursor-pointer items-center gap-2 py-2 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:min-h-9',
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

                          <span className="whitespace-nowrap font-[family-name:var(--font-sans)] text-sm font-medium leading-none tracking-[-0.01em]">
                            {tool.name}
                          </span>

                          <span className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[var(--ink-muted)]">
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
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
