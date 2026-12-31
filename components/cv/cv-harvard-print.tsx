import type { CvData } from '@/lib/content';
import type { Locale } from '@/lib/i18n/config';

const HARVARD_COPY = {
  es: {
    summary: 'PERFIL PROFESIONAL',
    experience: 'EXPERIENCIA Y PRODUCTOS',
    education: 'EDUCACIÓN',
    skillsSection: 'HABILIDADES TÉCNICAS E IDIOMAS',
    technologiesLabel: 'Tecnologías',
    skillsLabel: 'Habilidades',
    languagesLabel: 'Idiomas',
    linuxExtra: 'Linux (+10 años, scripting y CLI)',
    bondiHighlights: [
      'Investigación con usuarios, diseño UX/UI y desarrollo frontend de una PWA gratuita y open source (50 líneas, +500 paradas, también en Google Play).',
      '22.893 usuarios activos en 90 días, 133.694 sesiones, 763k vistas, retorno 4,2:1 y 284.576 consultas mensuales (GA4/Clarity); crecimiento 100% orgánico con Core Web Vitals en verde (LCP 1,94 s, CLS 0,001).',
      'Ganador ATiCMA Awards 2026 (Proyecto Destacado Mar del Dev), reportado por 0223, ATICMA y El Portal de Magdalena; cobertura en Diario La Capital, Mi8, Noticias de Bariloche y Mardel Makers (nota y entrevista en video).',
    ],
    sensorSummary:
      'Lógica de juego e integración hardware-software sobre alfombra física sensorizada, probada por +100 personas en muestra pública.',
  },
  en: {
    summary: 'PROFESSIONAL SUMMARY',
    experience: 'EXPERIENCE & PRODUCTS',
    education: 'EDUCATION',
    skillsSection: 'TECHNICAL SKILLS & LANGUAGES',
    technologiesLabel: 'Technologies',
    skillsLabel: 'Core Skills',
    languagesLabel: 'Languages',
    linuxExtra: 'Linux (10+ years, scripting & CLI)',
    bondiHighlights: [
      'Led user research, UX/UI design and frontend development for a free, open source transit PWA (50 lines, 500+ stops, also on Google Play).',
      '22,893 active users in 90 days, 133,694 sessions, 763k views, 4.2:1 return rate and 284,576 monthly schedule lookups (GA4/Clarity); 100% organic growth with green Core Web Vitals (LCP 1.94 s, CLS 0.001).',
      'Winner at ATiCMA Awards 2026 (Proyecto Destacado Mar del Dev), reported by 0223, ATICMA and El Portal de Magdalena; featured in Diario La Capital, Mi8, Noticias de Bariloche and Mardel Makers (article and video interview).',
    ],
    sensorSummary:
      'Built game logic and hardware-software integration for a physical sensor mat, tested by 100+ attendees at a public exhibition.',
  },
} as const;

// The printed CV stays on one A4 page: personal products and freelance work are
// left to the web CV, which still lists every entry.
const PRINT_OMITTED_ROLES = ['lumus-control', 'brewmenu', 'Desarrollo web freelance', 'Freelance web development'];

function stripProtocol(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

/**
 * Single-page, single-column Harvard-format ATS resume rendered exclusively in `@media print`.
 * Uses `@page { margin: 0 }` so browsers suppress default date/title/URL/page-number chrome,
 * and fits cleanly on 1 A4 page in both ES and EN while preserving every ATS keyword & metric.
 */
export function CVHarvardPrint({ cv, locale }: { cv: CvData; locale: Locale }) {
  const t = HARVARD_COPY[locale];

  return (
    <article className="cv-harvard-print hidden print:block" lang={locale}>
      <header className="harvard-header">
        <div className="harvard-name">{cv.name}</div>
        <p className="harvard-role">{cv.title}</p>
        <p className="harvard-contact">
          <span>{cv.location}</span>
          {' | '}
          <a href={`mailto:${cv.email}`}>{cv.email}</a>
          {' | '}
          <a href={cv.linkedin}>linkedin.com/in/dotfn</a>
          {' | '}
          <a href={cv.github}>github.com/dotfn</a>
          {' | '}
          <a href={cv.website}>{stripProtocol(cv.website)}</a>
        </p>
      </header>

      <section className="harvard-section">
        <h2 className="harvard-heading">{t.summary}</h2>
        <p className="harvard-paragraph">{cv.summary}</p>
      </section>

      <section className="harvard-section">
        <h2 className="harvard-heading">{t.experience}</h2>
        {cv.experience
          .filter((exp) => !PRINT_OMITTED_ROLES.some((prefix) => exp.role.startsWith(prefix)))
          .map((exp) => {
          const isBondi = exp.role.startsWith('BondiMDP');
          const isSensor =
            exp.role.toLowerCase().includes('sensor') ||
            exp.role.toLowerCase().includes('videojuego');

          return (
            <div key={`${exp.role}-${exp.period}`} className="harvard-entry">
              <div className="harvard-row">
                <h3 className="harvard-entry-title">{exp.role}</h3>
                <span className="harvard-date">{exp.period}</span>
              </div>
              <div className="harvard-subrow">
                <span className="harvard-subtitle">{exp.subtitle}</span>
                {'link' in exp && exp.link ? (
                  <a href={exp.link} className="harvard-link">
                    {stripProtocol(exp.link)}
                  </a>
                ) : null}
              </div>

              {isBondi ? (
                <ul className="harvard-list">
                  {t.bondiHighlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : isSensor ? (
                <p className="harvard-desc">{t.sensorSummary}</p>
              ) : (
                <>
                  {'description' in exp && exp.description ? (
                    <p className="harvard-desc">{exp.description}</p>
                  ) : null}
                  {'highlights' in exp && exp.highlights ? (
                    <ul className="harvard-list">
                      {exp.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                  {'closing' in exp && exp.closing ? (
                    <p className="harvard-desc">{exp.closing}</p>
                  ) : null}
                </>
              )}

              {'techs' in exp && exp.techs ? (
                <p className="harvard-tech">
                  <strong>{t.technologiesLabel}:</strong> {exp.techs}
                </p>
              ) : null}
            </div>
          );
        })}
      </section>

      <section className="harvard-section">
        <h2 className="harvard-heading">{t.education}</h2>
        {cv.education.map((edu) => (
          <div key={`${edu.degree}-${edu.period}`} className="harvard-entry harvard-entry-compact">
            <div className="harvard-row">
              <h3 className="harvard-entry-title">
                {edu.school}
                <span className="harvard-edu-inline">
                  {' · '}
                  <em>{edu.degree}</em>
                </span>
              </h3>
              <span className="harvard-date">{edu.period}</span>
            </div>
            {edu.description ? <p className="harvard-edu-desc">{edu.description}</p> : null}
          </div>
        ))}
      </section>

      <section className="harvard-section">
        <h2 className="harvard-heading">{t.skillsSection}</h2>
        <p className="harvard-skill-line">
          <strong>{t.technologiesLabel}:</strong> {[...cv.technologies, t.linuxExtra].join(', ')}
        </p>
        <p className="harvard-skill-line">
          <strong>{t.skillsLabel}:</strong> {cv.skills.join(', ')}
        </p>
        <p className="harvard-skill-line">
          <strong>{t.languagesLabel}:</strong> {cv.languages.replace(/\s*·\s*/g, ' | ')}
        </p>
      </section>
    </article>
  );
}
