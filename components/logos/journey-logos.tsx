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

/** Exact UTN emblem recovered from Astro src/components/icons/UtnLogo.astro (theme-aware via currentColor). */
export function UtnLogo({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 595.3 930"
      role="img"
      aria-label="Universidad Tecnológica Nacional"
      className={cn('text-[var(--ink-primary)]', className)}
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

/** Exact UNLP Facultad de Artes emblem recovered from Astro src/components/icons/FdaLogo.astro. */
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
      className={cn('text-[var(--ink-primary)]', className)}
    >
      {FDA_DOTS.map((d) => (
        <circle
          key={d.id}
          cx={d.cx}
          cy={d.cy}
          r="15"
          fill={d.id === accentDot ? accent : 'var(--ink-muted)'}
          fillOpacity={d.id === accentDot ? 1 : 0.45}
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

/** Signature ●fn brand emblem used for Productos propios in Trayectoria. */
export function DotfnEmblem({ size = 'stage' }: { size?: 'stage' | 'thumb' }) {
  if (size === 'thumb') {
    return (
      <LogoItem
        variant="badge"
        className="border-[var(--accent-border)] bg-[var(--accent-soft)] p-0 font-[family-name:var(--font-display)] text-xs font-extrabold tracking-[-0.04em] text-[var(--ink-primary)]"
      >
        <span aria-label="dotfn" className="inline-flex items-center justify-center gap-1">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--accent-fill)]"
            aria-hidden="true"
          />
          fn
        </span>
      </LogoItem>
    );
  }

  return (
    <LogoItem
      variant="stage"
      className="flex-col border-[var(--accent-border)] bg-[var(--surface-canvas)] p-0"
    >
      <span
        aria-label="dotfn · Productos propios"
        className="flex flex-col items-center justify-center"
      >
        <span className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-[-0.04em] text-[var(--ink-primary)]">
          <span
            className="inline-block h-3.5 w-3.5 rounded-full bg-[var(--accent-fill)]"
            aria-hidden="true"
          />
          <span>fn</span>
        </span>
        <span className="mt-2 font-[family-name:var(--font-mono)] text-xs uppercase tracking-[0.08em] text-[var(--accent-ink)]">
          dotfn
        </span>
      </span>
    </LogoItem>
  );
}

export function JourneyLogoBadge({
  logoKey,
  size = 'stage',
}: {
  logoKey: JourneyLogoKey;
  size?: 'stage' | 'thumb';
}) {
  const isThumb = size === 'thumb';
  const variant = isThumb ? 'badge' : 'stage';

  switch (logoKey) {
    case 'grupo-becon':
      return (
        <LogoItem variant={variant} className="relative bg-[#7a0909] p-0">
          <Image
            src="/assets/grupo-becon-logo.jpg"
            alt="Logo Grupo Becon Constructora"
            fill
            sizes={isThumb ? '32px' : '96px'}
            className={cn('object-cover', isThumb ? 'scale-125' : 'scale-115')}
          />
        </LogoItem>
      );

    case 'bondimdp':
      return (
        <LogoItem variant={variant} className="relative bg-[var(--surface-subtle)] p-0">
          <Image
            src="/assets/bondimdp-icono.jpg"
            alt="Logo BondiMDP"
            fill
            sizes={isThumb ? '32px' : '96px'}
            className="object-cover"
          />
        </LogoItem>
      );

    case 'productos-propios':
      return <DotfnEmblem size={size} />;

    case 'utn':
      return (
        <LogoItem
          variant={variant}
          className={cn('bg-[var(--surface-canvas)]', !isThumb && 'p-4')}
        >
          <UtnLogo className="h-full w-auto" />
        </LogoItem>
      );

    case 'diseno-multimedial':
      return (
        <LogoItem variant={variant} className="bg-[var(--surface-canvas)]">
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
        <LogoItem variant={variant} className="bg-[var(--surface-canvas)]">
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
        <LogoItem variant={variant} className="relative rounded-full bg-[#ffffff] p-1">
          <Image
            src="/assets/logo-facultada-de-informatica.svg"
            alt="Logo Facultad de Informática (UNLP)"
            fill
            sizes={isThumb ? '32px' : '96px'}
            className="object-contain"
          />
        </LogoItem>
      );
  }
}
