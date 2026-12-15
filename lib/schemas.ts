import { getCv, getProject, getPublishedProjects } from './content';
import { HTML_LANG, type Locale } from './i18n/config';
import type { Copy } from './i18n/copy';
import { getRouteLastmod } from './lastmod';
import { PUBLIC_CITY, SITE_NAME, SITE_URL, canonical } from './site';

type JsonLd = Record<string, unknown>;

// Entity ids are language independent: the Spanish and English pages describe the
// same Person and WebSite, so both point at the same @id.
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const personRef = { '@id': PERSON_ID } as const;

const postalAddress = {
  '@type': 'PostalAddress',
  addressLocality: PUBLIC_CITY,
  addressCountry: 'AR',
};

function alumniOf(locale: Locale) {
  return Array.from(new Set(getCv(locale).education.map((edu) => edu.school))).map((school) => ({
    '@type': 'EducationalOrganization',
    name: school,
  }));
}

const GRUPO_BECON = {
  '@type': 'Organization',
  name: 'Grupo Becon',
  url: 'https://grupobecon.com.ar',
} as const;

const KNOWS_ABOUT: Record<Locale, string[]> = {
  es: [
    'Next.js',
    'React',
    'TypeScript',
    'PostgreSQL',
    'Supabase',
    'IA aplicada',
    'LLMs',
    'Agentes de IA',
    'MCP (Model Context Protocol)',
    'Forward Deployed engineering',
  ],
  en: [
    'Next.js',
    'React',
    'TypeScript',
    'PostgreSQL',
    'Supabase',
    'Applied AI',
    'LLMs',
    'AI agents',
    'MCP (Model Context Protocol)',
    'Forward Deployed engineering',
  ],
};

function occupation(locale: Locale) {
  return {
    '@type': 'Occupation',
    name: 'Full Stack Engineer',
    occupationLocation: { '@type': 'City', name: PUBLIC_CITY },
    description:
      locale === 'es'
        ? 'Full Stack Engineer en Grupo Becon desde 2026-09: digitalización de la operación interna, el área comercial, la operación en calle, ventas y cobros, y automatización con IA.'
        : 'Full Stack Engineer at Grupo Becon since 2026-09: digitizing internal operations, sales, field operations, sales and payments, and AI automation.',
  };
}

function person(locale: Locale) {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Nicolás Jiménez',
    alternateName: 'dotfn',
    url: canonical('/', locale),
    jobTitle: 'Full Stack Engineer',
    address: postalAddress,
    alumniOf: alumniOf(locale),
    knowsLanguage: ['es', 'en'],
    knowsAbout: KNOWS_ABOUT[locale],
    hasOccupation: occupation(locale),
    worksFor: GRUPO_BECON,
    sameAs: ['https://github.com/dotfn', 'https://www.linkedin.com/in/dotfn', 'https://x.com/dotfn_'],
  };
}

