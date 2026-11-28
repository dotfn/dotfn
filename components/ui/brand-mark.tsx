import { cn } from '@/lib/cn';

export type BrandMarkSize = 'sm' | 'md' | 'lg' | 'display';

export interface BrandMarkProps {
  size?: BrandMarkSize;
  className?: string;
  decorative?: boolean;
}

/**
 * Font size per context. Dot and gap are em-based, so every size keeps the
 * exact dotphin.vercel.app proportions (footer "Built by ● fn": 15px text,
 * 8px dot, 4px gap -> dot 0.533em, gap 0.267em, no tracking).
 */
const SIZE_CLASSES: Record<BrandMarkSize, string> = {
  sm: 'text-[15px]',
  md: 'text-[18px]',
  lg: 'text-[28px]',
  display: 'text-[clamp(96px,16vw,208px)]',
};

/**
 * Official dotfn wordmark matching dotphin.vercel.app:
 * 8px dot per 15px of text (0.533em), 4px gap (0.267em), lowercase "fn" in
 * Urbanist 600 with no tracking, dot vertically centered on the line box.
 */
export function BrandMark({ size = 'md', className, decorative = false }: BrandMarkProps) {
  return (
    <span
      aria-hidden={decorative ? 'true' : undefined}
      className={cn(
        'inline-flex items-center gap-[0.2667em] font-[family-name:var(--font-sans)] font-semibold leading-none tracking-normal text-current',
        SIZE_CLASSES[size],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-block size-[0.5333em] shrink-0 rounded-full bg-current"
      />
      <span>fn</span>
    </span>
  );
}
