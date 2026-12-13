'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { AnimatePresence, m } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { JourneyLogoBadge, type JourneyLogoKey } from '@/components/logos/journey-logos';
import { Button } from '@/components/ui/button';
import { SectionHeader } from '@/components/ui/section-header';
import { GSAP_ENTER, MOTION_DUR, MOTION_EASE, MOTION_SPRING } from '@/lib/motion';
import { localizePath, type Locale } from '@/lib/i18n/config';
import { useLocale } from '@/components/i18n/locale-provider';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type LaneKey = 'profesional' | 'academico';
type LabelPlacement = 'inside' | 'left' | 'right';
type MilestoneTier = 'software' | 'prototype' | 'field' | 'continuous' | 'academic';

interface JourneyLink {
  label: string;
  href: string;
  external?: boolean;
}

interface JourneyMilestone {
  id: string;
  lane: LaneKey;
  tier: MilestoneTier;
  track: number;
  logoKey: JourneyLogoKey;
  title: string;
  barLabel: string;
  labelPlacement: LabelPlacement;
  role: string;
  summary: string;
  cardDetail: string;
  links: JourneyLink[];
  shortDetail?: string;
  yearRange: string;
  compactYear?: string;
  startYear: number;
  endYear: number;
  current?: boolean;
  pointMilestone?: boolean;
}

const TIMELINE_START = 2018;
const TIMELINE_END = 2027;
const TIMELINE_SPAN = TIMELINE_END - TIMELINE_START;
const YEAR_TICKS = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] as const;
const MOBILE_YEAR_TICKS = [2018, 2020, 2022, 2024, 2026] as const;

const PROFESSIONAL_ITEMS: JourneyMilestone[] = [
  {
    id: 'grupo-becon',
    lane: 'profesional',
    tier: 'software',
    track: 0,
    logoKey: 'grupo-becon',
    title: 'Grupo Becon',
    barLabel: 'Grupo Becon',
    labelPlacement: 'left',
    role: 'Full Stack Engineer',
    summary: 'Software a medida para la operación del grupo.',
    cardDetail:
      'División de tecnología de un grupo con construcción, inmobiliaria y consultoría. Lidero la digitalización de la operación: gestión de obras, CRM comercial con IA, APIs internas y las webs de tres unidades de negocio.',
    links: [
      { label: 'grupobecon.com.ar', href: 'https://grupobecon.com.ar/', external: true },
      { label: 'Ver en CV', href: '/cv' },
    ],
    yearRange: 'Sep 2026 – Actualidad',
    compactYear: 'Sep 2026 – Hoy',
    startYear: 2026 + 8 / 12,
    endYear: 2027,
    current: true,
  },
  {
    id: 'peba',
    lane: 'profesional',
    tier: 'software',
    // Its own row (every other track is busy in Sep–Oct 2026), above the continuous band.
    track: 4,
    logoKey: 'peba',
    title: 'PEBa',
    barLabel: 'PEBa · Docencia',
    labelPlacement: 'left',
    role: 'Docente · IA para Emprendedores',
    summary: 'Curso de IA para 20 emprendedores de la ciudad.',
    cardDetail:
      '8 clases virtuales para 20 emprendedores, con Mar del Plata Dev y la Municipalidad de General Pueyrredon. Cada uno se llevó su negocio listo para trabajar con IA: cliente ideal, respuestas a sus consultas frecuentes y plan de contenido y web.',
    links: [
      { label: 'mardelplata.gob.ar/Educacion', href: 'https://mardelplata.gob.ar/Educacion', external: true },
      { label: 'Ver en CV', href: '/cv' },
    ],
    yearRange: 'Sep – Oct 2026',
    startYear: 2026 + 8 / 12,
    endYear: 2026 + 10 / 12,
    pointMilestone: true,
  },
  {
    id: 'bondimdp',
    lane: 'profesional',
    tier: 'software',
    track: 1,
    logoKey: 'bondimdp',
    title: 'BondiMDP',
    barLabel: 'BondiMDP',
    labelPlacement: 'left',
    role: 'Cofundador & Frontend',
    summary: 'PWA de colectivos en vivo.',
    cardDetail:
      'PWA gratuita en tiempo real (50 líneas y +500 paradas). 22.893 usuarios en 90 días, 100% orgánica y ganadora en ATiCMA Awards 2026.',
    links: [
      { label: 'Ver caso de estudio', href: '/proyectos/bondimdp' },
      { label: 'bondimdp.com.ar', href: 'https://bondimdp.com.ar', external: true },
    ],
    yearRange: 'Ene 2026 – Actualidad',
    compactYear: 'Ene 2026 – Hoy',
    startYear: 2026.0,
    endYear: 2027,
    current: true,
  },
  {
    id: 'productos-propios',
    lane: 'profesional',
    tier: 'software',
    track: 2,
    logoKey: 'productos-propios',
    title: 'Productos propios',
    barLabel: 'Productos propios',
    labelPlacement: 'inside',
    role: 'dotfn',
    summary: 'dotphin, macroblank, lumus-control y brewmenu.',
    cardDetail:
      'Herramientas diseñadas y programadas en solitario en producción: dotphin (macOS), dotfn-macroblank (3D), lumus-control y brewmenu.',
    links: [{ label: 'Ver proyectos', href: '/proyectos' }],
    yearRange: '2025 – Actualidad',
    compactYear: '2025 – Hoy',
    startYear: 2025.0,
    endYear: 2027,
    current: true,
  },
  {
    id: 'freelance',
    lane: 'profesional',
    tier: 'software',
    track: 3,
    logoKey: 'freelance',
    title: 'Freelance',
    barLabel: 'Freelance',
    labelPlacement: 'inside',
    role: 'Sitios web locales',
    summary:
      'Sitios para pequeños negocios: Graciela Soria (Joyería y Orfebrería, MdP) y otros sitios para comercios locales.',
    cardDetail:
      'Diseño y desarrollo a medida para pequeños negocios de Mar del Plata, incluyendo Graciela Soria (Joyería y Orfebrería).',
    links: [{ label: 'gracielasoria.com', href: 'https://gracielasoria.com', external: true }],
    yearRange: '2023 – Actualidad',
    compactYear: '2023 – Hoy',
    startYear: 2023.0,
    endYear: 2027,
    current: true,
  },
  {
    id: 'menu-r',
    lane: 'profesional',
    tier: 'prototype',
    track: 0,
    logoKey: 'menu-r',
    title: 'menu-r',
    barLabel: 'menu-r (prototipo)',
    labelPlacement: 'left',
    role: 'Prototipo · repo privado',
    summary: 'Carta digital en mesa con pedidos a caja (prototipo).',
    cardDetail:
      'Idea nacida en cocina: carta digital en mesa con envío directo de pedidos a caja y control de salón para el local (repo privado).',
    links: [{ label: 'Ver detalle en CV', href: '/cv' }],
    yearRange: 'Dic 2024',
    startYear: 2024 + 11 / 12,
    endYear: 2025.0,
    pointMilestone: true,
  },
  {
    id: 'gastronomia',
    lane: 'profesional',
    tier: 'field',
    track: 2,
    logoKey: 'gastronomia',
    title: 'Gastronomía',
    barLabel: 'Gastronomía',
    labelPlacement: 'inside',
    role: 'Camarero, caja y cocina',
    summary: 'Atención al cliente, caja y cocina bajo presión.',
    cardDetail:
      'Trabajo directo en el terreno en Mar del Plata: trato con clientes, manejo de caja y cocina bajo presión. De ahí nació menu-r.',
    links: [{ label: 'Ver recorrido en CV', href: '/cv' }],
    yearRange: 'Med. 2021 – 2024',
    startYear: 2021.5,
    endYear: 2024 + 10 / 12,
  },
  {
    id: 'autoformacion',
    lane: 'profesional',
    tier: 'continuous',
    // Always the last row of the lane: the dashed band closes it.
    track: 5,
    logoKey: 'autoformacion',
    title: 'Autoformación',
    barLabel: 'Autoformación · aprendizaje continuo',
    labelPlacement: 'inside',
    role: 'Continua',
    summary: 'Frontend, sistemas de diseño, IA y agentes.',
    cardDetail:
      'Aprendizaje diario continuo: arquitectura frontend, sistemas de diseño, más de 10 años en Linux, automatización e ingeniería con IA.',
    links: [{ label: 'Leer sobre mí', href: '/about' }],
    yearRange: 'Continua',
    compactYear: 'Continua',
    startYear: 2018.0,
    endYear: 2027,
    current: true,
  },
];

