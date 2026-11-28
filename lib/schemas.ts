import cvData from '@/data/cv.json';
import { PUBLISHED_PROJECTS } from './routes';
import { PUBLIC_CITY, SITE_NAME, SITE_URL } from './site';

type JsonLd = Record<string, unknown>;

const postalAddress = {
  '@type': 'PostalAddress',
  addressLocality: PUBLIC_CITY,
  addressCountry: 'AR',
};

const alumniOf = Array.from(new Set(cvData.education.map((edu) => edu.school))).map((school) => ({
  '@type': 'EducationalOrganization',
  name: school,
}));

const person = {
  '@type': 'Person',
  name: 'Nicolás Jiménez',
  alternateName: 'dotfn',
  url: SITE_URL,
  jobTitle: 'Full Stack Engineer',
  address: postalAddress,
  alumniOf,
  worksFor: { '@type': 'Organization', name: 'Grupo Becon' },
  sameAs: ['https://github.com/dotfn', 'https://www.linkedin.com/in/dotfn', 'https://x.com/dotfn_'],
};

export const personSchema: JsonLd = {
  '@context': 'https://schema.org',
  ...person,
  image: `${SITE_URL}/contact-profile.jpg`,
  description:
    'Full Stack Engineer con mentalidad Forward Deployed desde Mar del Plata, Argentina. Co-creador de BondiMDP, PWA de transporte público usada por más de 21.000 personas, y autor de dotphin, dotfn-macroblank, lumus-control y brewmenu. Combina diseño, código e IA de punta a punta.',
};

export const websiteSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  alternateName: 'dotfn.dev',
  url: SITE_URL,
  inLanguage: 'es-AR',
  author: {
    '@type': 'Person',
    name: 'Nicolás Jiménez',
    alternateName: 'dotfn',
    url: SITE_URL,
  },
};

export const projectsItemListSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Proyectos de Nicolás Jiménez (dotfn)',
  url: `${SITE_URL}/proyectos`,
  numberOfItems: PUBLISHED_PROJECTS.length,
  itemListElement: PUBLISHED_PROJECTS.map((project, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: project.name,
    url: `${SITE_URL}/proyectos/${project.id}`,
    item: {
      '@type': 'CreativeWork',
      name: project.name,
      description: project.description,
      url: `${SITE_URL}/proyectos/${project.id}`,
      ...('image' in project && project.image ? { image: `${SITE_URL}${project.image}` } : {}),
      creator: {
        '@type': 'Person',
        name: 'Nicolás Jiménez',
        url: SITE_URL,
      },
    },
  })),
};

export const bondiMDPSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'BondiMDP',
  url: 'https://bondimdp.com.ar',
  applicationCategory: 'TravelApplication',
  operatingSystem: 'All',
  description:
    'Plataforma digital para mejorar la experiencia del transporte público en Mar del Plata mediante información de arribos en tiempo real.',
};

export const howHeWorksSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Cómo trabaja Nicolás Jiménez',
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      item: {
        '@type': 'Thing',
        name: 'Hablo con quien lo sufre antes de escribir código',
        alternateName: 'Voy al problema',
        description:
          'BondiMDP nació de detectar exactamente dónde la app existente le fallaba a la gente. Research y validación con usuarios reales de Mar del Plata; arribos y recorridos en tiempo real vía geolocalización; adopción orgánica, cero gasto en marketing.',
      },
    },
    {
      '@type': 'ListItem',
      position: 2,
      item: {
        '@type': 'Thing',
        name: 'Research, Figma, React/Next.js y deploy, sin handoff',
        alternateName: 'Construyo de punta a punta',
        description:
          'Diseño y desarrollo salen de la misma cabeza: sin fricción entre equipos. Diseño y prototipo en Figma antes de escribir código; programa el producto completo; cero handoff.',
      },
    },
    {
      '@type': 'ListItem',
      position: 3,
      item: {
        '@type': 'Thing',
        name: 'Agentes para ir rápido; yo reviso y decido cada línea que sale',
        alternateName: 'IA donde suma, humano que decide',
        description:
          'En la Hackathon Cursor MdP llevamos un problema real de la agroindustria a una solución funcional en menos de 6 horas. Usa Claude, Cursor y agentes; revisa y decide cada línea antes de shippear.',
      },
    },
    {
      '@type': 'ListItem',
      position: 4,
      item: {
        '@type': 'Thing',
        name: 'Usuarios reales, no supuestos',
        alternateName: 'Mido e itero',
        description:
          'Lo que sale a producción se mide con uso real y se ajusta en base a eso. BondiMDP con feedback mientras cargan los datos y aviso si la información puede estar desactualizada; lumus-control; brewmenu.',
      },
    },
  ],
};

export const aboutSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${SITE_URL}/about`,
  name: 'Sobre Nicolás Jiménez (dotfn)',
  mainEntity: {
    ...person,
    image: `${SITE_URL}/contact-profile.jpg`,
    email: 'dotfn.contact@gmail.com',
    description:
      'Full Stack Engineer y diseñador en Mar del Plata, Argentina. Co-creador de BondiMDP y autor de productos propios en web, escritorio y macOS.',
  },
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Sobre mí', item: `${SITE_URL}/about` },
    ],
  },
};

export const contactSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  url: `${SITE_URL}/contact`,
  mainEntity: {
    '@type': 'Person',
    name: 'Nicolás Jiménez',
    alternateName: 'dotfn',
    email: 'dotfn.contact@gmail.com',
    url: SITE_URL,
    address: postalAddress,
  },
};

export const cvSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${SITE_URL}/cv`,
  mainEntity: {
    '@type': 'Person',
    name: cvData.name,
    alternateName: 'dotfn',
    url: SITE_URL,
    description: cvData.summary,
    jobTitle: cvData.title,
    address: postalAddress,
    knowsAbout: [...cvData.technologies, ...cvData.skills],
    alumniOf,
    worksFor: [
      { '@type': 'Organization', name: 'Grupo Becon' },
      { '@type': 'Project', name: 'BondiMDP', url: 'https://bondimdp.com.ar' },
    ],
  },
};

export const linksSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${SITE_URL}/links`,
  name: 'Links de Nicolás Jiménez (@dotfn)',
  mainEntity: {
    ...person,
    image: `${SITE_URL}/contact-profile.jpg`,
  },
  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Links', item: `${SITE_URL}/links` },
    ],
  },
};
