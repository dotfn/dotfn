'use client';

import { useState } from 'react';
import {
  Brain,
  Code,
  Layers,
  Lightbulb,
  MapPin,
  PenTool,
  RefreshCw,
  RotateCw,
  Search,
  Smartphone,
  Sparkle,
  Terminal,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

interface Power {
  frontTitle: string;
  role: string;
  backTitle: string;
  backDesc: string;
  bullets: { icon: LucideIcon; text: string }[];
  stats: string[];
  illustration: string;
}

const powers: Power[] = [
  {
    frontTitle: 'Voy al problema',
    role: 'Product Thinking',
    backTitle: 'Hablo con quien lo sufre antes de escribir código',
    backDesc: 'BondiMDP nació de detectar exactamente dónde la app existente le fallaba a la gente.',
    bullets: [
      { icon: Search, text: 'Research y validación con usuarios reales de Mar del Plata' },
      { icon: MapPin, text: 'Arribos y recorridos en tiempo real vía geolocalización' },
      { icon: Smartphone, text: 'Adopción orgánica, cero gasto en marketing' },
    ],
    stats: ['21k+ usuarios únicos', '+87k sesiones'],
    illustration: '/assets/iconografia/Idea.svg',
  },
  {
    frontTitle: 'Construyo de punta a punta',
    role: 'Full Stack Engineer',
    backTitle: 'Research, Figma, React/Next.js y deploy, sin handoff',
    backDesc: 'Diseño y desarrollo salen de la misma cabeza: sin fricción entre equipos.',
    bullets: [
      { icon: PenTool, text: 'Diseño y prototipo en Figma antes de escribir código' },
      { icon: Code, text: 'Programo el producto completo: React, Next.js, Astro' },
      { icon: Layers, text: 'Cero handoff: la misma persona diseña y construye' },
    ],
    stats: ['PWA en producción', 'React · Next.js · Astro'],
    illustration: '/assets/iconografia/Under-construction.svg',
  },
  {
    frontTitle: 'IA donde suma, humano que decide',
    role: 'IA & Tooling',
    backTitle: 'Agentes para ir rápido; yo reviso y decido cada línea que sale',
    backDesc: 'En la Hackathon Cursor MdP llevamos un problema real de la agroindustria a una solución funcional en menos de 6 horas.',
    bullets: [
      { icon: Sparkle, text: 'Uso Claude, Cursor y agentes para prototipar y programar más rápido' },
      { icon: RefreshCw, text: 'Automatizo tareas repetitivas con scripts y APIs propias' },
      { icon: Brain, text: 'Reviso y decido yo cada línea antes de shippear' },
    ],
    stats: ['Hackathon Cursor MdP', 'Menos de 6 h'],
    illustration: '/assets/iconografia/Magic offer.svg',
  },
  {
    frontTitle: 'Mido e itero',
    role: 'Producto vivo',
    backTitle: 'Usuarios reales, no supuestos',
    backDesc: 'Lo que sale a producción se mide con uso real y se ajusta en base a eso.',
    bullets: [
      { icon: Wrench, text: 'BondiMDP: feedback mientras cargan los datos y aviso si la información puede estar desactualizada' },
      { icon: Lightbulb, text: 'lumus-control: lámparas WiZ por red local, sin nube (Mac/Win/Linux)' },
      { icon: Terminal, text: 'brewmenu: monitorea Homebrew desde la barra de menú' },
    ],
    stats: ['lumus-control', 'brewmenu'],
    illustration: '/assets/iconografia/Launch.svg',
  },
];

export function Focus() {
  const [flipped, setFlipped] = useState<number[]>([]);

  return (
    <section className="home-section">
      <span className="section-num">02 / Cómo Trabajo</span>
      <h2 className="section-heading">Lo que sumo a tu producto</h2>

      <div className="powers-grid">
        {powers.map((power, index) => {
          const isFlipped = flipped.includes(index);
          return (
            <button
              key={power.frontTitle}
              type="button"
              className={`power-card ${isFlipped ? 'is-flipped' : ''}`}
              aria-pressed={isFlipped}
              aria-label={`${power.frontTitle}, tocá para ver ${isFlipped ? 'la frente' : 'más'}`}
              onClick={() =>
                setFlipped((current) =>
                  current.includes(index) ? current.filter((item) => item !== index) : [...current, index],
                )
              }
            >
              <span className="power-card-inner">
                <span className="power-face power-front">
                  <Sparkle size={14} className="power-sparkle power-sparkle-a" aria-hidden="true" />
                  <Sparkle size={10} className="power-sparkle power-sparkle-b" aria-hidden="true" />
                  <span className="power-front-title">{power.frontTitle}</span>
                  <span className="power-illustration">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={power.illustration} alt="" className="power-icon" loading="lazy" />
                  </span>
                  <span className="power-hint">
                    <RotateCw size={12} aria-hidden="true" />
                    Tocá para ver más
                  </span>
                  <span className="power-role">{power.role}</span>
                </span>

                <span className="power-face power-back">
                  <span className="power-back-title">{power.backTitle}</span>
                  <span className="power-back-desc">{power.backDesc}</span>
                  <ul className="power-bullets">
                    {power.bullets.map((bullet) => {
                      const Icon = bullet.icon;
                      return (
                        <li key={bullet.text}>
                          <Icon size={14} className="power-bullet-icon" aria-hidden="true" />
                          <span>{bullet.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                  <span className="power-stats">
                    {power.stats.map((stat) => (
                      <span key={stat} className="power-stat">
                        {stat}
                      </span>
                    ))}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