const ACADEMIC_ITEMS: JourneyMilestone[] = [
  {
    id: 'utn',
    lane: 'academico',
    tier: 'academic',
    track: 0,
    logoKey: 'utn',
    title: 'UTN',
    barLabel: 'UTN · MdP',
    labelPlacement: 'inside',
    role: 'Tecnicatura en Programación',
    summary: 'Mar del Plata: arquitectura, algoritmos e ingeniería de software.',
    cardDetail:
      'Universidad Tecnológica Nacional, Regional Mar del Plata. Algoritmos, estructuras de datos, arquitectura e ingeniería de software.',
    links: [{ label: 'mdp.utn.edu.ar', href: 'https://mdp.utn.edu.ar/', external: true }],
    shortDetail: 'Tec. en Programación · algoritmos e ingeniería',
    yearRange: '2025 – 2026',
    compactYear: '2025 – 2026',
    startYear: 2025.0,
    endYear: 2026.5,
  },
  {
    id: 'diseno-multimedial',
    lane: 'academico',
    tier: 'academic',
    track: 0,
    logoKey: 'diseno-multimedial',
    title: 'UNLP',
    barLabel: 'UNLP · Diseño Multimedial',
    labelPlacement: 'inside',
    role: 'Lic. en Diseño Multimedial',
    summary:
      'Facultad de Artes (3 años): interfaces, UX, prototipado y videojuego con alfombra sensorizada (+100 personas).',
    cardDetail:
      'Facultad de Artes, UNLP (3 años cursados). Interfaces, UX, prototipado y videojuego con alfombra sensorizada (+100 asistentes).',
    links: [{ label: 'fda.unlp.edu.ar', href: 'https://fda.unlp.edu.ar/', external: true }],
    shortDetail: 'Diseño Multimedial · UX y juego con sensores',
    yearRange: '2019 – 2022',
    compactYear: '2019 – 2022',
    startYear: 2019.0,
    endYear: 2022.9,
  },
  {
    id: 'artes-audiovisuales',
    lane: 'academico',
    tier: 'academic',
    track: 1,
    logoKey: 'artes-audiovisuales',
    title: 'UNLP',
    barLabel: 'UNLP · Artes Audiovisuales',
    labelPlacement: 'right',
    role: 'Artes Audiovisuales',
    summary: 'Facultad de Artes (1 año): narrativa visual, ritmo y composición digital.',
    cardDetail:
      'Facultad de Artes, UNLP (1 año cursado). Narrativa visual, montaje, ritmo audiovisual y composición digital.',
    links: [{ label: 'fda.unlp.edu.ar', href: 'https://fda.unlp.edu.ar/', external: true }],
    shortDetail: 'Artes Audiovisuales · ritmo y composición',
    yearRange: '2018',
    compactYear: '2018',
    startYear: 2018.0,
    endYear: 2018.9,
  },
  {
    id: 'informatica',
    lane: 'academico',
    tier: 'academic',
    track: 2,
    logoKey: 'informatica',
    title: 'UNLP',
    barLabel: 'UNLP · Informática',
    labelPlacement: 'right',
    role: 'Lic. en Informática',
    summary: 'Facultad de Informática (1 cuatrimestre): lógica de programación y estructuras.',
    cardDetail:
      'Facultad de Informática, UNLP (1 cuatrimestre cursado). Fundamentos de lógica de programación y estructuras de datos.',
    links: [{ label: 'info.unlp.edu.ar', href: 'https://www.info.unlp.edu.ar/', external: true }],
    shortDetail: 'Lic. en Informática · lógica y estructuras',
    yearRange: '2018',
    compactYear: '2018',
    startYear: 2018.0,
    endYear: 2018.55,
  },
];

type MilestoneText = Pick<
  JourneyMilestone,
  'barLabel' | 'role' | 'summary' | 'cardDetail' | 'links' | 'yearRange'
> &
  Partial<Pick<JourneyMilestone, 'title' | 'shortDetail' | 'compactYear'>>;

