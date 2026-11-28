import cvData from '@/data/cv.json';
import { SITE_URL } from './site';

type JsonLd = Record<string, unknown>;

const person = {
  '@type': 'Person',
  name: 'Nicolás Jiménez',
  alternateName: 'dotfn',
  url: SITE_URL,
  jobTitle: 'Full Stack Engineer',
  worksFor: { '@type': 'Organization', name: 'Grupo Becon' },
  sameAs: ['https://github.com/dotfn', 'https://www.linkedin.com/in/dotfn', 'https://x.com/dotfn_'],
};

export const personSchema: JsonLd = {
  '@context': 'https://schema.org',
  ...person,
  image: `${SITE_URL}/contact-profile.jpg`,
  description:
    'Full Stack Engineer con mentalidad Forward Deployed. Co-creador de BondiMDP, PWA de transporte público usada por más de 21.000 personas en Mar del Plata, y autor de productos propios como dotphin, dotfn-macroblank, lumus-control y brewmenu. Combina diseño, código e IA de punta a punta.',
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
  '@type': 'AboutPage',
  mainEntity: {
    ...person,
    email: 'dotfn.contact@gmail.com',
    address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
  },
};

export const contactSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  mainEntity: {
    '@type': 'Person',
    name: 'Nicolás Jiménez',
    alternateName: 'dotfn',
    email: 'dotfn.contact@gmail.com',
    url: SITE_URL,
    address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
  },
};

export const cvSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  mainEntity: {
    '@type': 'Person',
    name: cvData.name,
    alternateName: 'dotfn',
    description: cvData.summary,
    jobTitle: cvData.title,
    knowsAbout: [...cvData.technologies, ...cvData.skills],
    alumniOf: cvData.education.map((edu) => ({
      '@type': 'EducationalOrganization',
      name: edu.school,
    })),
    worksFor: [
      { '@type': 'Organization', name: 'Grupo Becon' },
      { '@type': 'Project', name: 'BondiMDP', url: 'https://bondimdp.com.ar' },
    ],
  },
};

export const linksSchema: JsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Enlaces', item: `${SITE_URL}/links` },
  ],
};
