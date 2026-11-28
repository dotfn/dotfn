import type { Metadata } from 'next';
import cvData from '@/data/cv.json';
import { pageMetadata } from '@/lib/site';
import { cvSchema } from '@/lib/schemas';
import { CVHeader } from '@/components/cv/cv-header';
import { CVToolbar } from '@/components/cv/cv-toolbar';
import { JsonLd } from '@/components/json-ld';
import { PageViewTransition } from '@/components/motion/page-view-transition';

export const metadata: Metadata = pageMetadata({
  title: `${cvData.name} (dotfn) · ${cvData.title}`,
  description: `Curriculum Vitae de ${cvData.name}, ${cvData.title}.`,
  path: '/cv',
  ogType: 'profile',
});

function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="mt-10 mb-4 flex items-center gap-3 font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
      <span
        className="cv-accent-dot inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
        aria-hidden="true"
      />
      <span>{children}</span>
      <span className="h-px flex-1 bg-[var(--hairline)]" aria-hidden="true" />
    </h2>
  );
}

export default function CVPage() {
  return (
    <>
      <JsonLd data={cvSchema} />
      <CVToolbar />

      <PageViewTransition>
        <div className="px-4 py-8 sm:px-6 sm:py-12">
        <main className="cv-sheet mx-auto max-w-[780px] rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-raised)] p-6 sm:p-12">
          <CVHeader />

          <SectionTitle>Perfil profesional</SectionTitle>
          <p className="max-w-[64ch] text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-[15px]">
            {cvData.summary}
          </p>

          <SectionTitle>Experiencia / Productos</SectionTitle>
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
                      Tecnologías
                    </span>
                    <strong className="font-medium text-[var(--ink-primary)]">{exp.techs}</strong>
                  </p>
                ) : null}
                {'link' in exp && exp.link ? (
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    <span className="mr-2 font-[family-name:var(--font-mono)] uppercase tracking-[0.08em] text-[var(--ink-muted)]">
                      Sitio web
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

          <SectionTitle>Educación</SectionTitle>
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

          <SectionTitle>Tecnologías</SectionTitle>
          <ul className="flex flex-wrap gap-2">
            {cvData.technologies.map((tech) => (
              <li
                key={tech}
                className="cv-tag cv-tag-accent rounded-[var(--radius-xs)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)]"
              >
                {tech}
              </li>
            ))}
          </ul>

          <SectionTitle>Habilidades</SectionTitle>
          <ul className="flex flex-wrap gap-2">
            {cvData.skills.map((skill) => (
              <li
                key={skill}
                className="cv-tag rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--surface-subtle)] px-3 py-1 font-[family-name:var(--font-mono)] text-xs text-[var(--ink-secondary)]"
              >
                {skill}
              </li>
            ))}
          </ul>

          <SectionTitle>Logros</SectionTitle>
          <ul className="space-y-2">
            {cvData.achievements.map((ach) => (
              <li
                key={ach}
                className="relative max-w-[62ch] pl-5 text-sm leading-relaxed text-[var(--ink-secondary)]"
              >
                <span
                  aria-hidden="true"
                  className="cv-accent-text absolute left-0 top-0 font-bold text-[var(--accent-ink)]"
                >
                  ▸
                </span>
                {ach}
              </li>
            ))}
          </ul>

          <SectionTitle>Idiomas</SectionTitle>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            <strong className="font-semibold text-[var(--ink-primary)]">Español</strong> (nativo) ·{' '}
            <strong className="font-semibold text-[var(--ink-primary)]">Inglés</strong> intermedio
            (lectura técnica y documentación)
          </p>
        </main>
        </div>
      </PageViewTransition>
    </>
  );
}
