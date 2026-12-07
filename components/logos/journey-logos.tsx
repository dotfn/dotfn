import { useId } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/cn';
import { LogoItem } from '@/components/ui/logo-item';

export type JourneyLogoKey =
  | 'grupo-becon'
  | 'bondimdp'
  | 'productos-propios'
  | 'menu-r'
  | 'peba'
  | 'autoformacion'
  | 'freelance'
  | 'gastronomia'
  | 'utn'
  | 'diseno-multimedial'
  | 'artes-audiovisuales'
  | 'informatica';

export type JourneyLogoSize = 'sm' | 'thumb' | 'preview' | 'stage';

/** Fixed dark charcoal ink calibrated for --logo-tile-bg (oklch(1 0 0)) in both themes. */
const TILE_INK = 'oklch(0.145 0 0)';
const TILE_INACTIVE_DOT = 'oklch(0.42 0 0)';
const FDA_MULTIMEDIAL_ACCENT = 'oklch(0.470 0.160 312)';
const FDA_AUDIOVISUAL_ACCENT = 'oklch(0.490 0.190 25)';

/** Exact UTN emblem rendered with fixed high-contrast dark ink on the warm-white logo tile. */
export function UtnLogo({
  className,
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 595.3 930"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : 'Universidad Tecnológica Nacional'}
      style={{ color: TILE_INK }}
      className={className}
    >
      <path
        clipRule="evenodd"
        fillRule="evenodd"
        fill="currentColor"
        d="m246.6 0h102v190.8c80.8-22.4 140.4-96.7 140.4-184.4h106.3c0 146.5-106.8 268.9-246.6 293.2v4.4h233.9v104.2h-214.4c130 31.8 227 149.5 227 289.1h-106.2c0-87.7-59.6-162-140.3-184.4v186.5h-102v-186.5c-80.7 22.4-140.3 96.7-140.3 184.4h-106.4c0-139.6 97-257.3 227-289.1h-214.2v-104.2h233.9v-4.4c-139.9-24.3-246.7-146.7-246.7-293.2h106.3c0 87.7 59.6 162 140.3 184.4z"
      />
      <text
        x="297.65"
        y="900"
        textAnchor="middle"
        fontFamily="var(--font-sans), Arial, sans-serif"
        fontSize="190"
        fontWeight="900"
        fill="currentColor"
      >
        UTN
      </text>
    </svg>
  );
}

const FDA_DOTS = [
  { id: 'row1-1', cx: 60, cy: 60 },
  { id: 'row1-2', cx: 120, cy: 60 },
  { id: 'row1-3', cx: 180, cy: 60 },
  { id: 'row2-1', cx: 60, cy: 120 },
  { id: 'row2-2', cx: 120, cy: 120 },
  { id: 'row2-3', cx: 180, cy: 120 },
  { id: 'row3-1', cx: 60, cy: 180 },
] as const;

/** Exact UNLP Facultad de Artes emblem calibrated for >= 3:1 contrast on --logo-tile-bg in light & dark. */
export function FdaLogo({
  accent,
  accentDot,
  label = 'Facultad de Artes (UNLP)',
  className,
  decorative = false,
}: {
  accent: string;
  accentDot: 'row2-1' | 'row2-3';
  label?: string;
  className?: string;
  decorative?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 240"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : label}
      style={{ color: TILE_INK }}
      className={className}
    >
      {FDA_DOTS.map((d) => (
        <circle
          key={d.id}
          cx={d.cx}
          cy={d.cy}
          r="15"
          fill={d.id === accentDot ? accent : TILE_INACTIVE_DOT}
          fillOpacity={d.id === accentDot ? 1 : 0.7}
        />
      ))}
      <text
        x="95"
        y="192"
        fontFamily="var(--font-sans), Arial, sans-serif"
        fontSize="46"
        fontWeight="800"
        fill="currentColor"
      >
        FDA
      </text>
    </svg>
  );
}

