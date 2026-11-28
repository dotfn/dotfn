'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Layers, MapPin, Users } from 'lucide-react';
import lifeData from '@/data/life.json';
import { GitHubActivity } from '@/components/sections/github-activity';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { SectionHeader } from '@/components/ui/section-header';
import { GSAP_ENTER } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type LifeKind = 'hackathon' | 'map' | 'image' | 'github' | 'community' | 'art' | 'teaching';

interface LifeItem {
  id: string;
  kind: LifeKind;
  size: 'large' | 'small';
  title: string;
  kicker: string;
  description: string;
  date: string;
  image?: string;
  imageAlt?: string;
  href?: string;
  confirmed: boolean;
  visible: boolean;
  todo?: string;
}

const VISIBLE_ITEMS = (lifeData.items as LifeItem[]).filter((item) => item.visible);

/** Minimal inline SVG coastline map of Mar del Plata (0 KB network, theme-aware tokens). */
function MarDelPlataCoastMap() {
  return (
    <div className="surface-grid-subtle relative overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-4">
      <svg
        viewBox="0 0 320 176"
        role="img"
        aria-label="Mapa minimalista de la costa de Mar del Plata con ubicaciones de Mdp.dev, BondiMDP y UTN"
        className="block h-auto w-full"
      >
        {/* Atlantic Ocean subtle east wash */}
        <path
          d="M214 0 L320 0 L320 176 L194 176 C206 154, 214 134, 224 114 C234 94, 244 82, 236 62 C228 44, 218 24, 214 0 Z"
          fill="var(--surface-subtle)"
        />

        {/* Subtle bathymetry / wave contour lines */}
        <path
          d="M238 0 C244 26, 256 48, 260 68 C264 90, 246 116, 232 146 L218 176"
          fill="none"
          stroke="var(--hairline)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <path
          d="M266 0 C272 28, 282 52, 284 74 C286 98, 268 128, 254 156 L244 176"
          fill="none"
          stroke="var(--hairline)"
          strokeWidth="1"
          strokeDasharray="2 5"
        />

        {/* Stylized urban avenue grid on the land side */}
        <line x1="24" y1="42" x2="218" y2="42" stroke="var(--hairline)" strokeWidth="1" />
        <line x1="24" y1="88" x2="232" y2="88" stroke="var(--hairline)" strokeWidth="1" />
        <line x1="24" y1="134" x2="210" y2="134" stroke="var(--hairline)" strokeWidth="1" />
        <line x1="88" y1="12" x2="88" y2="164" stroke="var(--hairline)" strokeWidth="1" />
        <line x1="152" y1="12" x2="152" y2="164" stroke="var(--hairline)" strokeWidth="1" />

        {/* Mar del Plata Atlantic coastline stroke (Constitución -> Centro -> Cabo Corrientes -> Puerto) */}
        <path
          d="M214 0 C218 24, 228 44, 236 62 C244 82, 234 94, 224 114 C214 134, 206 154, 194 176"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Connecting route line between pins */}
        <path
          d="M174 34 L206 82 L182 136"
          fill="none"
          stroke="var(--accent-border)"
          strokeWidth="1.25"
          strokeDasharray="3 3"
        />

        {/* Pin 1: Mdp.dev (Norte / Constitución) */}
        <g transform="translate(174, 34)">
          <circle r="8" fill="var(--accent-soft)" />
          <circle r="3.5" fill="var(--accent-fill)" />
          <rect
            x="-76"
            y="-12"
            width="64"
            height="24"
            rx="6"
            fill="var(--surface-raised)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text
            x="-44"
            y="4"
            textAnchor="middle"
            fontSize="12"
            fontFamily="var(--font-mono), monospace"
            fontWeight="600"
            fill="var(--ink-primary)"
          >
            Mdp.dev
          </text>
        </g>

        {/* Pin 2: BondiMDP (Centro / Costa) */}
        <g transform="translate(206, 82)">
          <circle r="9" fill="var(--accent-soft)" />
          <circle r="4" fill="var(--accent-fill)" />
          <rect
            x="-92"
            y="-12"
            width="78"
            height="24"
            rx="6"
            fill="var(--surface-raised)"
            stroke="var(--accent-border)"
            strokeWidth="1"
          />
          <text
            x="-53"
            y="4"
            textAnchor="middle"
            fontSize="12"
            fontFamily="var(--font-mono), monospace"
            fontWeight="600"
            fill="var(--ink-primary)"
          >
            BondiMDP
          </text>
        </g>

        {/* Pin 3: UTN (Zona Puerto) */}
        <g transform="translate(182, 136)">
          <circle r="8" fill="var(--accent-soft)" />
          <circle r="3.5" fill="var(--accent-fill)" />
          <rect
            x="-54"
            y="-12"
            width="42"
            height="24"
            rx="6"
            fill="var(--surface-raised)"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
          <text
            x="-33"
            y="4"
            textAnchor="middle"
            fontSize="12"
            fontFamily="var(--font-mono), monospace"
            fontWeight="600"
            fill="var(--ink-primary)"
          >
            UTN
          </text>
        </g>

        {/* Ocean compass label */}
        <text
          x="286"
          y="162"
          textAnchor="middle"
          fontSize="12"
          fontFamily="var(--font-mono), monospace"
          fill="var(--ink-muted)"
        >
          ATL
        </text>
      </svg>
    </div>
  );
}

