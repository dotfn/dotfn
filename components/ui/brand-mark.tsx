import { cn } from '@/lib/cn';

export type BrandMarkSize = 'sm' | 'md' | 'lg';

export interface BrandMarkProps {
  size?: BrandMarkSize;
  className?: string;
  decorative?: boolean;
}

const SIZE_CLASSES: Record<BrandMarkSize, { root: string; dot: string }> = {
  sm: {
    root: 'gap-1 text-sm',
    dot: 'h-[7px] w-[7px]',
  },
  md: {
    root: 'gap-1 text-[17px]',
    dot: 'h-2 w-2',
  },
  lg: {
    root: 'gap-2 text-[28px]',
    dot: 'h-3.5 w-3.5',
  },
};

/**
 * Official dotfn wordmark matching dotphin.vercel.app:
 * small monochrome dot + lowercase "fn" in Urbanist 600, vertically centered.
 */
export function BrandMark({ size = 'md', className, decorative = false }: BrandMarkProps) {
  const styles = SIZE_CLASSES[size];

  return (
    <span
      aria-hidden={decorative ? 'true' : undefined}
      className={cn(
        'inline-flex items-center font-[family-name:var(--font-sans)] font-semibold leading-none tracking-[-0.01em] text-current',
        styles.root,
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('inline-block shrink-0 rounded-full bg-current', styles.dot)}
      />
      <span>fn</span>
    </span>
  );
}
