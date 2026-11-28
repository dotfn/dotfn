import Link from 'next/link';

const FOOTER_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/cv', label: 'CV' },
  { href: '/links', label: 'Links' },
  { href: '/contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy' },
];

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-[var(--hairline)] bg-[var(--surface-canvas)]">
      <div className="mx-auto flex max-w-[1160px] flex-col items-start justify-between gap-4 px-4 py-6 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)] sm:flex-row sm:items-center sm:px-6 lg:px-12">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full bg-[var(--accent-fill)]"
            aria-hidden="true"
          />
          <span>Nicolás Jiménez © {new Date().getFullYear()} · Argentina</span>
        </span>

        <nav
          aria-label="Enlaces del sitio y legales"
          className="flex flex-wrap items-center gap-2"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-xs)] px-2 text-[var(--ink-secondary)] no-underline transition-colors duration-[var(--dur-fast)] hover:text-[var(--accent-ink)] lg:min-h-8 lg:min-w-0"
            >
              {link.label}
            </Link>
          ))}
          <a
            href="/llms.txt"
            className="inline-flex min-h-11 items-center rounded-[var(--radius-xs)] px-2 text-[var(--ink-secondary)] no-underline transition-colors duration-[var(--dur-fast)] hover:text-[var(--accent-ink)] lg:min-h-8"
          >
            llms.txt
          </a>
        </nav>
      </div>
    </footer>
  );
}
