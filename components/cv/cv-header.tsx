import { Globe, Mail, MapPin } from 'lucide-react';
import cvData from '@/data/cv.json';
import { GithubIcon, LinkedInIcon, XIcon } from '@/components/icons';

export function CVHeader() {
  return (
    <header className="cv-header">
      <h1>{cvData.name}</h1>
      <p className="cv-role">{cvData.title}</p>
      <ul className="cv-contact">
        <li>
          <MapPin size={13} className="contact-icon" aria-hidden="true" /> {cvData.location}
        </li>
        <li>
          <Mail size={13} className="contact-icon" aria-hidden="true" />{' '}
          <a href={`mailto:${cvData.email}`}>{cvData.email}</a>
        </li>
        <li>
          <LinkedInIcon size={13} className="contact-icon" aria-hidden="true" />{' '}
          <a href={cvData.linkedin} target="_blank" rel="noopener noreferrer">
            linkedin.com/in/dotfn
          </a>
        </li>
        <li>
          <GithubIcon size={13} className="contact-icon" aria-hidden="true" />{' '}
          <a href={cvData.github} target="_blank" rel="noopener noreferrer">
            github.com/dotfn
          </a>
        </li>
        <li>
          <XIcon size={13} className="contact-icon" aria-hidden="true" />{' '}
          <a href={cvData.x} target="_blank" rel="noopener noreferrer">
            x.com/dotfn_
          </a>
        </li>
        <li>
          <Globe size={13} className="contact-icon" aria-hidden="true" />{' '}
          <a href={cvData.website} target="_blank" rel="noopener noreferrer">
            dotfn.dev
          </a>
        </li>
      </ul>
      <div className="accent-rule" />
    </header>
  );
}
