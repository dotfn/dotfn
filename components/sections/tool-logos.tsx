import { TOOL_LOGOS, type ToolLogo } from '@/data/tool-logos';
import { LogoItem } from '@/components/ui/logo-item';

function ToolLogoItem({ tool }: { tool: ToolLogo }) {
  return (
    <LogoItem
      variant="marquee"
      label={tool.name}
      brandColor={tool.brandColor}
      monochromeBrand={tool.monochromeBrand}
    >
      <svg
        viewBox="0 0 24 24"
        width={20}
        height={20}
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        className="h-5 w-5"
      >
        <path d={tool.path} />
      </svg>
    </LogoItem>
  );
}

export function ToolLogos() {
  return (
    <section
      aria-label="Stack en producción"
      className="border-y border-[var(--hairline)] bg-[var(--surface-canvas)] py-6"
    >
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-12">
        <div className="mb-4 flex items-center justify-between gap-4">
          <span className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Stack en producción
          </span>
          <span className="hidden tabular-nums font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] sm:inline">
            {TOOL_LOGOS.length} herramientas
          </span>
        </div>

        <div className="tool-marquee-wrap group/marquee relative overflow-hidden">
          <div className="tool-marquee-track flex w-max group-hover/marquee:[animation-play-state:paused]">
            <ul className="tool-marquee-static flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10">
              {TOOL_LOGOS.map((tool) => (
                <ToolLogoItem key={tool.name} tool={tool} />
              ))}
            </ul>
            <ul
              aria-hidden="true"
              className="tool-marquee-dup flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10"
            >
              {TOOL_LOGOS.map((tool) => (
                <ToolLogoItem key={`${tool.name}-dup`} tool={tool} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
