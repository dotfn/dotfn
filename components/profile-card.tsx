import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, FileText, FolderKanban, Globe, Mail, MapPin, User } from 'lucide-react';
import { getAchievements, getProfile } from '@/lib/content';
import { localizePath, type Locale } from '@/lib/i18n/config';
import { PUBLIC_LOCATION } from '@/lib/site';
import { Button } from '@/components/ui/button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';

const LINK_ICON = {
  in: LinkedInIcon,
  gh: GithubIcon,
  x: XIcon,
  pf: FolderKanban,
  em: Mail,
  cv: FileText,
} as const;

const CARD_COPY = {
  es: {
    siteLinks: [
      {
        href: '/about',
        label: 'Sobre mí',
        description: 'Trayectoria, formación en UTN y UNLP, y cómo trabajo',
        icon: User,
      },
      {
        href: '/proyectos',
        label: 'Todos los proyectos',
        description: '6 productos publicados con stack, decisiones y métricas',
        icon: FolderKanban,
      },
    ],
    region: 'Tarjeta de perfil',
    webPdf: '· Web y PDF',
    channels: 'Canales y enlaces',
    direct: 'Enlaces directos',
    explore: 'Explorar en dotfn.dev',
    onSite: 'En dotfn.dev',
    orgs: 'Organizaciones',
    featured: 'Proyecto destacado',
    bondi: '22,9k usuarios (90 días) · Transporte en vivo en Mar del Plata',
    summary: 'En resumen',
  },
  en: {
    siteLinks: [
      {
        href: '/about',
        label: 'About',
        description: 'Background, studies at UTN and UNLP, and how I work',
        icon: User,
      },
      {
        href: '/proyectos',
        label: 'All projects',
        description: '6 shipped products with stack, decisions and metrics',
        icon: FolderKanban,
      },
    ],
    region: 'Profile card',
    webPdf: '· Web and PDF',
    channels: 'Channels and links',
    direct: 'Direct links',
    explore: 'Explore dotfn.dev',
    onSite: 'On dotfn.dev',
    orgs: 'Organizations',
    featured: 'Featured project',
    bondi: '22.9k users (90 days) · Live transit in Mar del Plata',
    summary: 'In short',
  },
};

export function ProfileCard({
  headingLevel = 'h2',
  locale,
}: {
  headingLevel?: 'h1' | 'h2';
  locale: Locale;
}) {
  const Heading = headingLevel;
  const t = CARD_COPY[locale];
  const profileData = getProfile(locale);
  const achievementsData = getAchievements(locale);
  const SITE_LINKS = t.siteLinks;
  const cvLink = profileData.links.find((link) => link.icon === 'cv');
  const metaLinks = profileData.links.filter((link) => link.icon !== 'cv');

  return (
    <div className="flex flex-col gap-6" role="region" aria-label={t.region}>
      <section className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--surface-subtle)]">
            <Image
              src="/contact-profile.jpg"
              alt={profileData.name}
              width={96}
              height={96}
              priority
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1">
            <Heading className="text-2xl font-bold tracking-[-0.02em] text-[var(--ink-primary)]">
              {profileData.name}
            </Heading>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]">
              {profileData.username}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {profileData.bio}
            </p>
            {/* TODO(nicolas): confirmar ciudad pública */}
            <p className="mt-3 inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <MapPin size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>{PUBLIC_LOCATION}</span>
            </p>
          </div>
        </div>

        {cvLink ? (
          <div className="mt-6">
            <Button href={localizePath(cvLink.url, locale)} variant="primary" size="lg" className="w-full">
              <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{cvLink.label}</span>
              <span className="font-[family-name:var(--font-mono)] text-xs">
                {t.webPdf}
              </span>
            </Button>
          </div>
        ) : null}
      </section>

      <section aria-label={t.channels}>
        <h2 className="mb-3 px-1 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          {t.direct}
        </h2>
        <ul className="grouped-list">
          {metaLinks.map((link) => {
            const Icon =
              link.icon in LINK_ICON ? LINK_ICON[link.icon as keyof typeof LINK_ICON] : Globe;
            const isInternal = link.url.startsWith('/');
            const external = !link.url.startsWith('mailto:') && !isInternal;
            const rowClasses =
              'flex min-h-14 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-micro)] hover:bg-[var(--surface-subtle)]';

            const content = (
              <>
                <span className="flex min-w-0 items-center gap-3">
                  <Icon
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[var(--ink-secondary)]"
                    aria-hidden="true"
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-semibold text-[var(--ink-primary)]">
                      {link.label}
                    </span>
                    <span className="truncate text-xs text-[var(--ink-muted)]">
                      {link.description}
                    </span>
                  </span>
                </span>
                {isInternal ? (
                  <ArrowRight
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                )}
              </>
            );

            return (
              <li key={link.label} className="grouped-row">
                {isInternal ? (
                  <Link href={localizePath(link.url, locale)} className={rowClasses}>
                    {content}
                  </Link>
                ) : (
                  <a
                    href={link.url}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className={rowClasses}
                  >
                    {content}
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label={t.explore}>
        <h2 className="mb-3 px-1 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          {t.onSite}
        </h2>
        <ul className="grouped-list">
          {SITE_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.href} className="grouped-row">
                <Link
                  href={localizePath(item.href, locale)}
                  className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-micro)] hover:bg-[var(--surface-subtle)]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Icon
                      size={16}
                      strokeWidth={1.75}
                      className="shrink-0 text-[var(--ink-secondary)]"
                      aria-hidden="true"
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {item.label}
                      </span>
                      <span className="truncate text-xs text-[var(--ink-muted)]">
                        {item.description}
                      </span>
                    </span>
                  </span>
                  <ArrowRight
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {achievementsData.organizations.length > 0 ? (
        <section aria-label={t.orgs}>
          <h2 className="mb-3 px-1 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            {t.featured}
          </h2>
          <ul className="grouped-list">
            {achievementsData.organizations.map((org) => (
              <li key={org.label} className="grouped-row">
                <Link
                  href={localizePath('/proyectos/bondimdp', locale)}
                  className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-micro)] hover:bg-[var(--surface-subtle)]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Image
                      src="/assets/bondimdp-icono.jpg"
                      alt=""
                      width={36}
                      height={36}
                      className="h-9 w-9 shrink-0 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] object-cover"
                    />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        BondiMDP
                      </span>
                      <span className="truncate text-xs text-[var(--ink-muted)]">
                        {t.bondi}
                      </span>
                    </span>
                  </span>
                  <ArrowRight
                    size={16}
                    strokeWidth={1.75}
                    className="shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {achievementsData.achievements.length > 0 ? (
        <section aria-label="Highlights">
          <h2 className="mb-3 px-1 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            {t.summary}
          </h2>
          <ul className="grouped-list">
            {achievementsData.achievements.map((achievement) => {
              const [title, description] = achievement.label.includes(': ')
                ? achievement.label.split(/:\s(.+)/)
                : [achievement.label, ''];
              return (
                <li key={achievement.label} className="grouped-row px-4 py-3">
                  <p className="text-sm font-medium text-[var(--ink-primary)]">{title}</p>
                  {description ? (
                    <p className="mt-1 text-xs text-[var(--ink-muted)]">{description}</p>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <p className="text-center font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
        {profileData.footer}
      </p>
    </div>
  );
}
