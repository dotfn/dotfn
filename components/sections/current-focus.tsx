interface Tech {
  name: string;
  slug: string;
  source?: 'simple';
}

const DEVICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';
const SIMPLEICONS_BASE = 'https://cdn.jsdelivr.net/npm/simple-icons@latest/icons';

const marqueeRows: Tech[][] = [
  [
    { name: 'React', slug: 'react/react-original' },
    { name: 'Next.js', slug: 'nextjs/nextjs-original' },
    { name: 'Astro', slug: 'astro/astro-original' },
    { name: 'TypeScript', slug: 'typescript/typescript-original' },
    { name: 'Tailwind CSS', slug: 'tailwindcss/tailwindcss-original' },
    { name: 'Figma', slug: 'figma/figma-original' },
  ],
  [
    { name: 'Python', slug: 'python/python-original' },
    { name: 'JavaScript', slug: 'javascript/javascript-original' },
    { name: 'Git', slug: 'git/git-original' },
    { name: 'GitHub', slug: 'github/github-original' },
    { name: 'Node.js', slug: 'nodejs/nodejs-original' },
  ],
  [
    { name: 'VS Code', slug: 'vscode/vscode-original' },
    { name: 'Claude', slug: 'claude', source: 'simple' },
    { name: 'Cursor', slug: 'cursor', source: 'simple' },
    { name: 'Gemini', slug: 'googlegemini', source: 'simple' },
    { name: 'Supabase', slug: 'supabase/supabase-original' },
  ],
];

const iconSrc = (tech: Tech) => `${tech.source === 'simple' ? SIMPLEICONS_BASE : DEVICON_BASE}/${tech.slug}.svg`;

export function CurrentFocus() {
  return (
    <section className="home-section focus-section" id="foco">
      <div className="focus-head">
        <span className="section-num">04 / Foco Actual</span>
        <h2 className="section-heading">Human in the Loop</h2>
      </div>

      <div className="focus-bento">
        <div className="focus-card focus-text-card">
          <p className="focus-text">
            Uso agentes de IA para prototipar, programar y automatizar, pero la decisión final es humana. Así se gana velocidad sin perder criterio ni calidad.
          </p>
        </div>

        <div className="focus-card focus-marquee-card">
          <div className="focus-marquee" aria-label={`Tecnologías: ${marqueeRows.flat().map((tech) => tech.name).join(', ')}`}>
            {marqueeRows.map((row, rowIndex) => (
              <div key={row[0].name} className={`marquee-row ${rowIndex % 2 === 1 ? 'marquee-row-reverse' : ''}`}>
                <div className="marquee-track">
                  {[...row, ...row].map((tech, index) => (
                    <span key={`${tech.name}-${index}`} className="marquee-item" aria-hidden={index >= row.length ? true : undefined}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={iconSrc(tech)} alt="" width="28" height="28" loading="lazy" />
                      {tech.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