/** Custom studio emblem for dotfn (own products): exact outlined Urbanist ● fn on satin obsidian. */
function DotfnStudioMark({
  className,
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) {
  const gradId = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : 'dotfn · Productos propios'}
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#232323" />
          <stop offset="100%" stopColor="#0d0d0d" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${gradId})`} />
      {/* Exact outlined dotphin-proportioned ● fn mark from public/favicon.svg */}
      <g transform="translate(32 32.5) scale(0.84) translate(-32 -32)">
        <circle cx="14.93" cy="32" r="8" fill="#fafafa" />
        <path
          fill="#fafafa"
          d="M36.58 24.10L36.58 27.50L40.81 27.50L40.81 30.62L36.58 30.62L36.58 42.50L33.46 42.50L33.46 30.62L31.68 30.62L31.68 27.50L33.46 27.50L33.46 24.10Q33.46 22.87 34.06 21.85Q34.66 20.84 35.68 20.24Q36.69 19.64 37.93 19.64Q38.83 19.64 39.69 20Q40.54 20.36 41.22 21.11L38.98 23.32Q38.82 23.05 38.53 22.90Q38.23 22.76 37.93 22.76Q37.38 22.76 36.98 23.15Q36.58 23.54 36.58 24.10ZM57.07 33.09L57.07 42.50L53.95 42.50L53.95 33.86Q53.95 32.86 53.47 32.03Q52.98 31.20 52.16 30.72Q51.34 30.23 50.32 30.23Q49.33 30.23 48.51 30.72Q47.68 31.20 47.19 32.03Q46.69 32.86 46.69 33.86L46.69 42.50L43.57 42.50L43.57 27.50L46.69 27.50L46.69 29.09Q47.47 28.16 48.61 27.62Q49.75 27.08 51.07 27.08Q52.74 27.08 54.10 27.89Q55.47 28.70 56.27 30.07Q57.07 31.43 57.07 33.09Z"
        />
      </g>
    </svg>
  );
}

/** Custom emblem for Freelance: bold sculpted interactive cursor on Signal Emerald studio tile. */
function FreelanceMark({
  className,
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) {
  const gradId = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : 'Desarrollo web freelance'}
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#19a574" />
          <stop offset="100%" stopColor="#0a714e" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${gradId})`} />
      {/* Subtle geometric circle accent */}
      <circle cx="48" cy="14" r="20" fill="#ffffff" fillOpacity="0.08" />
      {/* Soft contact shadow under cursor */}
      <path
        d="M21 15.5l27 14.5-11.8 3.6-4.4 11.9L21 15.5z"
        transform="translate(0 2.5)"
        fill="#063b2a"
        fillOpacity="0.32"
      />
      {/* Bold sculpted web cursor */}
      <path
        d="M21 15.5l27 14.5-11.8 3.6-4.4 11.9L21 15.5z"
        fill="#ffffff"
        stroke="#ffffff"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Custom app icon for menu-r: bold minimalist 4-quadrant QR mark on warm terracotta tile. */
/** PEBa (Programa Educativo Barrial): the program's three color bars on a dark tile. */
function PebaMark({
  className,
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : 'PEBa, Municipalidad de General Pueyrredon'}
      className={className}
    >
      <rect width="64" height="64" fill="oklch(0.2 0.006 75)" />
      <rect x="15" y="18" width="34" height="6" rx="3" fill="oklch(0.67 0.13 180)" />
      <rect x="15" y="29" width="34" height="6" rx="3" fill="oklch(0.84 0.16 88)" />
      <rect x="15" y="40" width="34" height="6" rx="3" fill="oklch(0.64 0.21 352)" />
    </svg>
  );
}

