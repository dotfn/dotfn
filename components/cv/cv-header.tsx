import { Globe, Mail, MapPin } from 'lucide-react';
import type { CvData } from '@/lib/content';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';
import { LocaleSwitch } from '@/components/ui/locale-switch';

export function CVHeader({ cv: cvData }: { cv: CvData }) {
  return (
    <header className="border-b border-[var(--hairline)] pb-6">
      {/* Mobile only: the toolbar has no room for the language switch under 640px */}
      <div className="no-print -mt-2 mb-2 flex justify-end sm:hidden">
        <LocaleSwitch id="cv-mobile" />
      </div>
      <h1 className="text-[clamp(1.85rem,3.5vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
        {cvData.name}
      </h1>
      <p className="mt-2 text-base font-medium text-[var(--ink-secondary)]">{cvData.title}</p>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
        <li className="inline-flex min-h-11 items-center gap-2 lg:min-h-7">
          <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>{cvData.location}</span>
        </li>
        <li className="inline-flex items-center gap-2">
          <Mail size={14} strokeWidth={1.75} aria-hidden="true" />
          <a
            href={`mailto:${cvData.email}`}
            className="inline-flex min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
          >
            {cvData.email}
          </a>
        </li>
        <li className="inline-flex items-center gap-2">
          <LinkedInIcon size={14} aria-hidden="true" />
          <a
            href={cvData.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
          >
            linkedin.com/in/dotfn
          </a>
        </li>
        <li className="inline-flex items-center gap-2">
          <GithubIcon size={14} aria-hidden="true" />
          <a
            href={cvData.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
          >
            github.com/dotfn
          </a>
        </li>
        <li className="inline-flex items-center gap-2">
          <XIcon size={14} aria-hidden="true" />
          <a
            href={cvData.x}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
          >
            x.com/dotfn_
          </a>
        </li>
        <li className="inline-flex items-center gap-2">
          <Globe size={14} strokeWidth={1.75} aria-hidden="true" />
          <a
            href={cvData.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--accent-ink)] hover:decoration-[var(--accent-ink)] lg:min-h-7"
          >
            {cvData.website.replace(/^https?:\/\//, '')}
          </a>
        </li>
      </ul>

      <div className="cv-accent-rule mt-6 h-1 w-12 rounded-full bg-[var(--accent-fill)]" />
    </header>
  );
}
