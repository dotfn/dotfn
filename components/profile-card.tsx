import Image from 'next/image';
import { ArrowUpRight, FileText, Globe, Mail, MapPin } from 'lucide-react';
import profileData from '@/data/profile.json';
import achievementsData from '@/data/achievements.json';
import { Button } from '@/components/ui/button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';

const LINK_ICON = {
  in: LinkedInIcon,
  gh: GithubIcon,
  x: XIcon,
  pf: Globe,
  em: Mail,
  cv: FileText,
} as const;

export function ProfileCard({ headingLevel = 'h2' }: { headingLevel?: 'h1' | 'h2' }) {
  const Heading = headingLevel;
  const cvLink = profileData.links.find((link) => link.icon === 'cv');
  const metaLinks = profileData.links.filter((link) => link.icon !== 'cv');

  return (
    <div className="flex flex-col gap-6" role="region" aria-label="Tarjeta de perfil">
      <section className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6">
        <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-5">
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
            <Heading className="text-2xl font-extrabold tracking-[-0.02em] text-[var(--ink-primary)]">
              {profileData.name}
            </Heading>
            <p className="mt-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]">
              {profileData.username}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {profileData.bio}
            </p>
            <p className="mt-3 inline-flex items-center gap-2 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-muted)]">
              <MapPin size={14} aria-hidden="true" />
              <span>Buenos Aires, Argentina</span>
            </p>
          </div>
        </div>

        {cvLink ? (
          <div className="mt-6">
            <Button href={cvLink.url} variant="primary" size="lg" className="w-full">
              <FileText size={16} aria-hidden="true" />
              <span>{cvLink.label}</span>
              <span className="font-[family-name:var(--font-mono)] text-xs">
                · Web &amp; PDF
              </span>
            </Button>
          </div>
        ) : null}
      </section>

      <section aria-label="Canales y enlaces">
        <h2 className="mb-3 px-1 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
          Enlaces directos
        </h2>
        <ul className="grouped-list">
          {metaLinks.map((link) => {
            const Icon =
              link.icon in LINK_ICON ? LINK_ICON[link.icon as keyof typeof LINK_ICON] : Globe;
            const external = !link.url.startsWith('mailto:') && !link.url.startsWith('/');
            return (
              <li key={link.label} className="grouped-row">
                <a
                  href={link.url}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-fast)] hover:bg-[var(--surface-subtle)]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] text-[var(--ink-primary)]">
                      <Icon size={16} aria-hidden="true" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {link.label}
                      </span>
                      <span className="truncate text-xs text-[var(--ink-muted)]">
                        {link.description}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      {achievementsData.organizations.length > 0 ? (
        <section aria-label="Organizaciones">
          <h2 className="mb-3 px-1 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            Proyectos destacados
          </h2>
          <ul className="grouped-list">
            {achievementsData.organizations.map((org) => (
              <li key={org.label} className="grouped-row">
                <a
                  href={org.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-14 items-center justify-between gap-4 px-4 py-3 no-underline transition-colors duration-[var(--dur-fast)] hover:bg-[var(--surface-subtle)]"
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
                      <span className="truncate text-xs text-[var(--ink-muted)]">{org.label}</span>
                    </span>
                  </span>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {achievementsData.achievements.length > 0 ? (
        <section aria-label="Highlights">
          <h2 className="mb-3 px-1 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--ink-muted)]">
            En resumen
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
