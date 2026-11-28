import {
  Briefcase,
  Bus,
  GraduationCap,
  LayoutTemplate,
  Package,
  Terminal,
  Video,
  type LucideIcon,
} from 'lucide-react';

interface JourneyItem {
  year: string;
  title: string;
  description: string;
  icon: LucideIcon;
  current?: boolean;
}

const ITEMS: JourneyItem[] = [
  {
    year: 'Sep 2026 – Pres.',
    title: 'Full Stack Engineer · Grupo Becon',
    description: 'Full-time, en Mar del Plata.',
    icon: Briefcase,
    current: true,
  },
  {
    year: 'Ene 2026 – Pres.',
    title: 'Co-creador & desarrollador · BondiMDP',
    description:
      'PWA de transporte público en tiempo real para Mar del Plata, con más de 21.000 usuarios orgánicos.',
    icon: Bus,
    current: true,
  },
  {
    year: '2025 – Pres.',
    title: 'Productos propios',
    description: 'lumus-control y brewmenu: los diseño, programo y mantengo en producción.',
    icon: Package,
  },
  {
    year: '2025 – Pres.',
    title: 'Tecnicatura en Programación UTN - MDP',
    description: 'Consolidé mis fundamentos en desarrollo de software.',
    icon: GraduationCap,
  },
  {
    year: '2019 – 2022',
    title: 'Licenciatura en Diseño Multimedial (UNLP - FDA)',
    description:
      'Profundicé en diseño de interfaces, experiencia de usuario, prototipado y desarrollo interactivo. Fue la etapa donde entendí que el diseño y la tecnología no compiten: trabajan mejor cuando forman parte del mismo proceso.',
    icon: LayoutTemplate,
  },
  {
    year: '2018',
    title: 'Artes Audiovisuales (UNLP - FDA)',
    description:
      'Exploré la narrativa, el lenguaje visual y la comunicación. Aprendí que toda experiencia transmite un mensaje, incluso cuando el espectador no lo percibe de forma consciente.',
    icon: Video,
  },
  {
    year: '2018',
    title: 'Licenciatura en Informática (UNLP - FI)',
    description:
      'Mi primer acercamiento a la programación y al pensamiento lógico. Descubrí cómo descomponer problemas y construir soluciones paso a paso.',
    icon: Terminal,
  },
];

export function Journey() {
  return (
    <section
      id="journey"
      className="mx-auto max-w-[1160px] px-4 py-16 sm:px-6 sm:py-24 lg:px-12"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <span className="block font-[family-name:var(--font-mono)] text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-ink)]">
            05 / Trayectoria
          </span>
          <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[var(--ink-primary)]">
            Un criterio de producto construido desde distintas disciplinas
          </h2>
          <p className="mt-4 max-w-[40ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
            Pasé por la informática, el arte y el diseño antes de dedicarme al desarrollo de
            software. Esa mezcla es la que hoy me permite pensar tu producto de punta a punta:
            negocio, experiencia y código, no solo una parte.
          </p>
        </div>

        <ol className="relative border-l border-[var(--border-subtle)] pl-6">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={`${item.year}-${item.title}`} className="relative pb-10 last:pb-0">
                <span
                  aria-hidden="true"
                  className={
                    item.current
                      ? 'absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[var(--accent-fill)] bg-[var(--accent-fill)]'
                      : 'absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-[var(--accent-ink)] bg-[var(--surface-canvas)]'
                  }
                />
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <h3 className="inline-flex items-center gap-2 text-lg font-bold leading-snug tracking-[-0.015em] text-[var(--ink-primary)]">
                    <Icon size={17} className="shrink-0 text-[var(--accent-ink)]" aria-hidden="true" />
                    <span>{item.title}</span>
                  </h3>
                  <span className="tabular-nums shrink-0 font-[family-name:var(--font-mono)] text-xs font-semibold text-[var(--accent-ink)]">
                    {item.year}
                  </span>
                </div>
                <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {item.description}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
