import { ImageResponse } from 'next/og';
import projectsData from '@/data/projects.json';
import type { ProjectItem } from '@/components/ui/project-card';

export const alt = 'Caso de estudio · dotfn.dev';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

const PUBLISHED_PROJECTS = (projectsData as ProjectItem[]).filter(
  (project) => !project.archive && project.caseStudy,
);

export function generateStaticParams() {
  return PUBLISHED_PROJECTS.map((project) => ({ slug: project.id }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project =
    PUBLISHED_PROJECTS.find((item) => item.id === slug) ?? PUBLISHED_PROJECTS[0];

  const isWarm = project.id === 'bondimdp' || project.id === 'hackathon-cursor-mdp';
  const badgeBg = isWarm ? '#302516' : '#163024';
  const badgeBorder = isWarm ? '#7d5b2c' : '#2c7a57';
  const badgeInk = isWarm ? '#f0be6a' : '#5ae0a0';
  const stackTags = (project.stack ?? project.tech).slice(0, 4);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#14120f',
          color: '#f3f1ec',
          padding: '56px 64px',
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          position: 'relative',
        }}
      >
        {/* Top bar: Brand wordmark + category */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '999px',
                backgroundColor: '#36c984',
              }}
            />
            <span
              style={{
                fontSize: '32px',
                fontWeight: 800,
                letterSpacing: '-0.04em',
                color: '#f3f1ec',
              }}
            >
              fn
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '10px 18px',
              borderRadius: '999px',
              backgroundColor: '#1e1b17',
              border: '1px solid #35312c',
              fontSize: '20px',
              color: '#b8b2a8',
            }}
          >
            <span>{project.category}</span>
            <span style={{ color: '#6f6960' }}>·</span>
            <span>{project.year}</span>
          </div>
        </div>

        {/* Center editorial focus */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '22px',
            maxWidth: '980px',
          }}
        >
          <div style={{ display: 'flex' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '8px 18px',
                borderRadius: '999px',
                backgroundColor: badgeBg,
                border: `1px solid ${badgeBorder}`,
                color: badgeInk,
                fontSize: '22px',
                fontWeight: 600,
              }}
            >
              {project.highlight}
            </div>
          </div>

          <div
            style={{
              fontSize: '68px',
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: '-0.04em',
              color: '#f3f1ec',
            }}
          >
            {project.name}
          </div>

          <div
            style={{
              fontSize: '28px',
              lineHeight: 1.4,
              color: '#c2bcb2',
            }}
          >
            {project.description}
          </div>

          {/* Stats or Stack row */}
          {project.stats && project.stats.length > 0 ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '32px',
                marginTop: '8px',
              }}
            >
              {project.stats.map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '30px',
                      fontWeight: 800,
                      color: '#5ae0a0',
                    }}
                  >
                    {stat.value}
                  </span>
                  <span
                    style={{
                      fontSize: '20px',
                      color: '#9c968c',
                    }}
                  >
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginTop: '8px',
              }}
            >
              {stackTags.map((tool) => (
                <div
                  key={tool}
                  style={{
                    display: 'flex',
                    padding: '8px 14px',
                    borderRadius: '8px',
                    backgroundColor: '#1e1b17',
                    border: '1px solid #35312c',
                    color: '#d4cec4',
                    fontSize: '18px',
                    fontWeight: 500,
                  }}
                >
                  {tool}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom footer bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #2b2722',
            paddingTop: '24px',
            fontSize: '20px',
            color: '#9c968c',
          }}
        >
          <span>Nicolás Jiménez · Full Stack Engineer</span>
          <span style={{ color: '#5ae0a0', fontWeight: 600 }}>
            {`dotfn.dev/proyectos/${project.id}`}
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