const T = {
  es: {
    award: 'ATiCMA Awards 2026: Proyecto Destacado Mar del Dev (Ganador con BondiMDP)',
    personDescription:
      'Full Stack Engineer con mentalidad Forward Deployed desde Mar del Plata, Argentina. Cofundador de BondiMDP (22.893 usuarios activos en 90 días, ganadora de los ATiCMA Awards 2026), y autor de dotphin, dotfn-macroblank, lumus-control y brewmenu. Combina diseño, código e IA de punta a punta.',
    projectsList: 'Proyectos de Nicolás Jiménez (dotfn)',
    bondiAppDescription:
      'Plataforma digital cofundada por Nicolás Jiménez para mejorar el transporte público en Mar del Plata mediante arribos en tiempo real (50 líneas, +500 paradas).',
    bondiAward: 'ATiCMA Awards 2026: Proyecto Destacado Mar del Dev (Ganador)',
    howList: 'Cómo trabaja Nicolás Jiménez',
    how: [
      {
        name: 'Hablo con quien lo sufre antes de escribir código',
        alternateName: 'Voy al problema',
        description:
          'BondiMDP nació de detectar exactamente dónde la app existente le fallaba a la gente. Research y validación con usuarios reales de Mar del Plata; arribos y recorridos en tiempo real vía geolocalización; adopción orgánica, cero gasto en marketing.',
      },
      {
        name: 'Research, Figma, React/Next.js y deploy, sin handoff',
        alternateName: 'Construyo de punta a punta',
        description:
          'Diseño y desarrollo salen de la misma cabeza: sin fricción entre equipos. Diseño y prototipo en Figma antes de escribir código; programa el producto completo; cero handoff.',
      },
      {
        name: 'Agentes para ir rápido; yo reviso y decido cada línea que sale',
        alternateName: 'IA donde suma, humano que decide',
        description:
          'En la Hackathon Cursor MdP llevamos un problema real de la agroindustria a una solución funcional en menos de 6 horas. Usa Claude, Cursor y agentes; revisa y decide cada línea antes de shippear.',
      },
      {
        name: 'Usuarios reales, no supuestos',
        alternateName: 'Mido e itero',
        description:
          'Lo que sale a producción se mide con uso real y se ajusta en base a eso. BondiMDP con feedback mientras cargan los datos y aviso si la información puede estar desactualizada; lumus-control; brewmenu.',
      },
    ],
    aboutName: 'Sobre Nicolás Jiménez (dotfn)',
    aboutDescription:
      'Full Stack Engineer y diseñador en Mar del Plata, Argentina. Cofundador de BondiMDP y autor de productos propios en web, escritorio y macOS.',
    home: 'Inicio',
    about: 'Sobre mí',
    linksName: 'Links de Nicolás Jiménez (@dotfn)',
  },
  en: {
    award: 'ATiCMA Awards 2026: Proyecto Destacado Mar del Dev (Winner with BondiMDP)',
    personDescription:
      'Full Stack Engineer with a Forward Deployed mindset, based in Mar del Plata, Argentina. Co-founder of BondiMDP (22,893 active users in 90 days, winner at the ATiCMA Awards 2026), and maker of dotphin, dotfn-macroblank, lumus-control and brewmenu. Combines design, code and AI end to end.',
    projectsList: 'Projects by Nicolás Jiménez (dotfn)',
    bondiAppDescription:
      'A digital platform co-founded by Nicolás Jiménez to improve public transit in Mar del Plata with real-time arrivals (50 lines, 500+ stops).',
    bondiAward: 'ATiCMA Awards 2026: Proyecto Destacado Mar del Dev (Winner)',
    howList: 'How Nicolás Jiménez works',
    how: [
      {
        name: 'I talk to the people who live with the problem before writing code',
        alternateName: 'I go to the problem',
        description:
          'BondiMDP came from pinpointing exactly where the existing app failed people. Research and validation with real riders in Mar del Plata; live arrivals and routes via geolocation; organic adoption, zero marketing spend.',
      },
      {
        name: 'Research, Figma, React/Next.js and deploy, no handoff',
        alternateName: 'I build end to end',
        description:
          'Design and development come out of the same head: no friction between teams. Design and prototype in Figma before writing code; builds the whole product; zero handoff.',
      },
      {
        name: 'Agents to go fast; I review and decide every line that ships',
        alternateName: 'AI where it helps, a human who decides',
        description:
          'At the Hackathon Cursor MdP we took a real agribusiness problem to a working solution in under 6 hours. Uses Claude, Cursor and agents; reviews and decides every line before shipping.',
      },
      {
        name: 'Real users, not assumptions',
        alternateName: 'I measure and iterate',
        description:
          'What ships gets measured with real usage and adjusted from there. BondiMDP with feedback while data loads and a warning when the information may be stale; lumus-control; brewmenu.',
      },
    ],
    aboutName: 'About Nicolás Jiménez (dotfn)',
    aboutDescription:
      'Full Stack Engineer and designer in Mar del Plata, Argentina. Co-founder of BondiMDP and maker of his own products for the web, desktop and macOS.',
    home: 'Home',
    about: 'About',
    linksName: 'Links for Nicolás Jiménez (@dotfn)',
  },
} satisfies Copy<Record<string, unknown>>;

export function personSchema(locale: Locale): JsonLd {
  return {
    '@context': 'https://schema.org',
    ...person(locale),
    image: `${SITE_URL}/contact-profile.jpg`,
    award: T[locale].award,
    description: T[locale].personDescription,
  };
}

export function websiteSchema(locale: Locale): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    alternateName: 'dotfn.dev',
    url: canonical('/', locale),
    inLanguage: HTML_LANG[locale],
    author: personRef,
    publisher: personRef,
  };
}

