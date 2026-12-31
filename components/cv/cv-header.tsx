import { Globe, Mail, MapPin } from 'lucide-react';
import type { CvData } from '@/lib/content';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { LocaleSwitch } from '@/components/ui/locale-switch';

export function CVHeader({ cv: cvData }: { cv: CvData }) {
  return (
    <header className="border-b border-[var(--hairline)] pb-8 lg:pb-10">
      {/* Mobile only: the toolbar has no room for the language switch under 640px */}
      <div className="no-print -mt-1 mb-4 flex justify-end sm:hidden">
        <LocaleSwitch id="cv-mobile" />
      </div>

      <div className="cv-header-grid grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
        <div className="lg:col-span-7">
          <h1 className="text-balance text-[clamp(2.25rem,4.2vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-[var(--ink-primary)]">
            {cvData.name}
          </h1>
          <p className="mt-3 text-pretty text-base font-medium leading-[1.45] text-[var(--ink-secondary)] sm:text-lg">
            {cvData.title}
          </p>
          <div className="cv-accent-rule mt-5 h-1 w-12 rounded-full bg-[var(--accent-fill)]" />
        </div>

        <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] sm:grid-cols-2 lg:col-span-5 lg:justify-self-end">
          <li className="inline-flex min-h-9 pointer-coarse:min-h-11 items-center gap-2 lg:min-h-7">
            <MapPin size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
            <span>{cvData.location}</span>
          </li>
          <li className="inline-flex items-center gap-2">
            <Mail size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
            <a
              href={`mailto:${cvData.email}`}
              className="inline-flex min-h-9 pointer-coarse:min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
            >
              {cvData.email}
            </a>
          </li>
          <li className="inline-flex items-center gap-2">
            <LinkedInIcon size={14} aria-hidden="true" className="shrink-0" />
            <a
              href={cvData.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 pointer-coarse:min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
            >
              linkedin.com/in/dotfn
            </a>
          </li>
          <li className="inline-flex items-center gap-2">
            <GithubIcon size={14} aria-hidden="true" className="shrink-0" />
            <a
              href={cvData.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 pointer-coarse:min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
            >
              github.com/dotfn
            </a>
          </li>
          <li className="inline-flex items-center gap-2">
            <XIcon size={14} aria-hidden="true" className="shrink-0" />
            <a
              href={cvData.x}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 pointer-coarse:min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
            >
              x.com/dotfn_
            </a>
          </li>
          <li className="inline-flex items-center gap-2">
            <Globe size={14} strokeWidth={1.75} aria-hidden="true" className="shrink-0" />
            <a
              href={cvData.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 pointer-coarse:min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
            >
              {cvData.website.replace(/^https?:\/\//, '')}
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
}
