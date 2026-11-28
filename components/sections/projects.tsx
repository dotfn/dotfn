import { ExternalLink, FolderGit2 } from 'lucide-react';
import projects from '@/data/projects.json';

const COVER_IMAGE: Record<string, string> = {
  bondimdp: '/assets/bondi-mdp-home.png',
  brewmenu: '/assets/brewmenu-home.png',
  'lumus-control': '/assets/lumus-control-home.png',
};

const DEVICON: Record<string, string> = {
  React: 'react/react-original',
  'Next.js': 'nextjs/nextjs-original',
  TypeScript: 'typescript/typescript-original',
  Swift: 'swift/swift-original',
  JavaScript: 'javascript/javascript-original',
  Astro: 'astro/astro-original',
};

const TECH_DOT: Record<string, string> = {
  PWA: '#3ee68f',
  Geolocalización: '#b892f5',
  Hardware: '#a3a3ab',
  Tauri: '#ffc131',
};

const DEVICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';

export function Projects() {
  return (
    <section className="home-section" id="proyectos">
      <span className="section-num">01 / Casos de Impacto</span>
      <h2 className="section-heading">Productos en producción, con métricas reales</h2>

      <div className="projects-grid">
        {projects.map((project) => (
          <article key={project.id} className={`project-card card-glow ${project.big ? 'is-big' : ''}`}>
            {COVER_IMAGE[project.id] ? (
              <div className="project-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={COVER_IMAGE[project.id]} alt={`Captura de ${project.name}`} width={1200} height={675} />
              </div>
            ) : null}

            <div className="project-card-head">
              <div className="project-title-group">
                <span className="project-icon" aria-hidden="true">
                  {project.id === 'bondimdp' ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/assets/bondimdp-icono.jpg" alt="" width={36} height={36} className="project-icon-img" />
                  ) : (
                    <FolderGit2 size={18} />
                  )}
                </span>
                <h3 className="project-name">{project.name}</h3>
              </div>
              <span className="project-badge">{project.badge}</span>
            </div>

            <div className="project-body">
              <p className="project-desc">{project.description}</p>

              {'stats' in project && project.big && project.stats ? (
                <div className="project-stats">
                  {project.stats.map((stat) => (
                    <div key={stat.label} className="project-stat">
                      <span className="stat-value">{stat.value}</span>
                      <span className="stat-label">{stat.label}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="project-card-foot">
              <div className="project-tech">
                {project.tech.map((tech) =>
                  DEVICON[tech] ? (
                    <span key={tech} className="tech-item">
                      <span className="tech-icon-chip">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`${DEVICON_BASE}/${DEVICON[tech]}.svg`} alt="" width={12} height={12} loading="lazy" />
                      </span>
                      {tech}
                    </span>
                  ) : (
                    <span key={tech} className="tech-item">
                      <i className="tech-dot" style={{ background: TECH_DOT[tech] ?? 'var(--accent)' }} />
                      {tech}
                    </span>
                  ),
                )}
              </div>

              {'url' in project && project.url && 'urlLabel' in project ? (
                <a
                  href={project.url}
                  className="project-link"
                  target={project.url.startsWith('/') ? undefined : '_blank'}
                  rel={project.url.startsWith('/') ? undefined : 'noopener noreferrer'}
                >
                  {project.urlLabel}
                  <ExternalLink size={13} className="link-icon-inline" />
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
