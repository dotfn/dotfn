import Image from 'next/image';
import { Code2, Globe, QrCode, UtensilsCrossed } from 'lucide-react';
import { cn } from '@/lib/cn';
import { LogoItem } from '@/components/ui/logo-item';

export type JourneyLogoKey =
  | 'grupo-becon'
  | 'bondimdp'
  | 'productos-propios'
  | 'menu-r'
  | 'autoformacion'
  | 'freelance'
  | 'gastronomia'
  | 'utn'
  | 'diseno-multimedial'
  | 'artes-audiovisuales'
  | 'informatica';

export type JourneyLogoSize = 'sm' | 'thumb' | 'stage';

/** Fixed dark charcoal ink calibrated for --logo-tile-bg (oklch(0.99 0.004 82)) in both themes. */
const TILE_INK = 'oklch(0.200 0.012 75)';
const TILE_INACTIVE_DOT = 'oklch(0.42 0.012 75)';
const TILE_EMERALD = 'oklch(0.510 0.135 158)';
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

/** Signature dotfn brand emblem matching dotphin.vercel.app (small monochrome dot + Urbanist 600 fn). */
export function DotfnEmblem({
  size = 'thumb',
  framed = true,
  decorative = false,
}: {
  size?: JourneyLogoSize;
  framed?: boolean;
  decorative?: boolean;
}) {
  if (size === 'stage') {
    return (
      <LogoItem variant="stage" className="flex-col bg-[var(--logo-tile-bg)] p-3">
        <span
          aria-hidden={decorative ? 'true' : undefined}
          aria-label={decorative ? undefined : 'dotfn · Productos propios'}
          className="flex flex-col items-center justify-center"
        >
          <span
            className="inline-flex items-center gap-2 font-[family-name:var(--font-sans)] text-3xl font-semibold tracking-[-0.01em]"
            style={{ color: TILE_INK }}
          >
            <span
              className="inline-block h-3.5 w-3.5 rounded-full"
              style={{ backgroundColor: TILE_INK }}
              aria-hidden="true"
            />
            <span>fn</span>
          </span>
          <span
            className="mt-2 font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.08em]"
            style={{ color: TILE_INK }}
          >
            dotfn
          </span>
        </span>
      </LogoItem>
    );
  }

  if (size === 'sm') {
    return (
      <span
        className={cn(
          'inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-xs)] bg-[var(--logo-tile-bg)]',
          framed && 'border border-[var(--border-subtle)]',
        )}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          role={decorative ? undefined : 'img'}
          aria-hidden={decorative ? 'true' : undefined}
          aria-label={decorative ? undefined : 'dotfn'}
          className="h-6 w-6"
        >
          <circle cx="5.5" cy="12.5" r="2.2" fill={TILE_INK} />
          <text
            x="9.5"
            y="16"
            fontFamily="var(--font-sans), ui-sans-serif, system-ui, sans-serif"
            fontSize="11"
            fontWeight="600"
            letterSpacing="-0.2"
            fill={TILE_INK}
          >
            fn
          </text>
        </svg>
      </span>
    );
  }

  return (
    <LogoItem
      variant="badge"
      className="font-[family-name:var(--font-sans)] text-xs font-semibold tracking-[-0.01em]"
    >
      <span
        aria-hidden={decorative ? 'true' : undefined}
        aria-label={decorative ? undefined : 'dotfn'}
        className="inline-flex items-center justify-center gap-1"
        style={{ color: TILE_INK }}
      >
        <span
          className="inline-block h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: TILE_INK }}
          aria-hidden="true"
        />
        <span>fn</span>
      </span>
    </LogoItem>
  );
}

function SmallLogoTile({
  framed,
  children,
}: {
  framed: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-xs)] bg-[var(--logo-tile-bg)]',
        framed && 'border border-[var(--border-subtle)]',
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
  decorative = false,
}: {
  logoKey: JourneyLogoKey;
  size?: JourneyLogoSize;
  framed?: boolean;
  decorative?: boolean;
}) {
  const isSm = size === 'sm';
  const isThumb = size === 'thumb';
  const variant = isThumb ? 'badge' : 'stage';
  const imgSizes = isSm ? '24px' : isThumb ? '32px' : '88px';

  switch (logoKey) {
    case 'grupo-becon':
      // TODO(nicolas): reemplazar JPG de Grupo Becon por SVG o PNG 2x
      if (isSm) {
        return (
          <SmallLogoTile framed={framed}>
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
          <SmallLogoTile framed={framed}>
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
      return <DotfnEmblem size={size} framed={framed} decorative={decorative} />;

    case 'menu-r':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed}>
            <QrCode
              size={14}
              strokeWidth={1.75}
              aria-hidden="true"
              style={{ color: TILE_EMERALD }}
            />
          </SmallLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <QrCode
            size={isThumb ? 16 : 20}
            strokeWidth={1.75}
            aria-hidden={decorative ? 'true' : undefined}
            aria-label={decorative ? undefined : 'menu-r prototipo'}
            style={{ color: TILE_EMERALD }}
          />
        </LogoItem>
      );

    case 'autoformacion':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed}>
            <Code2
              size={14}
              strokeWidth={1.75}
              aria-hidden="true"
              style={{ color: TILE_INK }}
            />
          </SmallLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <Code2
            size={isThumb ? 16 : 20}
            strokeWidth={1.75}
            aria-hidden={decorative ? 'true' : undefined}
            aria-label={decorative ? undefined : 'Autoformación frontend'}
            style={{ color: TILE_INK }}
          />
        </LogoItem>
      );

    case 'freelance':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed}>
            <Globe
              size={14}
              strokeWidth={1.75}
              aria-hidden="true"
              style={{ color: TILE_INK }}
            />
          </SmallLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <Globe
            size={isThumb ? 16 : 20}
            strokeWidth={1.75}
            aria-hidden={decorative ? 'true' : undefined}
            aria-label={decorative ? undefined : 'Desarrollo web freelance'}
            style={{ color: TILE_INK }}
          />
        </LogoItem>
      );

    case 'gastronomia':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed}>
            <UtensilsCrossed
              size={14}
              strokeWidth={1.75}
              aria-hidden="true"
              style={{ color: TILE_INACTIVE_DOT }}
            />
          </SmallLogoTile>
        );
      }
      return (
        <LogoItem variant={variant} className="bg-[var(--logo-tile-bg)] p-1">
          <UtensilsCrossed
            size={isThumb ? 16 : 20}
            strokeWidth={1.75}
            aria-hidden={decorative ? 'true' : undefined}
            aria-label={decorative ? undefined : 'Experiencia en gastronomía'}
            style={{ color: TILE_INACTIVE_DOT }}
          />
        </LogoItem>
      );

    case 'utn':
      if (isSm) {
        return (
          <SmallLogoTile framed={framed}>
            <UtnLogo className="h-5 w-auto" decorative={decorative} />
          </SmallLogoTile>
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
          <SmallLogoTile framed={framed}>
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
          <SmallLogoTile framed={framed}>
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
          <SmallLogoTile framed={framed}>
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
