import type { Metadata } from 'next';
import cvData from '@/data/cv.json';
import { pageMetadata } from '@/lib/site';
import { cvSchema } from '@/lib/schemas';
import { CVHeader } from '@/components/cv/cv-header';
import { CVToolbar } from '@/components/cv/cv-toolbar';
import { JsonLd } from '@/components/json-ld';

export const metadata: Metadata = pageMetadata({
  title: `${cvData.name} (dotfn) · ${cvData.title}`,
  description: `Curriculum Vitae de ${cvData.name}, ${cvData.title}.`,
  path: '/cv',
  ogType: 'profile',
});

export default function CVPage() {
  return (
    <>
      <JsonLd data={cvSchema} />
      <CVToolbar />

      <main className="cv-page">
        <CVHeader />

        <h2 className="section-title">Perfil profesional</h2>
        <p className="profile">{cvData.summary}</p>

        <h2 className="section-title">Experiencia / Productos</h2>
        <div className="timeline">
          {cvData.experience.map((exp) => (
            <article key={`${exp.role}-${exp.period}`} className="entry">
              <div className="entry-header">
                <h3>{exp.role}</h3>
                <span className="entry-date">{exp.period}</span>
              </div>
              <p className="entry-subtitle">{exp.subtitle}</p>
              {'description' in exp && exp.description ? <p>{exp.description}</p> : null}
              {'highlights' in exp && exp.highlights ? (
                <ul>
                  {exp.highlights.map((hl) => (
                    <li key={hl}>{hl}</li>
                  ))}
                </ul>
              ) : null}
              {'techs' in exp && exp.techs ? (
                <p className="meta">
                  <span className="label">Tecnologías</span> <strong>{exp.techs}</strong>
                </p>
              ) : null}
              {'link' in exp && exp.link ? (
                <p className="meta">
                  <span className="label">Sitio web</span>{' '}
                  <a href={exp.link} target="_blank" rel="noopener noreferrer">
                    {exp.link.replace(/^https?:\/\//, '')}
                  </a>
                </p>
              ) : null}
            </article>
          ))}
        </div>

        <h2 className="section-title">Educación</h2>
        <div className="timeline">
          {cvData.education.map((edu) => (
            <article key={`${edu.degree}-${edu.period}`} className="entry">
              <div className="entry-header">
                <h3>{edu.degree}</h3>
                <span className="entry-date">{edu.period}</span>
              </div>
              <p className="entry-subtitle">{edu.school}</p>
              {edu.description ? <p className="edu-body">{edu.description}</p> : null}
            </article>
          ))}
        </div>

        <h2 className="section-title">Tecnologías</h2>
        <div className="tags">
          {cvData.technologies.map((tech) => (
            <span key={tech} className="tag accent">
              {tech}
            </span>
          ))}
        </div>

        <h2 className="section-title">Habilidades</h2>
        <div className="tags">
          {cvData.skills.map((skill) => (
            <span key={skill} className="tag">
              {skill}
            </span>
          ))}
        </div>

        <h2 className="section-title">Logros</h2>
        <ul className="cv-achievements">
          {cvData.achievements.map((ach) => (
            <li key={ach}>{ach}</li>
          ))}
        </ul>

        <h2 className="section-title">Idiomas</h2>
        <p className="languages">
          <strong>Español</strong> (nativo) · <strong>Inglés</strong> intermedio (lectura técnica y
          documentación)
        </p>
      </main>
    </>
  );
}
