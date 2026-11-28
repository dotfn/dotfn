import Image from 'next/image';
import { cn } from '@/lib/cn';
import { LogoItem } from '@/components/ui/logo-item';

export type JourneyLogoKey =
  | 'grupo-becon'
  | 'bondimdp'
  | 'productos-propios'
  | 'utn'
  | 'diseno-multimedial'
  | 'artes-audiovisuales'
  | 'informatica';

/** Fixed dark charcoal ink calibrated for --logo-tile-bg (oklch(0.99 0.004 82)) in both themes. */
const TILE_INK = 'oklch(0.200 0.012 75)';
const TILE_INACTIVE_DOT = 'oklch(0.42 0.012 75)';
const TILE_EMERALD = 'oklch(0.510 0.135 158)';

/** Exact UTN emblem rendered with fixed high-contrast dark ink on the warm-white logo tile. */
export function UtnLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 595.3 930"
      role="img"
      aria-label="Universidad Tecnológica Nacional"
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
}: {
  accent: string;
  accentDot: 'row2-1' | 'row2-3';
  label?: string;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 240 240"
      role="img"
      aria-label={label}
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
        fontFamily="var(--font-display), Arial, sans-serif"
        fontSize="46"
        fontWeight="800"
        fill="currentColor"
      >
        FDA
      </text>
    </svg>
  );
}

/** Signature dotfn brand emblem rendered on the warm-white logo tile with fixed dark charcoal + emerald. */
export function DotfnEmblem({ size = 'thumb' }: { size?: 'stage' | 'thumb' }) {
  if (size === 'stage') {
    return (
      <LogoItem variant="stage" className="flex-col bg-[var(--logo-tile-bg)] p-3">
        <span
          aria-label="dotfn · Productos propios"
          className="flex flex-col items-center justify-center"
        >
          <span
            className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-[-0.04em]"
            style={{ color: TILE_INK }}
          >
            <span
              className="inline-block h-3 w-3 rounded-full"
              style={{ backgroundColor: TILE_EMERALD }}
              aria-hidden="true"
            />
            <span>fn</span>
          </span>
          <span
            className="mt-2 font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.08em]"
            style={{ color: TILE_EMERALD }}
          >
            dotfn
          </span>
        </span>
      </LogoItem>
    );
  }

  return (
    <LogoItem
      variant="badge"
      className="font-[family-name:var(--font-display)] text-xs font-extrabold tracking-[-0.04em]"
    >
      <span
        aria-label="dotfn"
        className="inline-flex items-center justify-center gap-1"
        style={{ color: TILE_INK }}
      >
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{ backgroundColor: TILE_EMERALD }}
          aria-hidden="true"
        />
        <span>fn</span>
      </span>
    </LogoItem>
  );
}

export function JourneyLogoBadge({
  logoKey,
  size = 'thumb',
}: {
  logoKey: JourneyLogoKey;
  size?: 'stage' | 'thumb';
}) {
  const isThumb = size === 'thumb';
  const variant = isThumb ? 'badge' : 'stage';

  switch (logoKey) {
    case 'grupo-becon':
      // TODO(nicolas): reemplazar JPG de Grupo Becon por SVG o PNG 2x
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <span className="relative block h-full w-full overflow-hidden rounded-[var(--radius-xs)]">
            <Image
              src="/assets/grupo-becon-logo.jpg"
              alt="Logo Grupo Becon Constructora"
              fill
              sizes={isThumb ? '32px' : '88px'}
              className="object-cover"
            />
          </span>
        </LogoItem>
      );

    case 'bondimdp':
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <span className="relative block h-full w-full overflow-hidden rounded-[var(--radius-xs)]">
            <Image
              src="/assets/bondimdp-icono.jpg"
              alt="Logo BondiMDP"
              fill
              sizes={isThumb ? '32px' : '88px'}
              className="object-cover"
            />
          </span>
        </LogoItem>
      );

    case 'productos-propios':
      return <DotfnEmblem size={size} />;

    case 'utn':
      return (
        <LogoItem
          variant={variant}
          className={cn('bg-[var(--logo-tile-bg)]', isThumb ? 'p-1' : 'p-4')}
        >
          <UtnLogo className="h-full w-auto" />
        </LogoItem>
      );

    case 'diseno-multimedial':
      return (
        <LogoItem
          variant={variant}
          className={cn('bg-[var(--logo-tile-bg)]', isThumb ? 'p-1' : 'p-3')}
        >
          <FdaLogo
            accent="#8e3aad"
            accentDot="row2-3"
            label="UNLP · Facultad de Artes · Diseño Multimedial"
            className="h-full w-full"
          />
        </LogoItem>
      );

    case 'artes-audiovisuales':
      return (
        <LogoItem
          variant={variant}
          className={cn('bg-[var(--logo-tile-bg)]', isThumb ? 'p-1' : 'p-3')}
        >
          <FdaLogo
            accent="#c62828"
            accentDot="row2-1"
            label="UNLP · Facultad de Artes · Artes Audiovisuales"
            className="h-full w-full"
          />
        </LogoItem>
      );

    case 'informatica':
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <span className="relative block h-full w-full overflow-hidden rounded-[var(--radius-xs)]">
            <Image
              src="/assets/logo-facultada-de-informatica.svg"
              alt="Logo Facultad de Informática (UNLP)"
              fill
              sizes={isThumb ? '32px' : '88px'}
              className="object-contain"
            />
          </span>
        </LogoItem>
      );
  }
}