// English copy per milestone id; dates, tracks and geometry stay in the Spanish source above.
const MILESTONES_EN: Record<string, MilestoneText> = {
  'grupo-becon': {
    barLabel: 'Grupo Becon',
    role: 'Full Stack Engineer',
    summary: "Custom software for the group's operations.",
    cardDetail:
      'Technology division of a group with construction, real estate and consulting. I lead the digitalization of its operations: construction management, a sales CRM with AI, internal APIs and the websites of three business units.',
    links: [
      { label: 'grupobecon.com.ar', href: 'https://grupobecon.com.ar/', external: true },
      { label: 'See on CV', href: '/cv' },
    ],
    yearRange: 'Sep 2026 – Present',
    compactYear: 'Sep 2026 – Now',
  },
  peba: {
    barLabel: 'PEBa · Teaching',
    role: 'Instructor · AI for Entrepreneurs',
    summary: 'AI course for 20 local entrepreneurs.',
    cardDetail:
      '8 virtual classes for 20 entrepreneurs, with Mar del Plata Dev and the Municipality of General Pueyrredon. Each one left with their business ready to work with AI: ideal customer, answers to their frequent questions and a content and web plan.',
    links: [
      { label: 'mardelplata.gob.ar/Educacion', href: 'https://mardelplata.gob.ar/Educacion', external: true },
      { label: 'See on CV', href: '/cv' },
    ],
    yearRange: 'Sep – Oct 2026',
  },
  bondimdp: {
    barLabel: 'BondiMDP',
    role: 'Co-founder & Frontend',
    summary: 'Live bus arrivals PWA.',
    cardDetail:
      'Free real-time transit PWA (50 lines, 500+ stops). 22,893 active users in 90 days, 100% organic, ATiCMA Awards 2026 winner.',
    links: [
      { label: 'View case study', href: '/proyectos/bondimdp' },
      { label: 'bondimdp.com.ar', href: 'https://bondimdp.com.ar', external: true },
    ],
    yearRange: 'Jan 2026 – Present',
    compactYear: 'Jan 2026 – Now',
  },
  'productos-propios': {
    title: 'Own products',
    barLabel: 'Own products',
    role: 'dotfn',
    summary: 'dotphin, macroblank, lumus-control and brewmenu.',
    cardDetail:
      'Production tools designed and shipped solo: dotphin (macOS), dotfn-macroblank (3D), lumus-control and brewmenu.',
    links: [{ label: 'See all projects', href: '/proyectos' }],
    yearRange: '2025 – Present',
    compactYear: '2025 – Now',
  },
  freelance: {
    barLabel: 'Freelance',
    role: 'Local websites',
    summary:
      'Sites for small businesses: Graciela Soria (jewelry and goldsmithing, MdP) and other sites for local shops.',
    cardDetail:
      'Custom websites designed and built for small local businesses in Mar del Plata, including Graciela Soria.',
    links: [{ label: 'gracielasoria.com', href: 'https://gracielasoria.com', external: true }],
    yearRange: '2023 – Present',
    compactYear: '2023 – Now',
  },
  'menu-r': {
    barLabel: 'menu-r (prototype)',
    role: 'Prototype · private repo',
    summary: 'Digital table menu with orders to the register (prototype).',
    cardDetail:
      'Born in the kitchen: a digital table menu sending orders straight to the register with dining-room controls (private repo).',
    links: [{ label: 'See on CV', href: '/cv' }],
    yearRange: 'Dec 2024',
  },
  gastronomia: {
    title: 'Hospitality',
    barLabel: 'Hospitality',
    role: 'Waiter, register and kitchen',
    summary: 'Customers, register and kitchen, under pressure.',
    cardDetail:
      'Hands-on work in Mar del Plata: serving customers, register and fast kitchen pace under pressure. Where menu-r came from.',
    links: [{ label: 'See on CV', href: '/cv' }],
    yearRange: 'Mid 2021 – 2024',
  },
  autoformacion: {
    title: 'Self-taught',
    barLabel: 'Self-taught · always learning',
    role: 'Ongoing',
    summary: 'Frontend, design systems, AI and agents.',
    cardDetail:
      'Continuous daily learning: frontend architecture, design systems, 10+ years on Linux, automation and AI engineering.',
    links: [{ label: 'Read about me', href: '/about' }],
    yearRange: 'Ongoing',
    compactYear: 'Ongoing',
  },
  utn: {
    barLabel: 'UTN · MdP',
    role: 'Associate Degree in Programming',
    summary: 'Mar del Plata: architecture, algorithms and software engineering.',
    cardDetail:
      'Universidad Tecnológica Nacional, Mar del Plata. Algorithms, data structures, architecture and software engineering.',
    links: [{ label: 'mdp.utn.edu.ar', href: 'https://mdp.utn.edu.ar/', external: true }],
    shortDetail: 'Programming degree · algorithms and engineering',
    yearRange: '2025 – 2026',
    compactYear: '2025 – 2026',
  },
  'diseno-multimedial': {
    barLabel: 'UNLP · Multimedia Design',
    role: 'B.A. in Multimedia Design',
    summary:
      'School of Arts (3 years): interfaces, UX, prototyping and a sensor-mat video game (100+ players).',
    cardDetail:
      'School of Arts, UNLP (3 years completed). Interfaces, UX, prototyping and an interactive sensor-mat video game (100+ players).',
    links: [{ label: 'fda.unlp.edu.ar', href: 'https://fda.unlp.edu.ar/', external: true }],
    shortDetail: 'Multimedia Design · UX and a sensor game',
    yearRange: '2019 – 2022',
  },
  'artes-audiovisuales': {
    barLabel: 'UNLP · Audiovisual Arts',
    role: 'Audiovisual Arts',
    summary: 'School of Arts (1 year): visual storytelling, rhythm and digital composition.',
    cardDetail:
      'School of Arts, UNLP (1 year completed). Visual storytelling, editing, audiovisual rhythm and digital composition.',
    links: [{ label: 'fda.unlp.edu.ar', href: 'https://fda.unlp.edu.ar/', external: true }],
    shortDetail: 'Audiovisual Arts · rhythm and composition',
    yearRange: '2018',
  },
  informatica: {
    barLabel: 'UNLP · Computer Science',
    role: 'B.S. in Computer Science',
    summary: 'School of Computer Science (1 semester): programming logic and data structures.',
    cardDetail:
      'School of Computer Science, UNLP (1 semester). Foundations of programming logic and data structures.',
    links: [{ label: 'info.unlp.edu.ar', href: 'https://www.info.unlp.edu.ar/', external: true }],
    shortDetail: 'Computer Science · logic and structures',
    yearRange: '2018',
  },
};