function MenuRMark({
  className,
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) {
  const gradId = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : 'menu-r prototipo'}
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e86228" />
          <stop offset="100%" stopColor="#bc4110" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${gradId})`} />
      {/* 3 bold rounded QR finder rings */}
      <rect
        x="12.5"
        y="12.5"
        width="16"
        height="16"
        rx="4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.2"
      />
      <rect
        x="35.5"
        y="12.5"
        width="16"
        height="16"
        rx="4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.2"
      />
      <rect
        x="12.5"
        y="35.5"
        width="16"
        height="16"
        rx="4"
        fill="none"
        stroke="#ffffff"
        strokeWidth="4.2"
      />
      {/* Solid 4th quadrant action dot (table order) */}
      <circle cx="43.5" cy="43.5" r="8.5" fill="#ffffff" />
      <circle cx="43.5" cy="43.5" r="3.4" fill="#c54612" />
    </svg>
  );
}

/** Custom emblem for Gastronomía: bold white service cloche on warm amber-bronze tile. */
function GastronomiaMark({
  className,
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) {
  const gradId = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : 'Experiencia en gastronomía'}
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cf8220" />
          <stop offset="100%" stopColor="#99580e" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${gradId})`} />
      {/* Cloche handle */}
      <circle cx="32" cy="19.5" r="4" fill="#ffffff" />
      {/* Bold service cloche dome */}
      <path d="M13.5 41.5a18.5 18.5 0 0 1 37 0z" fill="#ffffff" />
      {/* Subtle carved specular arc */}
      <path
        d="M20.5 36a12.5 12.5 0 0 1 8-8.2"
        fill="none"
        stroke="#b56c16"
        strokeOpacity="0.45"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Solid serving tray */}
      <rect x="9.5" y="44.5" width="45" height="5.5" rx="2.75" fill="#ffffff" />
    </svg>
  );
}

