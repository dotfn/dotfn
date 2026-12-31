import { ImageResponse } from 'next/og';
import { getOgFonts, readPublicImageDataUri } from '@/lib/og-fonts';
import type { ProjectItem } from '@/components/ui/project-card';
import { getProjects } from '@/lib/content';
import { isLocale, localizePath, type Locale } from '@/lib/i18n/config';

export const alt = 'Caso de estudio · dotfn.dev';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

function publishedProjects(locale: Locale): ProjectItem[] {
  return getProjects(locale).filter((project) => !project.archive && project.caseStudy);
}

export function generateStaticParams() {
  return publishedProjects('es').map((project) => ({ slug: project.id }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const locale: Locale = isLocale(lang) ? lang : 'es';
  const PUBLISHED_PROJECTS = publishedProjects(locale);
  const project =
    PUBLISHED_PROJECTS.find((item) => item.id === slug) ?? PUBLISHED_PROJECTS[0];

  const fonts = getOgFonts();
  const isWarm = project.id === 'bondimdp' || project.id === 'hackathon-cursor-mdp' ||
    project.id === 'merry-shipmas-nerdconf';
  const badgeBg = isWarm ? '#302516' : '#163024';
  const badgeBorder = isWarm ? '#7d5b2c' : '#2c7a57';
  const badgeInk = isWarm ? '#f0be6a' : '#5ae0a0';
  const stackTags = (project.stack ?? project.tech).slice(0, 3);
  const titleFontSize = project.name.length > 15 ? '46px' : '54px';
  const screenshotUri = project.image ? readPublicImageDataUri(project.image) : null;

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
          padding: '44px 56px',
          fontFamily: 'Urbanist',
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
              gap: '8px',
            }}
          >
            <div
              style={{
                width: '16px',
                height: '16px',
                borderRadius: '999px',
                backgroundColor: '#f3f1ec',
              }}
            />
            <span
              style={{
                fontFamily: 'Urbanist',
                fontSize: '30px',
                fontWeight: 600,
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
              gap: '10px',
              padding: '8px 18px',
              borderRadius: '999px',
              backgroundColor: '#1e1b17',
              border: '1px solid #35312c',
              fontSize: '18px',
              fontWeight: 600,
              color: '#b8b2a8',
            }}
          >
            <span>{project.category}</span>
            <span style={{ color: '#6f6960' }}>·</span>
            <span>{project.year}</span>
          </div>
        </div>

        {/* Center 2-column composition */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '40px',
            width: '100%',
          }}
        >
          {/* Left editorial column */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
              width: '540px',
            }}
          >
            <div style={{ display: 'flex' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '7px 16px',
                  borderRadius: '999px',
                  backgroundColor: badgeBg,
                  border: `1px solid ${badgeBorder}`,
                  color: badgeInk,
                  fontSize: '19px',
                  fontWeight: 600,
                }}
              >
                {project.highlight}
              </div>
            </div>

            <div
              style={{
                fontFamily: 'Urbanist',
                fontSize: titleFontSize,
                fontWeight: 700,
                lineHeight: 1.04,
                letterSpacing: '-0.03em',
                color: '#f3f1ec',
              }}
            >
              {project.name}
            </div>

            <div
              style={{
                fontSize: '22px',
                lineHeight: 1.42,
                color: '#c2bcb2',
              }}
            >
              {project.description}
            </div>

            {project.stats && project.stats.length > 0 ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '24px',
                  marginTop: '6px',
                }}
              >
                {project.stats.slice(0, 2).map((stat) => (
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
                        fontFamily: 'Urbanist',
                        fontSize: '28px',
                        fontWeight: 700,
                        color: '#5ae0a0',
                      }}
                    >
                      {stat.value}
                    </span>
                    <span
                      style={{
                        fontSize: '18px',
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
                  gap: '10px',
                  marginTop: '6px',
                }}
              >
                {stackTags.map((tool) => (
                  <div
                    key={tool}
                    style={{
                      display: 'flex',
                      padding: '7px 13px',
                      borderRadius: '8px',
                      backgroundColor: '#1e1b17',
                      border: '1px solid #35312c',
                      color: '#d4cec4',
                      fontSize: '17px',
                      fontWeight: 600,
                    }}
                  >
                    {tool}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right visual frame (full-bleed rounded screenshot, zero nested bezel) */}
          <div
            style={{
              display: 'flex',
              width: '508px',
              height: '332px',
              borderRadius: '16px',
              overflow: 'hidden',
              backgroundColor: '#1e1b17',
              border: '1px solid #35312c',
            }}
          >
            {screenshotUri ? (
              <img
                src={screenshotUri}
                alt={project.name}
                width={508}
                height={332}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  width: '100%',
                  height: '100%',
                  backgroundColor: '#261e13',
                  padding: '28px 32px',
                }}
              >
                <span
                  style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    color: '#e5b970',
                  }}
                >
                  MAR DEL PLATA · EQUIPO DE 4
                </span>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'Urbanist',
                      fontSize: '88px',
                      fontWeight: 700,
                      lineHeight: 0.96,
                      letterSpacing: '-0.035em',
                      color: '#f0be6a',
                    }}
                  >
                    &lt;6h
                  </span>
                  <span
                    style={{
                      fontSize: '19px',
                      lineHeight: 1.38,
                      color: '#e5d4b7',
                    }}
                  >
                    De problema real en agroindustria a demo funcional con agentes IA.
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom footer bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #2b2722',
            paddingTop: '18px',
            fontSize: '19px',
            color: '#9c968c',
          }}
        >
          <span>Nicolás Jiménez · Mar del Plata</span>
          <span style={{ color: '#5ae0a0', fontWeight: 600 }}>
            {`dotfn.dev${localizePath(`/proyectos/${project.id}`, locale)}`}
          </span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts,
    },
  );
}