function localizeItems(items: JourneyMilestone[], locale: Locale): JourneyMilestone[] {
  if (locale === 'es') return items;
  return items.map((item) => ({ ...item, ...MILESTONES_EN[item.id] }));
}

const JOURNEY_COPY = {
  es: {
    title: 'Producto, diseño y código',
    description: 'Del diseño multimedial a ingeniería full stack.',
    cv: 'Ver CV completo',
    timeline: 'Línea de tiempo profesional y académica 2018 a 2026',
    professional: 'Profesional',
    academic: 'Académico',
    milestones: 'Hitos profesionales',
    education: 'Formación académica',
    freelanceLead: 'Sitios para pequeños negocios:',
    freelanceTail: 'y otros sitios para comercios locales.',
    gracielaTitle: 'Graciela Soria, Joyería y Orfebrería en Mar del Plata',
    gracielaAlt: 'Captura del sitio web de Graciela Soria, Joyería y Orfebrería en Mar del Plata',
  },
  en: {
    title: 'Product, design and code',
    description: 'From multimedia design to full stack engineering.',
    cv: 'See the full CV',
    timeline: 'Professional and academic timeline, 2018 to 2026',
    professional: 'Professional',
    academic: 'Academic',
    milestones: 'Professional milestones',
    education: 'Education',
    freelanceLead: 'Sites for small businesses:',
    freelanceTail: 'and other sites for local shops.',
    gracielaTitle: 'Graciela Soria, jewelry and goldsmithing in Mar del Plata',
    gracielaAlt: 'Screenshot of the Graciela Soria website, a jewelry and goldsmithing studio in Mar del Plata',
  },
};

function getYearPercent(year: number): number {
  return ((year - TIMELINE_START) / TIMELINE_SPAN) * 100;
}

function getBarGeometry(startYear: number, endYear: number): { leftPct: number; widthPct: number } {
  const leftPct = ((startYear - TIMELINE_START) / TIMELINE_SPAN) * 100;
  const widthPct = ((endYear - startYear) / TIMELINE_SPAN) * 100;
  return { leftPct, widthPct };
}

function groupByTrack(items: JourneyMilestone[]): JourneyMilestone[][] {
  const maxTrack = items.reduce((max, item) => Math.max(max, item.track), 0);
  return Array.from({ length: maxTrack + 1 }, (_, trackIdx) =>
    items.filter((item) => item.track === trackIdx),
  );
}

function getDesktopBarClasses(tier: MilestoneTier, isHovered: boolean): string {
  switch (tier) {
    case 'software':
      return isHovered
        ? 'bg-[var(--accent-soft)] ring-1 ring-inset ring-[var(--accent-fill)]'
        : 'bg-[var(--accent-soft)] ring-1 ring-inset ring-[var(--accent-border)]';
    case 'prototype':
      return isHovered
        ? 'border border-dashed border-[var(--accent-fill)] bg-[var(--accent-soft)]'
        : 'border border-dashed border-[var(--accent-border)] bg-[var(--surface-raised)]';
    case 'field':
      return isHovered
        ? 'bg-[var(--surface-subtle)] ring-1 ring-inset ring-[var(--border-strong)]'
        : 'bg-[var(--surface-subtle)] ring-1 ring-inset ring-[var(--border-subtle)]';
    case 'continuous':
      return isHovered
        ? 'border border-l-0 border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] rounded-l-none'
        : 'border border-l-0 border-dashed border-[var(--border-subtle)] bg-[var(--surface-canvas)] rounded-l-none';
    case 'academic':
      return isHovered
        ? 'bg-[var(--surface-raised)] ring-1 ring-inset ring-[var(--accent-ink)]'
        : 'bg-[var(--surface-raised)] ring-1 ring-inset ring-[var(--border-strong)]';
  }
}

function getMobileBarClass(tier: MilestoneTier): string {
  switch (tier) {
    case 'software':
      return 'bg-[var(--accent-fill)]';
    case 'prototype':
      return 'border border-dashed border-[var(--accent-fill)] bg-[var(--accent-soft)]';
    case 'field':
      return 'bg-[var(--border-subtle)]';
    case 'continuous':
      return 'border border-dashed border-[var(--border-strong)] bg-transparent';
    case 'academic':
      return 'bg-[var(--border-strong)]';
  }
}

const JOURNEY_PREVIEW_IMAGE: Partial<Record<string, { src: string; objectPosition?: string }>> = {
  bondimdp: { src: '/assets/bondimdp-poster-60.png', objectPosition: '50% 20%' },
  'productos-propios': { src: '/assets/macroblank-poster-60.png', objectPosition: '50% 30%' },
  freelance: { src: '/assets/graciela-soria-preview.webp', objectPosition: '50% 0%' },
};

const JOURNEY_CARD_W = 320;
const JOURNEY_CARD_H_EST = 210;
const JOURNEY_VIEWPORT_PAD = 12;
const JOURNEY_HEADER_CLEARANCE = 72;

interface JourneyCardPos {
  left: number;
  top?: number;
  bottom?: number;
  placement: 'above' | 'below';
  originX: number;
}

function computeJourneyCardPos(anchor: HTMLElement, hasPreviewImage: boolean): JourneyCardPos {
  const rect = anchor.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const estH = hasPreviewImage ? JOURNEY_CARD_H_EST + 96 : JOURNEY_CARD_H_EST;
  const preferredLeft = rect.left;
  const left = Math.max(
    JOURNEY_VIEWPORT_PAD,
    Math.min(vw - JOURNEY_CARD_W - JOURNEY_VIEWPORT_PAD, preferredLeft),
  );
  const originX = Math.max(20, Math.min(JOURNEY_CARD_W - 20, rect.left - left + Math.min(rect.width / 2, 24)));
  const spaceAbove = rect.top - JOURNEY_HEADER_CLEARANCE;
  const spaceBelow = vh - rect.bottom - JOURNEY_VIEWPORT_PAD;
  const placement: 'above' | 'below' =
    spaceAbove >= estH || spaceAbove >= spaceBelow ? 'above' : 'below';

  if (placement === 'above') {
    const bottom = Math.max(JOURNEY_VIEWPORT_PAD, vh - rect.top + 10);
    return { left, bottom, placement, originX };
  }
  const top = Math.min(vh - estH - JOURNEY_VIEWPORT_PAD, rect.bottom + 10);
  return { left, top: Math.max(JOURNEY_HEADER_CLEARANCE, top), placement, originX };
}

const subscribeClient = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