export function projectsItemListSchema(locale: Locale): JsonLd {
  const projects = getPublishedProjects(locale);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: T[locale].projectsList,
    url: canonical('/proyectos', locale),
    numberOfItems: projects.length,
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: project.name,
      url: canonical(`/proyectos/${project.id}`, locale),
      item: {
        '@type': 'CreativeWork',
        name: project.name,
        description: project.description,
        url: canonical(`/proyectos/${project.id}`, locale),
        image: canonical(`/proyectos/${project.id}/opengraph-image`, locale),
        inLanguage: HTML_LANG[locale],
        creator: personRef,
      },
    })),
  };
}

export function bondiMDPSchema(locale: Locale): JsonLd {
  const bondi = getProject(locale, 'bondimdp');
  const url = canonical('/proyectos/bondimdp', locale);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: bondi?.caseStudy?.h1,
    name: 'BondiMDP',
    description: bondi?.caseStudy?.seoDescription,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: canonical('/proyectos/bondimdp/opengraph-image', locale),
    inLanguage: HTML_LANG[locale],
    datePublished: '2026-04-29T12:00:00-03:00',
    dateModified: getRouteLastmod('/proyectos/bondimdp'),
    author: personRef,
    publisher: personRef,
    isPartOf: { '@id': WEBSITE_ID },
    about: {
      '@type': 'SoftwareApplication',
      name: 'BondiMDP',
      url: 'https://bondimdp.com.ar',
      applicationCategory: 'TravelApplication',
      operatingSystem: 'Web, Android (Google Play), iOS',
      datePublished: '2026-04-29',
      // codeRepository belongs to SoftwareSourceCode, not SoftwareApplication.
      isBasedOn: {
        '@type': 'SoftwareSourceCode',
        codeRepository: 'https://github.com/cuando-llega-mi-bondi/cuando-llega-mi-bondi',
      },
      award: T[locale].bondiAward,
      description: T[locale].bondiAppDescription,
      author: personRef,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'ARS' },
    },
  };
}

export function howHeWorksSchema(locale: Locale): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: T[locale].howList,
    itemListElement: T[locale].how.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: { '@type': 'Thing', ...item },
    })),
  };
}

export function aboutSchema(locale: Locale): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: canonical('/about', locale),
    name: T[locale].aboutName,
    inLanguage: HTML_LANG[locale],
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      ...person(locale),
      image: `${SITE_URL}/contact-profile.jpg`,
      email: 'dotfn.contact@gmail.com',
      description: T[locale].aboutDescription,
    },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: T[locale].home, item: canonical('/', locale) },
        { '@type': 'ListItem', position: 2, name: T[locale].about, item: canonical('/about', locale) },
      ],
    },
  };
}

export function contactSchema(locale: Locale): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    url: canonical('/contact', locale),
    inLanguage: HTML_LANG[locale],
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Nicolás Jiménez',
      alternateName: 'dotfn',
      email: 'dotfn.contact@gmail.com',
      url: canonical('/', locale),
      address: postalAddress,
    },
  };
}

export function cvSchema(locale: Locale): JsonLd {
  const cv = getCv(locale);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: canonical('/cv', locale),
    inLanguage: HTML_LANG[locale],
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: cv.name,
      alternateName: 'dotfn',
      url: canonical('/', locale),
      description: cv.summary,
      jobTitle: cv.title,
      address: postalAddress,
      knowsAbout: Array.from(new Set([...KNOWS_ABOUT[locale], ...cv.technologies, ...cv.skills])),
      hasOccupation: occupation(locale),
      knowsLanguage: ['es', 'en'],
      alumniOf: alumniOf(locale),
      worksFor: [
        GRUPO_BECON,
        { '@type': 'Project', name: 'BondiMDP', url: 'https://bondimdp.com.ar' },
      ],
    },
  };
}

export function linksSchema(locale: Locale): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: canonical('/links', locale),
    name: T[locale].linksName,
    inLanguage: HTML_LANG[locale],
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: { ...person(locale), image: `${SITE_URL}/contact-profile.jpg` },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: T[locale].home, item: canonical('/', locale) },
        { '@type': 'ListItem', position: 2, name: 'Links', item: canonical('/links', locale) },
      ],
    },
  };
}