function HackathonTile({ item }: { item: LifeItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-2 lg:col-span-7">
      {/* TODO(nicolas): sumar foto real del equipo en la Hackathon Cursor MdP */}
      <div className="surface-grid-subtle flex min-h-[208px] flex-col justify-between overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] p-5">
        <div className="flex items-center justify-between gap-3">
          <Chip variant="warm" shape="pill" mono>
            Hackathon
          </Chip>
          <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
            {item.date}
          </span>
        </div>

        <div className="my-4 flex flex-wrap items-end gap-6">
          <span className="tabular-nums font-[family-name:var(--font-display)] text-[clamp(2.75rem,5vw,4rem)] font-extrabold leading-none tracking-[-0.045em] text-[var(--warm-ink)]">
            &lt;6h
          </span>
          <div className="border-l border-[var(--hairline)] pl-4">
            <p className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[var(--ink-primary)]">
              Equipo de 4 · Cursor MdP
            </p>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              Agroindustria · Problema real → Demo
            </p>
          </div>
        </div>

        <div className="space-y-2" aria-hidden="true">
          <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] tabular-nums">
            <span>00:00</span>
            <span>03:00</span>
            <span>06:00</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <div className="h-full w-[92%] rounded-full bg-[var(--warm-ink)]" />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 px-4 pb-4 pt-5">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]">
            {item.title}
          </h3>
          <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[var(--hairline)] pt-4">
          <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
            {item.kicker}
          </span>
          {item.href ? (
            <Button href={item.href} variant="link" size="sm">
              <span>Ver caso</span>
              <ArrowRight
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function CoastMapTile({ item }: { item: LifeItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-2 lg:col-span-5">
      {/* TODO(nicolas): confirmar ciudad pública */}
      <MarDelPlataCoastMap />

      <div className="flex flex-1 flex-col justify-between gap-4 px-4 pb-4 pt-5">
        <div>
          <div className="flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] tabular-nums">
            <MapPin size={14} strokeWidth={1.75} aria-hidden="true" className="text-[var(--accent-ink)]" />
            <span>{item.date}</span>
          </div>
          <h3 className="mt-2 font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]">
            {item.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {item.description}
          </p>
        </div>
      </div>
    </article>
  );
}

function MacroblankTile({ item }: { item: LifeItem }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-2 lg:col-span-5">
      {/* TODO(nicolas): confirmar hobbies o música más allá de Macroblank */}
      {item.image ? (
        item.href ? (
          <Link
            href={item.href}
            aria-label={`Ver proyecto ${item.title}`}
            className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)]"
          >
            <Image
              src={item.image}
              alt={item.imageAlt ?? item.title}
              fill
              sizes="(max-width: 1024px) 100vw, 460px"
              className="object-cover object-top transition-transform duration-[var(--dur-editorial)] ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
            />
          </Link>
        ) : (
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--surface-canvas)]">
            <Image
              src={item.image}
              alt={item.imageAlt ?? item.title}
              fill
              sizes="(max-width: 1024px) 100vw, 460px"
              className="object-cover object-top"
            />
          </div>
        )
      ) : null}

      <div className="flex flex-1 flex-col justify-between gap-4 px-4 pb-4 pt-5">
        <div>
          <h3 className="font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]">
            {item.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-[var(--hairline)] pt-4">
          <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
            {item.date}
          </span>
          {item.href ? (
            <Button href={item.href} variant="link" size="sm">
              <span>Ver archivo</span>
              <ArrowRight
                size={14}
                strokeWidth={1.75}
                aria-hidden="true"
                className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-1"
              />
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function EditorialCompactTile({ item }: { item: LifeItem }) {
  const isCommunity = item.kind === 'community';

  return (
    <article className="flex h-full flex-col justify-between gap-6 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] card-material p-6 lg:col-span-6">
      {/* TODO(nicolas): confirmar rol, años y foto en Mardelplata.dev */}
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-canvas)] text-[var(--accent-ink)]">
          {isCommunity ? (
            <Users size={20} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Layers size={20} strokeWidth={1.75} aria-hidden="true" />
          )}
        </span>
        <span className="tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)]">
          {item.date}
        </span>
      </div>

      <div>
        <h3 className="font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--ink-primary)]">
          {item.title}
        </h3>
        <p className="mt-2 max-w-[54ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
          {item.description}
        </p>
      </div>
    </article>
  );
}

export function Life() {
  const scopeRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-life-heading]', {
          ...GSAP_ENTER,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-life-heading]',
            start: 'top 86%',
            once: true,
          },
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      id="vida"
      className="mx-auto max-w-[1160px] scroll-mt-20 px-4 py-[var(--section-y)] sm:px-6 lg:px-12"
    >
      <SectionHeader
        index={lifeData.section.index}
        title={lifeData.section.title}
        description={lifeData.section.description}
        dataAttr={{ 'data-life-heading': '' }}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {VISIBLE_ITEMS.map((item) => {
          switch (item.kind) {
            case 'hackathon':
              return <HackathonTile key={item.id} item={item} />;
            case 'map':
              return <CoastMapTile key={item.id} item={item} />;
            case 'image':
              return <MacroblankTile key={item.id} item={item} />;
            case 'github':
              return (
                <div key={item.id} className="h-full lg:col-span-7">
                  <GitHubActivity variant="tile" />
                </div>
              );
            case 'community':
            case 'art':
            default:
              return <EditorialCompactTile key={item.id} item={item} />;
          }
        })}
      </div>
    </section>
  );
}
