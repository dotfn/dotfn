import { FileText, Globe, Mail, MapPin, Trophy } from 'lucide-react';
import profileData from '@/data/profile.json';
import achievementsData from '@/data/achievements.json';
import { Button } from '@/components/button';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';

const ACHIEVEMENT_ICON: Record<string, string> = {
  'Shipper: lanza productos a producción': '/assets/achievement-rocket-shipper.jpg',
  'Diseño + Código: puente entre UX/UI y desarrollo': '/assets/achievement-design-code-bridge.jpg',
  'Bug Hunter: encuentra y aplasta bugs': '/assets/achievement-samurai-scripter.jpg',
  'Night Owl: commits después de medianoche': '/assets/achievement-orca-optimizer.jpg',
};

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
    <div className="profile-card" role="region" aria-label="Tarjeta de perfil">
      <div className="avatar-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/contact-profile.jpg" alt={profileData.name} className="avatar-img" width={220} height={220} />
      </div>

      <header className="profile-header">
        <Heading className="profile-name">{profileData.name}</Heading>
        <p className="profile-username">{profileData.username}</p>
        <p className="profile-bio">{profileData.bio}</p>
      </header>

      {cvLink ? (
        <Button href={cvLink.url} variant="secondary" className="btn-cv">
          {cvLink.label}
        </Button>
      ) : null}

      <div className="divider" role="separator" />

      <ul className="meta-list">
        <li className="meta-row">
          <MapPin size={16} className="meta-icon" aria-hidden="true" />
          <span>Buenos Aires, Argentina</span>
        </li>
        {metaLinks.map((link) => {
          const Icon = link.icon in LINK_ICON ? LINK_ICON[link.icon as keyof typeof LINK_ICON] : null;
          const external = !link.url.startsWith('mailto:') && !link.url.startsWith('/');
          return (
            <li key={link.label} className="meta-row">
              {Icon ? <Icon size={16} className="meta-icon" aria-hidden="true" /> : <span className="meta-icon" />}
              <a href={link.url} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>

      {achievementsData.achievements.length > 0 ? (
        <>
          <div className="divider" role="separator" />
          <h2 className="section-label">Achievements</h2>
          <ul className="badge-row">
            {achievementsData.achievements.map((achievement) => {
              const [title, description] = achievement.label.includes(': ')
                ? achievement.label.split(/:\s(.+)/)
                : [achievement.label, ''];
              const image = ACHIEVEMENT_ICON[achievement.label];
              return (
                <li key={achievement.label} className="badge achievement-badge" title={achievement.label}>
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image} alt={achievement.label} width={52} height={52} className="achievement-badge-img" />
                  ) : (
                    <span aria-hidden="true">{achievement.emoji}</span>
                  )}
                  <span className="sr-only">
                    {title}
                    {description ? `: ${description}` : ''}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      ) : null}

      {achievementsData.organizations.length > 0 ? (
        <>
          <div className="divider" role="separator" />
          <h2 className="section-label">Organizations</h2>
          <ul className="badge-row">
            {achievementsData.organizations.map((organization) => (
              <li key={organization.label} className="badge org-badge">
                <a href={organization.url} target="_blank" rel="noopener noreferrer" aria-label={organization.label}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/bondimdp-icono.jpg" alt="" width={40} height={40} className="org-badge-img" />
                </a>
                <span className="badge-tooltip" aria-hidden="true">
                  {organization.label}
                </span>
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <span className="sr-only">
        <Trophy aria-hidden="true" /> {profileData.footer}
      </span>
    </div>
  );
}
