import { Briefcase, Bus, GraduationCap, LayoutTemplate, Package, Terminal, Video, type LucideIcon } from 'lucide-react';

interface JourneyItem {
  year: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const items: JourneyItem[] = [
  {
    year: '2018',
    title: 'Licenciatura en Informática (UNLP - FI)',
    description: 'Mi primer acercamiento a la programación y al pensamiento lógico. Descubrí cómo descomponer problemas y construir soluciones paso a paso.',
    icon: Terminal,
  },
  {
    year: '2018',
    title: 'Artes Audiovisuales (UNLP - FDA)',
    description: 'Exploré la narrativa, el lenguaje visual y la comunicación. Aprendí que toda experiencia transmite un mensaje, incluso cuando el expectador no lo percibe de forma consciente.',
    icon: Video,
  },
  {
    year: '2019 - 2022',
    title: 'Licenciatura en Diseño Multimedial (UNLP - FDA)',
    description: 'Profundicé en diseño de interfaces, experiencia de usuario, prototipado y desarrollo interactivo. Fue la etapa donde entendí que el diseño y la tecnología no compiten: trabajan mejor cuando forman parte del mismo proceso.',
    icon: LayoutTemplate,
  },
  {
    year: '2025 - Pres.',
    title: 'Tecnicatura en Programación UTN - MDP',
    description: 'Consolidé mis fundamentos en desarrollo de software.',
    icon: GraduationCap,
  },
  {
    year: '2025 - Pres.',
    title: 'Productos propios',
    description: 'lumus-control y brewmenu: los diseño, programo y mantengo en producción.',
    icon: Package,
  },
  {
    year: 'Ene 2026 - Pres.',
    title: 'Co-creador & desarrollador · BondiMDP',
    description: 'PWA de transporte público en tiempo real para Mar del Plata, con más de 21.000 usuarios orgánicos.',
    icon: Bus,
  },
  {
    year: 'Sep 2026 - Pres.',
    title: 'Full Stack Engineer · Grupo Becon',
    description: 'Full-time, en Mar del Plata.',
    icon: Briefcase,
  },
];

export function Journey() {
  return (
    <section className="home-section journey-section" id="journey">
      <div className="journey-sticky-label">
        <span className="section-num">05 / Trayectoria</span>
      </div>
      <div className="journey-body">
        <h2 className="section-heading">Un criterio de producto construido desde distintas disciplinas</h2>
        <p className="journey-intro">
          Pasé por la informática, el arte y el diseño antes de dedicarme al desarrollo de software. Esa mezcla es la que hoy me permite pensar tu producto de punta a punta: negocio, experiencia y código, no solo una parte.
        </p>
        <div className="journey-timeline">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <article key={`${item.year}-${item.title}`} className="journey-item">
                <span className="journey-year">{item.year}</span>
                <div className="journey-content">
                  <h3>
                    <Icon size={19} className="timeline-icon" aria-hidden="true" />
                    {item.title}
                  </h3>
                  <p>{item.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
