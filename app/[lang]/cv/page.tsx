import type { Metadata } from 'next';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { getCv } from '@/lib/content';
import { getLocale } from '@/lib/i18n/server';
import { pageMetadata } from '@/lib/site';
import { cvSchema } from '@/lib/schemas';
import { CVHeader } from '@/components/cv/cv-header';
import { CVHarvardPrint } from '@/components/cv/cv-harvard-print';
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

function SectionTitle({ index, children }: { index: string; children: string }) {
  return (
    <h2 className="mb-6 flex items-center gap-3 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
      <span
        className="cv-accent-dot inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
        aria-hidden="true"
      />
      <span className="tabular-nums text-[var(--ink-muted)]">{index}</span>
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
        <main
          id="main"
          className="cv-sheet no-print w-full px-4 pt-8 pb-32 sm:px-8 sm:pt-12 lg:px-14 lg:pt-14 xl:px-20"
        >
          <CVHeader cv={cvData} />

          {/* 01 · Professional profile across full width with balanced editorial measure */}
          <section className="cv-profile-band border-b border-[var(--hairline)] py-8 lg:grid lg:grid-cols-12 lg:items-start lg:gap-12 lg:py-10">
            <div className="mb-4 lg:col-span-4 lg:mb-0 lg:pt-1">
              <h2 className="flex items-center gap-3 font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
                <span
                  className="cv-accent-dot inline-block h-2 w-2 shrink-0 rounded-full bg-[var(--accent-fill)]"
                  aria-hidden="true"
                />
                <span className="tabular-nums text-[var(--ink-muted)]">01</span>
                <span>{t.profile}</span>
              </h2>
            </div>
            <p className="text-pretty text-[15px] leading-[1.72] text-[var(--ink-secondary)] sm:text-base lg:col-span-8 lg:text-[17px]">
              {cvData.summary}
            </p>
          </section>

          {/* Main 12-column Swiss editorial split: 8 cols Experience/Products + 4 cols Credentials */}
          <div className="cv-layout grid grid-cols-1 gap-14 pt-10 lg:grid-cols-12 lg:gap-12 lg:pt-12 xl:gap-16">
            {/* Primary rail: Experience / Products */}
            <section className="lg:col-span-8">
              <SectionTitle index="02">{t.experience}</SectionTitle>

              <div className="divide-y divide-[var(--hairline)]">
                {cvData.experience.map((exp) => (
                  <article
                    key={`${exp.role}-${exp.period}`}
                    className="cv-entry cv-entry-grid grid grid-cols-1 gap-4 py-8 first:pt-2 last:pb-0 md:grid-cols-12 md:gap-8"
                  >
                    {/* Left metadata rail: period, subtitle & direct link */}
                    <div className="md:col-span-4 lg:col-span-4">
                      <span className="cv-accent-text tabular-nums block font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
                        {exp.period}
                      </span>
                      <p className="mt-1.5 text-pretty text-sm leading-snug text-[var(--ink-muted)]">
                        {exp.subtitle}
                      </p>
                      {'link' in exp && exp.link ? (
                        <a
                          href={exp.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1 pointer-coarse:min-h-11 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 transition-colors duration-[var(--dur-micro)] hover:decoration-[var(--accent-ink)]"
                        >
                          <span>{exp.link.replace(/^https?:\/\//, '')}</span>
                          <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>

                    {/* Right narrative column: balanced heading, prose, airy highlights & quiet tech line */}
                    <div className="md:col-span-8 lg:col-span-8">
                      <h3 className="text-balance text-lg font-bold leading-snug tracking-[-0.015em] text-[var(--ink-primary)]">
                        {exp.role}
                      </h3>

                      {'description' in exp && exp.description ? (
                        <p className="mt-3 text-pretty text-[15px] leading-[1.68] text-[var(--ink-secondary)]">
                          {exp.description}
                        </p>
                      ) : null}

                      {'highlights' in exp && exp.highlights ? (
                        <ul className="mt-4 list-disc space-y-2.5 pl-5 text-[15px] leading-[1.62] text-[var(--ink-secondary)] marker:text-[var(--accent-ink)]">
                          {exp.highlights.map((hl) => (
                            <li key={hl} className="text-pretty">
                              {hl}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {'closing' in exp && exp.closing ? (
                        <p className="mt-4 text-pretty text-[15px] leading-[1.68] text-[var(--ink-secondary)]">
                          {exp.closing}
                        </p>
                      ) : null}

                      {'techs' in exp && exp.techs ? (
                        <p className="mt-4 border-t border-[var(--hairline)] pt-3 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[var(--ink-muted)]">
                          <span className="mr-2 uppercase tracking-[0.08em]">{t.tech}</span>
                          <span className="font-medium text-[var(--ink-secondary)]">
                            {exp.techs}
                          </span>
                        </p>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Secondary rail: Achievements, Education, Technologies, Skills, Languages */}
            <aside className="cv-sidebar space-y-12 lg:col-span-4 lg:border-l lg:border-[var(--hairline)] lg:pl-10 xl:pl-12">
              <section>
                <SectionTitle index="03">{t.achievements}</SectionTitle>
                <ul className="space-y-3.5">
                  {cvData.achievements.map((ach) => (
                    <li
                      key={ach}
                      className="flex items-start gap-2.5 text-sm leading-[1.65] text-[var(--ink-secondary)]"
                    >
                      <ChevronRight
                        size={14}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="cv-accent-text mt-1.5 shrink-0 text-[var(--accent-ink)]"
                      />
                      <span className="text-pretty">{ach}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <SectionTitle index="04">{t.education}</SectionTitle>
                <div className="divide-y divide-[var(--hairline)]">
                  {cvData.education.map((edu) => (
                    <article
                      key={`${edu.degree}-${edu.period}`}
                      className="cv-entry py-4 first:pt-0 last:pb-0"
                    >
                      <span className="cv-accent-text tabular-nums block font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
                        {edu.period}
                      </span>
                      <h3 className="mt-1 text-balance text-[15px] font-bold leading-snug text-[var(--ink-primary)]">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--ink-muted)]">{edu.school}</p>
                      {edu.description ? (
                        <p className="mt-1.5 text-pretty text-sm leading-relaxed text-[var(--ink-secondary)]">
                          {edu.description}
                        </p>
                      ) : null}
                    </article>
                  ))}
                </div>
              </section>

              <section>
                <SectionTitle index="05">{t.tech}</SectionTitle>
                <ul className="flex flex-wrap gap-2">
                  {cvData.technologies.map((tech) => (
                    <li key={tech}>
                      <Chip variant="accent" shape="tag" size="md" className="cv-tag cv-tag-accent">
                        {tech}
                      </Chip>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <SectionTitle index="06">{t.skills}</SectionTitle>
                <ul className="flex flex-wrap gap-2">
                  {cvData.skills.map((skill) => (
                    <li key={skill}>
                      <Chip variant="neutral" shape="tag" size="md" className="cv-tag">
                        {skill}
                      </Chip>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <SectionTitle index="07">{t.languages}</SectionTitle>
                <p className="text-pretty text-sm leading-[1.68] text-[var(--ink-secondary)]">
                  {locale === 'es' ? (
                    <>
                      <strong className="font-semibold text-[var(--ink-primary)]">Español</strong>{' '}
                      (nativo) ·{' '}
                      <strong className="font-semibold text-[var(--ink-primary)]">Inglés</strong>{' '}
                      intermedio (lectura técnica y documentación)
                    </>
                  ) : (
                    <>
                      <strong className="font-semibold text-[var(--ink-primary)]">Spanish</strong>{' '}
                      (native) · Intermediate{' '}
                      <strong className="font-semibold text-[var(--ink-primary)]">English</strong>{' '}
                      (technical reading and documentation)
                    </>
                  )}
                </p>
              </section>
            </aside>
          </div>
        </main>
        <CVHarvardPrint cv={cvData} locale={locale} />
      </PageViewTransition>
    </>
  );
}