/** Custom emblem for Autoformación: bold minimalist >_ terminal mark on deep slate tile. */
function AutoformacionMark({
  className,
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) {
  const gradId = useId();
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : 'Autoformación frontend'}
      className={className}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#263347" />
          <stop offset="100%" stopColor="#121823" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${gradId})`} />
      {/* Bold > chevron */}
      <path
        d="M15 21.5L28 32L15 42.5"
        fill="none"
        stroke="#ffffff"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bold emerald _ prompt cursor */}
      <rect x="33" y="38.5" width="16" height="5.5" rx="2.75" fill="#3cd093" />
    </svg>
  );
}

/** Signature dotfn brand emblem matching dotphin.vercel.app (small monochrome dot + Urbanist 600 fn). */
export function DotfnEmblem({
  size = 'thumb',
  framed = true,
  highlighted = false,
  decorative = false,
}: {
  size?: JourneyLogoSize;
  framed?: boolean;
  highlighted?: boolean;
  decorative?: boolean;
}) {
  if (size === 'stage') {
    return (
      <LogoItem variant="stage" className="p-0">
        <DotfnStudioMark className="h-full w-full" decorative={decorative} />
      </LogoItem>
    );
  }

  if (size === 'preview') {
    return (
      <PreviewLogoTile highlighted={highlighted}>
        <DotfnStudioMark className="h-full w-full" decorative={decorative} />
      </PreviewLogoTile>
    );
  }

  if (size === 'sm') {
    return (
      <SmallLogoTile framed={framed} highlighted={highlighted}>
        <DotfnStudioMark className="h-full w-full" decorative={decorative} />
      </SmallLogoTile>
    );
  }

  return (
    <LogoItem variant="badge" className="p-0">
      <DotfnStudioMark className="h-full w-full" decorative={decorative} />
    </LogoItem>
  );
}

function SmallLogoTile({
  framed,
  highlighted = false,
  children,
}: {
  framed: boolean;
  highlighted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-xs)] bg-[var(--logo-tile-bg)] transition-[border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
        framed &&
          (highlighted
            ? 'border border-[var(--accent-ink)]'
            : 'border border-[var(--border-strong)]'),
      )}
    >
      {children}
    </span>
  );
}

function PreviewLogoTile({
  highlighted = false,
  padded = false,
  children,
}: {
  highlighted?: boolean;
  padded?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] bg-[var(--logo-tile-bg)] shadow-[var(--shadow-float)]',
        padded && 'p-2',
        highlighted
          ? 'border border-[var(--accent-ink)]'
          : 'border border-[var(--border-strong)]',
      )}
    >
      {children}
    </span>
  );
}

export function JourneyLogoBadge({
  logoKey,
  size = 'sm',
  framed = true,
  highlighted = false,
  decorative = false,
}: {
  logoKey: JourneyLogoKey;
  size?: JourneyLogoSize;
  framed?: boolean;
  highlighted?: boolean;
  decorative?: boolean;
}) {
  const isSm = size === 'sm';
  const isThumb = size === 'thumb';
  const isPreview = size === 'preview';
  const variant = isThumb ? 'badge' : 'stage';
  const imgSizes = isSm ? '24px' : isThumb ? '32px' : isPreview ? '64px' : '88px';

  switch (logoKey) {
    case 'grupo-becon':
      // TODO(nicolas): reemplazar JPG de Grupo Becon por SVG o PNG 2x
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <span className="relative block h-full w-full overflow-hidden">
              <Image
                src="/assets/grupo-becon-logo.jpg"
                alt={decorative ? '' : 'Logo Grupo Becon Constructora'}
                aria-hidden={decorative ? 'true' : undefined}
                fill
                sizes={imgSizes}
                className="object-cover"
              />
            </span>
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted}>
            <span className="relative block h-full w-full overflow-hidden">
              <Image
                src="/assets/grupo-becon-logo.jpg"
                alt={decorative ? '' : 'Logo Grupo Becon Constructora'}
                aria-hidden={decorative ? 'true' : undefined}
                fill
                sizes={imgSizes}
                className="object-cover"
              />
            </span>
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <span className="relative block h-full w-full overflow-hidden rounded-[var(--radius-xs)]">
            <Image
              src="/assets/grupo-becon-logo.jpg"
              alt={decorative ? '' : 'Logo Grupo Becon Constructora'}
              aria-hidden={decorative ? 'true' : undefined}
              fill
              sizes={imgSizes}
              className="object-cover"
            />
          </span>
        </LogoItem>
      );

    case 'bondimdp':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <span className="relative block h-full w-full overflow-hidden">
              <Image
                src="/assets/bondimdp-icono.jpg"
                alt={decorative ? '' : 'Logo BondiMDP'}
                aria-hidden={decorative ? 'true' : undefined}
                fill
                sizes={imgSizes}
                className="object-cover"
              />
            </span>
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted}>
            <span className="relative block h-full w-full overflow-hidden">
              <Image
                src="/assets/bondimdp-icono.jpg"
                alt={decorative ? '' : 'Logo BondiMDP'}
                aria-hidden={decorative ? 'true' : undefined}
                fill
                sizes={imgSizes}
                className="object-cover"
              />
            </span>
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <span className="relative block h-full w-full overflow-hidden rounded-[var(--radius-xs)]">
            <Image
              src="/assets/bondimdp-icono.jpg"
              alt={decorative ? '' : 'Logo BondiMDP'}
              aria-hidden={decorative ? 'true' : undefined}
              fill
              sizes={imgSizes}
              className="object-cover"
            />
          </span>
        </LogoItem>
      );

    case 'productos-propios':
      return (
        <DotfnEmblem
          size={size}
          framed={framed}
          highlighted={highlighted}
          decorative={decorative}
        />
      );

    case 'menu-r':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <MenuRMark className="h-full w-full" decorative={decorative} />
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted}>
            <MenuRMark className="h-full w-full" decorative={decorative} />
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="p-0">
          <MenuRMark className="h-full w-full" decorative={decorative} />
        </LogoItem>
      );

    case 'peba':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <PebaMark className="h-full w-full" decorative={decorative} />
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted}>
            <PebaMark className="h-full w-full" decorative={decorative} />
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="p-0">
          <PebaMark className="h-full w-full" decorative={decorative} />
        </LogoItem>
      );

    case 'autoformacion':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <AutoformacionMark className="h-full w-full" decorative={decorative} />
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted}>
            <AutoformacionMark className="h-full w-full" decorative={decorative} />
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="p-0">
          <AutoformacionMark className="h-full w-full" decorative={decorative} />
        </LogoItem>
      );

    case 'freelance':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <FreelanceMark className="h-full w-full" decorative={decorative} />
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted}>
            <FreelanceMark className="h-full w-full" decorative={decorative} />
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="p-0">
          <FreelanceMark className="h-full w-full" decorative={decorative} />
        </LogoItem>
      );

    case 'gastronomia':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <GastronomiaMark className="h-full w-full" decorative={decorative} />
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted}>
            <GastronomiaMark className="h-full w-full" decorative={decorative} />
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="p-0">
          <GastronomiaMark className="h-full w-full" decorative={decorative} />
        </LogoItem>
      );

    case 'utn':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <UtnLogo className="h-5 w-auto" decorative={decorative} />
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted} padded>
            <UtnLogo className="h-full w-auto" decorative={decorative} />
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem
          variant={variant}
          className={cn('bg-[var(--logo-tile-bg)]', isThumb ? 'p-1' : 'p-4')}
        >
          <UtnLogo className="h-full w-auto" decorative={decorative} />
        </LogoItem>
      );

    case 'diseno-multimedial':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <FdaLogo
              accent={FDA_MULTIMEDIAL_ACCENT}
              accentDot="row2-3"
              label="UNLP · Facultad de Artes · Diseño Multimedial"
              className="h-5 w-5"
              decorative={decorative}
            />
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted} padded>
            <FdaLogo
              accent={FDA_MULTIMEDIAL_ACCENT}
              accentDot="row2-3"
              label="UNLP · Facultad de Artes · Diseño Multimedial"
              className="h-full w-full"
              decorative={decorative}
            />
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem
          variant={variant}
          className={cn('bg-[var(--logo-tile-bg)]', isThumb ? 'p-1' : 'p-3')}
        >
          <FdaLogo
            accent={FDA_MULTIMEDIAL_ACCENT}
            accentDot="row2-3"
            label="UNLP · Facultad de Artes · Diseño Multimedial"
            className="h-full w-full"
            decorative={decorative}
          />
        </LogoItem>
      );

    case 'artes-audiovisuales':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <FdaLogo
              accent={FDA_AUDIOVISUAL_ACCENT}
              accentDot="row2-1"
              label="UNLP · Facultad de Artes · Artes Audiovisuales"
              className="h-5 w-5"
              decorative={decorative}
            />
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted} padded>
            <FdaLogo
              accent={FDA_AUDIOVISUAL_ACCENT}
              accentDot="row2-1"
              label="UNLP · Facultad de Artes · Artes Audiovisuales"
              className="h-full w-full"
              decorative={decorative}
            />
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem
          variant={variant}
          className={cn('bg-[var(--logo-tile-bg)]', isThumb ? 'p-1' : 'p-3')}
        >
          <FdaLogo
            accent={FDA_AUDIOVISUAL_ACCENT}
            accentDot="row2-1"
            label="UNLP · Facultad de Artes · Artes Audiovisuales"
            className="h-full w-full"
            decorative={decorative}
          />
        </LogoItem>
      );

    case 'informatica':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed} highlighted={highlighted}>
            <span className="relative block h-5 w-5 overflow-hidden">
              <Image
                src="/assets/logo-facultada-de-informatica.svg"
                alt={decorative ? '' : 'Logo Facultad de Informática (UNLP)'}
                aria-hidden={decorative ? 'true' : undefined}
                fill
                sizes={imgSizes}
                className="object-contain"
              />
            </span>
          </SmallLogoTile>
        );
      }
      if (isPreview) {
        return (
          <PreviewLogoTile highlighted={highlighted} padded>
            <span className="relative block h-full w-full overflow-hidden">
              <Image
                src="/assets/logo-facultada-de-informatica.svg"
                alt={decorative ? '' : 'Logo Facultad de Informática (UNLP)'}
                aria-hidden={decorative ? 'true' : undefined}
                fill
                sizes={imgSizes}
                className="object-contain"
              />
            </span>
          </PreviewLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <span className="relative block h-full w-full overflow-hidden rounded-[var(--radius-xs)]">
            <Image
              src="/assets/logo-facultada-de-informatica.svg"
              alt={decorative ? '' : 'Logo Facultad de Informática (UNLP)'}
              aria-hidden={decorative ? 'true' : undefined}
              fill
              sizes={imgSizes}
              className="object-contain"
            />
          </span>
        </LogoItem>
      );
  }
}