function JourneyHoverCard({
  item,
  locale,
  pos,
  cardRef,
  onEnter,
  onLeave,
  onNavigate,
}: {
  item: JourneyMilestone | null;
  locale: Locale;
  pos: JourneyCardPos | null;
  cardRef: React.RefObject<HTMLDivElement | null>;
  onEnter: () => void;
  onLeave: () => void;
  onNavigate: () => void;
}) {
  const isClient = useSyncExternalStore(subscribeClient, getClientTrue, getServerFalse);
  if (!isClient) return null;

  const isAbove = (pos?.placement ?? 'above') === 'above';
  const preview = item ? JOURNEY_PREVIEW_IMAGE[item.id] : undefined;
  const isAccentTone = Boolean(item && (item.current || item.tier === 'software'));

  return createPortal(
    <AnimatePresence>
      {item && pos ? (
        <m.div
          key={item.id}
          ref={cardRef}
          role="dialog"
          aria-label={`${item.title} · ${item.role}`}
          onMouseEnter={onEnter}
          onMouseLeave={onLeave}
          initial={{
            opacity: 0,
            scale: 0.28,
            y: isAbove ? 12 : -12,
            rotate: isAbove ? -2.5 : 2.5,
            filter: 'blur(3px)',
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            rotate: 0,
            filter: 'blur(0px)',
            transition: {
              scale: MOTION_SPRING.lift,
              y: MOTION_SPRING.lift,
              rotate: MOTION_SPRING.lift,
              opacity: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
              filter: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
            },
          }}
          exit={{
            opacity: 0,
            scale: 0.28,
            y: isAbove ? 10 : -10,
            rotate: isAbove ? 2 : -2,
            filter: 'blur(3px)',
            transition: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
          }}
          style={{
            left: pos.left,
            top: pos.top,
            bottom: pos.bottom,
            width: JOURNEY_CARD_W,
            transformOrigin: isAbove
              ? `${pos.originX}px calc(100% + 12px)`
              : `${pos.originX}px -12px`,
          }}
          className="journey-hover-surface fixed z-[72] overflow-hidden rounded-[var(--radius-md)] will-change-transform"
        >
          {/* Optional real visual preview strip for shipped web products */}
          {preview ? (
            <div className="relative h-24 w-full overflow-hidden border-b border-[var(--hairline)] bg-[var(--surface-canvas)]">
              <Image
                src={preview.src}
                alt=""
                fill
                sizes="320px"
                className="object-cover"
                style={{ objectPosition: preview.objectPosition ?? '50% 20%' }}
              />
            </div>
          ) : null}

          {/* Tinted tactile header stage */}
          <div
            data-tone={isAccentTone ? 'accent' : 'neutral'}
            className="journey-hover-header overflow-hidden border-b border-[var(--hairline)] px-4 py-3"
          >
            <div
              aria-hidden="true"
              className="drafting-grid pointer-events-none absolute inset-0 opacity-45"
            />
            <div className="relative flex items-center gap-3">
              <span className="shrink-0 shadow-[var(--shadow-sm)]">
                <JourneyLogoBadge logoKey={item.logoKey} size="thumb" highlighted decorative />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-[family-name:var(--font-sans)] text-[15px] font-bold leading-tight tracking-[-0.015em] text-[var(--ink-primary)]">
                    {item.title}
                  </p>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium leading-none',
                      item.current
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--surface-raised)] text-[var(--ink-muted)]',
                    )}
                  >
                    {item.current ? (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[var(--accent-fill)]"
                      />
                    ) : null}
                    <span>{item.compactYear ?? item.yearRange}</span>
                  </span>
                </div>
                <p className="mt-1 truncate font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-secondary)]">
                  {item.role}
                </p>
              </div>
            </div>
          </div>

          {/* Body context */}
          <div className="px-4 py-3">
            <p className="font-[family-name:var(--font-sans)] text-[13px] leading-[1.52] text-[var(--ink-secondary)]">
              {item.cardDetail}
            </p>
          </div>

          {/* Recessed link footer tray */}
          {item.links.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-[var(--hairline)] bg-[var(--surface-subtle)]/65 px-4 py-2.5">
              {item.links.map((link) =>
                link.external ? (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onNavigate}
                    className="link-underline inline-flex items-center gap-1 rounded-[var(--radius-xs)] font-[family-name:var(--font-sans)] text-xs font-semibold text-[var(--accent-ink)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    key={link.href}
                    href={localizePath(link.href, locale)}
                    onClick={onNavigate}
                    className="link-underline inline-flex items-center gap-1 rounded-[var(--radius-xs)] font-[family-name:var(--font-sans)] text-xs font-semibold text-[var(--accent-ink)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                  >
                    <span>{link.label}</span>
                    <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                ),
              )}
            </div>
          ) : null}
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

