import type { Metadata } from 'next';
import { ChevronRight } from 'lucide-react';
import { getCv } from '@/lib/content';
import { getLocale } from '@/lib/i18n/server';
import { pageMetadata } from '@/lib/site';
import { cvSchema } from '@/lib/schemas';
import { CVHeader } from '@/components/cv/cv-header';
import { CVToolbar } from '@/components/cv/cv-toolbar';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';
import { Chip } from '@/components/ui/chip';

const META = {
  es: {
    title: 'CV de Nicolás Jiménez · Full Stack Engineer (web y PDF)',
    description:
      'Curriculum Vitae de Nicolás Jiménez (dotfn): experiencia, proyectos en producción, educación en UTN y UNLP, y versión imprimible en PDF A4.',
  },
  en: {
    title: 'Nicolás Jiménez CV · Full Stack Engineer (web and PDF)',
    description:
      'CV of Nicolás Jiménez (dotfn): experience, products in production, studies at UTN and UNLP, and a printable A4 PDF version.',
  },
};

const COPY = {
  es: {
    profile: 'Perfil profesional',
    experience: 'Experiencia / Productos',
    tech: 'Tecnologías',
    website: 'Sitio web',
    education: 'Educación',
    skills: 'Habilidades',
    achievements: 'Logros',
    languages: 'Idiomas',
  },
  en: {
    profile: 'Professional profile',
    experience: 'Experience / Products',
    tech: 'Technologies',
    website: 'Website',
    education: 'Education',
    skills: 'Skills',
    achievements: 'Achievements',
    languages: 'Languages',
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageMetadata({ locale, ...META[locale], path: '/cv', ogType: 'profile' });
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="mt-10 mb-4 flex items-center gap-3 font-[family-name:var(--font-sans)] text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
      <span
        className="cv-accent-dot inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
        aria-hidden="true"
      />
      <span>{children}</span>
      <span className="h-px flex-1 bg-[var(--hairline)]" aria-hidden="true" />
    </h2>
  );
}

export default async function CVPage() {
  const locale = await getLocale();
  const t = COPY[locale];
  const cvData = getCv(locale);
  return (
    <>
      <JsonLd data={cvSchema(locale)} />
      <CVToolbar />

      <PageViewTransition>
        <div className="px-4 py-8 sm:px-6 sm:py-12">
          <main id="main" className="cv-sheet mx-auto max-w-[780px] rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-5 sm:p-12">
          <CVHeader cv={cvData} />

          <SectionTitle>{t.profile}</SectionTitle>
          <p className="max-w-[64ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-[15px]">
            {cvData.summary}
          </p>

          <SectionTitle>{t.experience}</SectionTitle>
          <div className="relative ml-1 border-l-2 border-[var(--border-subtle)] pl-6">
            {cvData.experience.map((exp) => (
              <article key={`${exp.role}-${exp.period}`} className="cv-entry relative mb-8 last:mb-0">
                <span
                  aria-hidden="true"
                  className="cv-accent-dot absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[var(--accent-ink)] bg-[var(--surface-raised)]"
                />
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="text-base font-bold text-[var(--ink-primary)]">{exp.role}</h3>
                  <span className="cv-accent-text tabular-nums shrink-0 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
                    {exp.period}
                  </span>
                </div>
                <p className="mt-1 text-sm italic text-[var(--ink-muted)]">{exp.subtitle}</p>
                {'description' in exp && exp.description ? (
                  <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {exp.description}
                  </p>
                ) : null}
                {'highlights' in exp && exp.highlights ? (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--ink-secondary)] marker:text-[var(--accent-ink)]">
                    {exp.highlights.map((hl) => (
                      <li key={hl} className="max-w-[60ch]">
                        {hl}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {'techs' in exp && exp.techs ? (
                  <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    <span className="mr-2 font-[family-name:var(--font-mono)] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      {t.tech}
                    </span>
                    <strong className="font-medium text-[var(--ink-primary)]">{exp.techs}</strong>
                  </p>
                ) : null}
                {'link' in exp && exp.link ? (
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    <span className="mr-2 font-[family-name:var(--font-mono)] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      {t.website}
                    </span>
                    <a
                      href={exp.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 hover:decoration-[var(--accent-ink)]"
                    >
                      {exp.link.replace(/^https?:\/\//, '')}
                    </a>
                  </p>
                ) : null}
              </article>
            ))}
          </div>

          <SectionTitle>{t.education}</SectionTitle>
          <div className="relative ml-1 border-l-2 border-[var(--border-subtle)] pl-6">
            {cvData.education.map((edu) => (
              <article key={`${edu.degree}-${edu.period}`} className="cv-entry relative mb-6 last:mb-0">
                <span
                  aria-hidden="true"
                  className="cv-accent-dot absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[var(--accent-ink)] bg-[var(--surface-raised)]"
                />
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="text-base font-bold text-[var(--ink-primary)]">{edu.degree}</h3>
                  <span className="cv-accent-text tabular-nums shrink-0 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
                    {edu.period}
                  </span>
                </div>
                <p className="mt-1 text-sm italic text-[var(--ink-muted)]">{edu.school}</p>
                {edu.description ? (
                  <p className="mt-2 text-sm text-[var(--ink-secondary)]">{edu.description}</p>
                ) : null}
              </article>
            ))}
          </div>

          <SectionTitle>{t.tech}</SectionTitle>
          <ul className="flex flex-wrap gap-2">
            {cvData.technologies.map((tech) => (
              <li key={tech}>
                <Chip variant="accent" shape="tag" size="md" className="cv-tag cv-tag-accent">
                  {tech}
                </Chip>
              </li>
            ))}
          </ul>

          <SectionTitle>{t.skills}</SectionTitle>
          <ul className="flex flex-wrap gap-2">
            {cvData.skills.map((skill) => (
              <li key={skill}>
                <Chip variant="neutral" shape="tag" size="md" className="cv-tag">
                  {skill}
                </Chip>
              </li>
            ))}
          </ul>

          <SectionTitle>{t.achievements}</SectionTitle>
          <ul className="space-y-2">
            {cvData.achievements.map((ach) => (
              <li
                key={ach}
                className="flex max-w-[62ch] items-start gap-2 text-sm leading-relaxed text-[var(--ink-secondary)]"
              >
                <ChevronRight
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="cv-accent-text mt-1 shrink-0 text-[var(--accent-ink)]"
                />
                <span>{ach}</span>
              </li>
            ))}
          </ul>

          <SectionTitle>{t.languages}</SectionTitle>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            {locale === 'es' ? (
              <>
                <strong className="font-semibold text-[var(--ink-primary)]">Español</strong> (nativo) ·{' '}
                <strong className="font-semibold text-[var(--ink-primary)]">Inglés</strong> intermedio
                (lectura técnica y documentación)
              </>
            ) : (
              <>
                <strong className="font-semibold text-[var(--ink-primary)]">Spanish</strong> (native) ·{' '}
                Intermediate <strong className="font-semibold text-[var(--ink-primary)]">English</strong>{' '}
                (technical reading and documentation)
              </>
            )}
          </p>
        </main>
        </div>
      </PageViewTransition>
    </>
  );
}