export function Journey() {
  const locale = useLocale();
  const t = JOURNEY_COPY[locale];
  const PROFESSIONAL = localizeItems(PROFESSIONAL_ITEMS, locale);
  const ACADEMIC = localizeItems(ACADEMIC_ITEMS, locale);
  const ALL_ITEMS = [...PROFESSIONAL, ...ACADEMIC];
  const LANES: { key: LaneKey; label: string; items: JourneyMilestone[] }[] = [
    { key: 'profesional', label: t.professional, items: PROFESSIONAL },
    { key: 'academico', label: t.academic, items: ACADEMIC },
  ];
  const scopeRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const anchorElRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [gracielaPreviewOpen, setGracielaPreviewOpen] = useState(false);
  const [cardPinned, setCardPinned] = useState(false);
  const [cardPos, setCardPos] = useState<JourneyCardPos | null>(null);
  const [previewTarget, setPreviewTarget] = useState<{
    id: string;
    surface: 'bar' | 'pro-icon' | 'academic';
  } | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openCard = useCallback(
    (id: string, surface: 'bar' | 'pro-icon' | 'academic', anchor: HTMLElement, pin = false) => {
      clearCloseTimer();
      anchorElRef.current = anchor;
      setHoveredId(id);
      setPreviewTarget({ id, surface });
      setCardPos(computeJourneyCardPos(anchor, Boolean(JOURNEY_PREVIEW_IMAGE[id])));
      if (pin) setCardPinned(true);
    },
    [clearCloseTimer],
  );

  const closeCardImmediate = useCallback(() => {
    clearCloseTimer();
    anchorElRef.current = null;
    setCardPinned(false);
    setHoveredId(null);
    setPreviewTarget(null);
    setCardPos(null);
  }, [clearCloseTimer]);

  const scheduleCloseCard = useCallback(() => {
    clearCloseTimer();
    if (cardPinned) return;
    closeTimerRef.current = window.setTimeout(() => {
      anchorElRef.current = null;
      setHoveredId(null);
      setPreviewTarget(null);
      setCardPos(null);
    }, 170);
  }, [clearCloseTimer, cardPinned]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  useEffect(() => {
    if (!previewTarget) return;
    const onScrollOrResize = () => {
      if (anchorElRef.current) {
        setCardPos(
          computeJourneyCardPos(
            anchorElRef.current,
            Boolean(previewTarget && JOURNEY_PREVIEW_IMAGE[previewTarget.id]),
          ),
        );
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCardImmediate();
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !cardRef.current?.contains(target) &&
        !anchorElRef.current?.contains(target)
      ) {
        closeCardImmediate();
      }
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [previewTarget, closeCardImmediate]);

  const activePreviewItem = previewTarget
    ? (ALL_ITEMS.find((item) => item.id === previewTarget.id) ?? null)
    : null;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-journey-heading]', {
          ...GSAP_ENTER,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '[data-journey-heading]',
            start: 'top 86%',
            once: true,
          },
        });
      });
    },
    { scope: scopeRef },
  );

  return (
    <section
      ref={scopeRef}
      id="trayectoria"
      className="mx-auto mt-[var(--section-y)] max-w-[1160px] scroll-mt-24 px-4 pb-0 sm:px-6 lg:px-12"
    >
      {/* TODO(nicolas): confirmar copy del título de Trayectoria */}
      <SectionHeader
        title={t.title}
        description={t.description}
        className="mb-2"
        dataAttr={{ 'data-journey-heading': '' }}
        action={
          <Button href={localizePath('/cv', locale)} variant="link" size="md">
            <span>{t.cv}</span>
            <ArrowRight
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
            />
          </Button>
        }
      />

      {/* Desktop shared-axis 2018 -> 2026 Gantt chart (>= 768px) */}
      <div
        role="region"
        aria-label={t.timeline}
        className="hidden md:block"
      >
        {/* Shared year axis */}
        <div className="flex items-end border-b border-[var(--hairline)] pb-1">
          <div className="hidden lg:block lg:w-24 lg:shrink-0 lg:pr-4" aria-hidden="true" />
          <div className="relative h-5 flex-1 font-[family-name:var(--font-mono)] text-xs font-medium text-[var(--ink-muted)] tabular-nums">
            {YEAR_TICKS.map((year) => (
              <span
                key={year}
                data-journey-tick={year}
                className="absolute top-0 leading-none"
                style={{ left: `${getYearPercent(year)}%` }}
              >
                {year}
              </span>
            ))}
          </div>
        </div>

        {/* Two horizontal lanes sharing exact vertical hairlines */}
        <div className="border-b border-[var(--hairline)]">
          {LANES.map((lane, laneIdx) => {
            const tracks = groupByTrack(lane.items);
            const laneHasPreview =
              previewTarget?.surface === 'bar' &&
              lane.items.some((item) => item.id === previewTarget.id);

            return (
              <div
                key={lane.key}
                className={cn(
                  'relative flex flex-col lg:flex-row lg:items-stretch',
                  laneIdx > 0 && 'border-t border-[var(--hairline)]',
                  laneHasPreview && 'z-20',
                )}
              >
                <div className="pt-2 lg:flex lg:w-24 lg:shrink-0 lg:items-center lg:py-1 lg:pr-4">
                  <span className="font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-secondary)]">
                    {lane.label}
                  </span>
                </div>

                <div className="relative flex-1 py-1">
                  {/* Vertical year hairlines aligned 1:1 with axis ticks */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                    {YEAR_TICKS.map((year) => (
                      <span
                        key={year}
                        className="absolute inset-y-0 w-px bg-[var(--hairline)]"
                        style={{ left: `${getYearPercent(year)}%` }}
                      />
                    ))}
                    <span className="absolute inset-y-0 right-0 w-px bg-[var(--hairline)]" />
                  </div>

                  {/* Non-overlapping sub-tracks */}
                  <div className="relative flex flex-col gap-1">
                    {tracks.map((trackItems, trackIdx) => {
                      const isContinuousTrack =
                        trackItems.length === 1 && trackItems[0]?.tier === 'continuous';
                      const trackHasPreview =
                        previewTarget?.surface === 'bar' &&
                        trackItems.some((item) => item.id === previewTarget.id);

                      return (
                        <div
                          key={trackIdx}
                          className={cn(
                            'relative w-full',
                            isContinuousTrack ? 'h-5' : 'h-6',
                            trackHasPreview && 'z-20',
                          )}
                        >
                          {trackItems.map((item) => {
                            const { leftPct, widthPct } = getBarGeometry(
                              item.startYear,
                              item.endYear,
                            );
                            const isHovered = hoveredId === item.id;
                            const showBarPreview =
                              previewTarget?.surface === 'bar' && previewTarget.id === item.id;
                            const isContinuous = item.tier === 'continuous';
                            const labelTone =
                              item.tier === 'field' || isContinuous
                                ? 'text-[var(--ink-secondary)]'
                                : 'text-[var(--ink-primary)]';

                            return (
                              <div
                                key={item.id}
                                data-journey-bar={item.id}
                                onMouseEnter={(event) => {
                                  openCard(item.id, 'bar', event.currentTarget);
                                }}
                                onMouseLeave={scheduleCloseCard}
                                onClick={(event) => {
                                  if (cardPinned && previewTarget?.id === item.id) {
                                    closeCardImmediate();
                                  } else {
                                    openCard(item.id, 'bar', event.currentTarget, true);
                                  }
                                }}
                                style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                                className={cn(
                                  'absolute inset-y-0 flex cursor-pointer items-center rounded-[var(--radius-xs)] transition-[background-color,box-shadow,border-color] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                                  item.pointMilestone && 'min-w-8',
                                  showBarPreview && 'z-20',
                                  getDesktopBarClasses(item.tier, isHovered),
                                )}
                              >
                                {isContinuous ? (
                                  <span
                                    aria-hidden="true"
                                    className="ml-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-fill)]"
                                  />
                                ) : (
                                  <span
                                    className={cn(
                                      'inline-flex shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                                      showBarPreview && 'scale-95',
                                    )}
                                  >
                                    <JourneyLogoBadge
                                      logoKey={item.logoKey}
                                      size="sm"
                                      highlighted={isHovered}
                                      decorative
                                    />
                                  </span>
                                )}

                                {item.labelPlacement === 'inside' ? (
                                  <span
                                    className={cn(
                                      'min-w-0 whitespace-nowrap pl-2 pr-2 font-[family-name:var(--font-sans)] leading-none',
                                      isContinuous
                                        ? 'text-xs font-medium'
                                        : 'text-sm font-semibold',
                                      labelTone,
                                    )}
                                  >
                                    {item.barLabel}
                                  </span>
                                ) : item.labelPlacement === 'left' ? (
                                  <span
                                    className={cn(
                                      'pointer-events-none absolute right-full mr-2 whitespace-nowrap font-[family-name:var(--font-sans)] text-sm font-semibold leading-none',
                                      labelTone,
                                    )}
                                  >
                                    {item.barLabel}
                                  </span>
                                ) : (
                                  <span
                                    className={cn(
                                      'pointer-events-none absolute left-full ml-2 whitespace-nowrap font-[family-name:var(--font-sans)] text-sm font-semibold leading-none',
                                      labelTone,
                                    )}
                                  >
                                    {item.barLabel}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile condensed shared-axis 2018 -> 2026 Gantt (< 768px, 0 horizontal overflow) */}
      <div aria-hidden="true" className="border-b border-[var(--hairline)] pb-2 md:hidden">
        <div className="relative h-5 border-b border-[var(--hairline)] font-[family-name:var(--font-sans)] text-xs font-medium text-[var(--ink-muted)] tabular-nums">
          {MOBILE_YEAR_TICKS.map((year) => (
            <span
              key={year}
              className="absolute top-0 leading-none"
              style={{ left: `${getYearPercent(year)}%` }}
            >
              {year}
            </span>
          ))}
        </div>

        <div className="relative pt-2">
          <div className="pointer-events-none absolute inset-0">
            {MOBILE_YEAR_TICKS.map((year) => (
              <span
                key={year}
                className="absolute inset-y-0 w-px bg-[var(--hairline)]"
                style={{ left: `${getYearPercent(year)}%` }}
              />
            ))}
            <span className="absolute inset-y-0 right-0 w-px bg-[var(--hairline)]" />
          </div>

          <div className="relative flex flex-col gap-2">
            {LANES.map((lane) => {
              const tracks = groupByTrack(lane.items);

              return (
                <div key={lane.key} className="flex flex-col gap-1">
                  <span className="font-[family-name:var(--font-sans)] text-xs font-medium leading-none text-[var(--ink-secondary)]">
                    {lane.label}
                  </span>
                  <div className="flex flex-col gap-1">
                    {tracks.map((trackItems, trackIdx) => {
                      const isContinuousTrack =
                        trackItems.length === 1 && trackItems[0]?.tier === 'continuous';

                      return (
                        <div
                          key={trackIdx}
                          className={cn(
                            'relative w-full',
                            isContinuousTrack ? 'h-1' : 'h-2',
                          )}
                        >
                          {trackItems.map((item) => {
                            const { leftPct, widthPct } = getBarGeometry(
                              item.startYear,
                              item.endYear,
                            );
                            return (
                              <span
                                key={item.id}
                                style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                                className={cn(
                                  'absolute inset-y-0 rounded-full',
                                  item.pointMilestone && 'min-w-2',
                                  getMobileBarClass(item.tier),
                                )}
                              />
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Compact hairline list for Profesional directly on canvas paper (0 cards) */}
      <ol aria-label={t.milestones} className="mt-2">
        {PROFESSIONAL.map((item) => {
          const isHovered = hoveredId === item.id;
          const showIconPreview =
            previewTarget?.surface === 'pro-icon' && previewTarget.id === item.id;
          const isSubtle = item.tier === 'field' || item.tier === 'continuous';
          const isFreelance = item.id === 'freelance';

          return (
            <li
              key={item.id}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => {
                if (!cardPinned) setHoveredId(null);
                scheduleCloseCard();
              }}
              className={cn(
                'hover-row relative -mx-2 grid grid-cols-[24px_minmax(0,1fr)] items-start gap-x-3 border-t border-[var(--hairline)] px-2 py-2 lg:grid-cols-[24px_264px_minmax(0,1fr)_auto] lg:items-center lg:gap-x-4 lg:py-1',
                (showIconPreview || (isFreelance && gracielaPreviewOpen)) && 'z-20',
              )}
              data-hover={isHovered}
            >
              <span
                onMouseEnter={(event) => openCard(item.id, 'pro-icon', event.currentTarget)}
                onMouseLeave={scheduleCloseCard}
                onClick={(event) => {
                  if (cardPinned && previewTarget?.id === item.id) {
                    closeCardImmediate();
                  } else {
                    openCard(item.id, 'pro-icon', event.currentTarget, true);
                  }
                }}
                className="relative inline-flex shrink-0 cursor-pointer"
              >
                <span
                  className={cn(
                    'inline-flex shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                    showIconPreview && 'scale-95',
                  )}
                >
                  <JourneyLogoBadge
                    logoKey={item.logoKey}
                    size="sm"
                    highlighted={isHovered}
                    decorative
                  />
                </span>
              </span>

              {/* Mobile top line: Title + Date; Desktop col 2: Title · Role */}
              <div className="min-w-0 lg:contents">
                <div className="flex items-baseline justify-between gap-2 lg:block lg:min-w-0">
                  <div className="min-w-0 font-[family-name:var(--font-sans)] text-sm leading-snug">
                    <span
                      className={cn(
                        'font-semibold',
                        isSubtle ? 'text-[var(--ink-secondary)]' : 'text-[var(--ink-primary)]',
                      )}
                    >
                      {item.title}
                    </span>
                    <span className="hidden text-[var(--ink-secondary)] lg:inline">
                      {' · '}
                      {item.role}
                    </span>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium lg:hidden',
                      item.current && !isSubtle
                        ? 'text-[var(--accent-ink)]'
                        : 'text-[var(--ink-muted)]',
                    )}
                  >
                    {item.yearRange}
                  </span>
                </div>

                {isFreelance ? (
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0 font-[family-name:var(--font-sans)] text-sm leading-snug text-[var(--ink-secondary)]">
                    <span>
                      <span className="font-medium text-[var(--ink-primary)] lg:hidden">
                        {item.role}
                        {': '}
                      </span>
                      {t.freelanceLead}
                    </span>
                    <a
                      href="https://gracielasoria.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      title={t.gracielaTitle}
                      onMouseEnter={() => setGracielaPreviewOpen(true)}
                      onMouseLeave={() => setGracielaPreviewOpen(false)}
                      onFocus={() => setGracielaPreviewOpen(true)}
                      onBlur={() => setGracielaPreviewOpen(false)}
                      className="relative inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-xs)] font-[family-name:var(--font-sans)] text-sm font-medium text-[var(--accent-ink)] underline decoration-[var(--accent-border)] underline-offset-4 transition-colors duration-[var(--dur-micro)] hover:decoration-[var(--accent-ink)] lg:min-h-6"
                    >
                      <AnimatePresence>
                        {gracielaPreviewOpen ? (
                          <m.span
                            aria-hidden="true"
                            initial={{ opacity: 0, scale: 0.24, y: 12, rotate: -3, filter: 'blur(3px)' }}
                            animate={{
                              opacity: 1,
                              scale: 1,
                              y: 0,
                              rotate: 0,
                              filter: 'blur(0px)',
                              transition: {
                                scale: MOTION_SPRING.lift,
                                y: MOTION_SPRING.lift,
                                rotate: MOTION_SPRING.lift,
                                opacity: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
                                filter: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
                              },
                            }}
                            exit={{
                              opacity: 0,
                              scale: 0.24,
                              y: 10,
                              rotate: 2,
                              filter: 'blur(3px)',
                              transition: { duration: MOTION_DUR.micro, ease: MOTION_EASE.out },
                            }}
                            style={{ transformOrigin: '20px calc(100% + 12px)' }}
                            className="pointer-events-none absolute bottom-full left-0 z-30 mb-2 hidden aspect-[16/10] w-72 overflow-hidden rounded-[var(--radius-inner)] border border-[var(--border-strong)] bg-[var(--logo-tile-bg)] shadow-[var(--shadow-float)] will-change-transform md:block"
                          >
                            <Image
                              src="/assets/graciela-soria-preview.webp"
                              alt=""
                              fill
                              sizes="288px"
                              className="object-cover object-top"
                            />
                          </m.span>
                        ) : null}
                      </AnimatePresence>
                      <span
                        className={cn(
                          'relative inline-block h-6 w-10 shrink-0 overflow-hidden rounded-[var(--radius-xs)] border bg-[var(--logo-tile-bg)] transition-[border-color,transform] duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                          gracielaPreviewOpen
                            ? 'scale-95 border-[var(--accent-ink)]'
                            : 'border-[var(--border-strong)]',
                        )}
                      >
                        <Image
                          src="/assets/graciela-soria-thumb.webp"
                          alt={t.gracielaAlt}
                          width={40}
                          height={24}
                          sizes="40px"
                          className="h-full w-full object-cover"
                        />
                      </span>
                      <span>Graciela Soria</span>
                      <ArrowUpRight size={14} strokeWidth={1.75} aria-hidden="true" />
                    </a>
                    <span>{t.freelanceTail}</span>
                  </div>
                ) : (
                  <p className="font-[family-name:var(--font-sans)] text-sm leading-snug text-[var(--ink-secondary)]">
                    <span className="font-medium text-[var(--ink-primary)] lg:hidden">
                      {item.role}
                      {': '}
                    </span>
                    {item.summary}
                  </p>
                )}

                <span
                  className={cn(
                    'hidden shrink-0 justify-self-end whitespace-nowrap tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium lg:block',
                    item.current && !isSubtle
                      ? 'text-[var(--accent-ink)]'
                      : 'text-[var(--ink-muted)]',
                  )}
                >
                  {item.yearRange}
                </span>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Compact 4-column Academic hairline strip (2x2 on mobile, 4-col on desktop) */}
      <ol
        aria-label={t.education}
        className="grid grid-cols-2 border-y border-[var(--hairline)] lg:grid-cols-4"
      >
        {ACADEMIC.map((item, idx) => {
          const isHovered = hoveredId === item.id;
          const showAcademicPreview =
            previewTarget?.surface === 'academic' && previewTarget.id === item.id;

          return (
            <li
              key={item.id}
              onMouseEnter={(event) => openCard(item.id, 'academic', event.currentTarget)}
              onMouseLeave={scheduleCloseCard}
              onClick={(event) => {
                if (cardPinned && previewTarget?.id === item.id) {
                  closeCardImmediate();
                } else {
                  openCard(item.id, 'academic', event.currentTarget, true);
                }
              }}
              className={cn(
                'relative flex cursor-pointer items-start gap-2 py-2 transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] lg:items-center lg:py-1',
                idx % 2 === 1 && 'border-l border-[var(--hairline)] pl-3 lg:pl-4',
                idx % 2 === 0 && 'pr-3 lg:pr-4',
                idx >= 2 && 'border-t border-[var(--hairline)] lg:border-t-0',
                idx > 0 && 'lg:border-l lg:border-[var(--hairline)] lg:pl-4',
                isHovered && 'bg-[var(--surface-subtle)]',
                showAcademicPreview && 'z-20',
              )}
            >
              <span className="relative inline-flex shrink-0">
                <span
                  className={cn(
                    'inline-flex shrink-0 transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]',
                    showAcademicPreview && 'scale-95',
                  )}
                >
                  <JourneyLogoBadge
                    logoKey={item.logoKey}
                    size="sm"
                    highlighted={isHovered}
                    decorative
                  />
                </span>
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-[family-name:var(--font-sans)] text-sm font-semibold leading-snug text-[var(--ink-primary)]">
                    {item.title}
                  </span>
                  <span
                    className={cn(
                      'shrink-0 whitespace-nowrap tabular-nums font-[family-name:var(--font-mono)] text-xs font-medium',
                      item.current ? 'text-[var(--accent-ink)]' : 'text-[var(--ink-muted)]',
                    )}
                  >
                    {item.compactYear ?? item.yearRange}
                  </span>
                </div>
                <p className="truncate font-[family-name:var(--font-sans)] text-xs font-medium leading-snug text-[var(--ink-secondary)]">
                  {item.shortDetail ?? item.role}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <JourneyHoverCard
        item={activePreviewItem}
        locale={locale}
        pos={cardPos}
        cardRef={cardRef}
        onEnter={clearCloseTimer}
        onLeave={scheduleCloseCard}
        onNavigate={closeCardImmediate}
      />
    </section>
  );
}
