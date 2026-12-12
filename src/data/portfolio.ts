export type ProjectCategory = 'all' | 'edtech' | 'enterprise' | 'community' | 'proptech';

export interface PortfolioProject {
  id: string;
  indexLabel: string;
  title: string;
  domain: string;
  url: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  role: string;
  accentHex: string;
  summary: string;
  highlights: string[];
  stack: string[];
  /** Visual theme details for procedural 3D screen preview */
  previewTheme: {
    bgTop: string;
    bgBottom: string;
    cardBg: string;
    accent: string;
    headline: string;
    subline: string;
    metrics: [string, string, string];
  };
}

export interface SocialLinkItem {
  id: string;
  platform: string;
  handle: string;
  url: string;
  description: string;
  accentHex: string;
}

export interface CapabilityItem {
  number: string;
  title: string;
  description: string;
  deliverables: string[];
}

export type CameraPresetId = 'overview' | 'workstation' | 'gallery' | 'orbital';

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export type LightingMoodId = 'cobalt' | 'amber' | 'emerald';

export interface LightingMood {
  id: LightingMoodId;
  label: string;
  swatch: string;
  bgHex: number;
  fogDensity: number;
  keyColor: number;
  keyIntensity: number;
  hemiSky: number;
  hemiGround: number;
  rimColor: number;
  rimIntensity: number;
}

export const DEVELOPER_PROFILE = {
  brand: 'Bilash',
  fullName: 'Bilash',
  handle: 'bilash0283',
  secondaryChannel: 'BK Tech',
  title: 'Full-Stack Web Developer & Interactive 3D Engineer',
  location: 'Remote Worldwide',
  headline: 'Engineering modern, mobile-first web platforms and interactive 3D experiences.',
  bio: 'I design and build production web applications across education portals, enterprise platforms, property tech, and community ecosystems—focused on responsive craft, clean architecture, and sub-second usability.',
  email: 'roberte0283@gmail.com',
};

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'ci-gsc',
    indexLabel: '01',
    title: 'CI-GSC',
    domain: 'ci-gsc.com',
    url: 'https://ci-gsc.com/',
    category: 'edtech',
    categoryLabel: 'Global Education & Advisory',
    year: 'Live Production',
    role: 'Lead Web Developer',
    accentHex: '#38bdf8',
    summary:
      'International education and global study consultancy platform connecting prospective students with university programs, visa guidance, and streamlined counseling workflows.',
    highlights: [
      'Responsive multi-country program discovery and inquiry flows across mobile and desktop viewports.',
      'Structured consultation booking and institutional partner showcase optimized for organic search.',
      'High-clarity typography and fast asset delivery tailored for international mobile bandwidths.',
    ],
    stack: ['React', 'Responsive UI', 'REST APIs', 'SEO Architecture'],
    previewTheme: {
      bgTop: '#0b192e',
      bgBottom: '#08101f',
      cardBg: '#122442',
      accent: '#38bdf8',
      headline: 'Global Study & Visa Advisory',
      subline: 'ci-gsc.com · University Pathways',
      metrics: ['40+ Partners', 'Global Reach', '24/7 Intake'],
    },
  },
  {
    id: 'bishwas',
    indexLabel: '02',
    title: 'Bishwas.org',
    domain: 'bishwas.org',
    url: 'https://bishwas.org/',
    category: 'community',
    categoryLabel: 'Community & Impact Portal',
    year: 'Live Production',
    role: 'Full-Stack Web Developer',
    accentHex: '#34d399',
    summary:
      'Digital presence and community engagement platform built to communicate mission programs, volunteer initiatives, and transparent outreach updates with accessible mobile UX.',
    highlights: [
      'Editorial storytelling layouts highlighting field initiatives, stories, and organizational milestones.',
      'Touch-friendly navigation and WCAG-conscious contrast across low-light and daylight mobile screens.',
      'Modular content sections designed for rapid updates and community participation.',
    ],
    stack: ['Modern Web', 'UI Architecture', 'Accessibility', 'Performance'],
    previewTheme: {
      bgTop: '#082019',
      bgBottom: '#06120f',
      cardBg: '#0f2f25',
      accent: '#34d399',
      headline: 'Community Action & Trust',
      subline: 'bishwas.org · Impact Initiatives',
      metrics: ['Open Access', 'Field Stories', 'Mobile Ready'],
    },
  },
  {
    id: 'contactsint',
    indexLabel: '03',
    title: 'Contacts International',
    domain: 'contactsint.com',
    url: 'https://www.contactsint.com/',
    category: 'enterprise',
    categoryLabel: 'Corporate & Business Platform',
    year: 'Live Production',
    role: 'Web Developer & Architect',
    accentHex: '#f59e0b',
    summary:
      'Flagship corporate web platform for Contacts International, uniting multi-division service offerings, client onboarding, and regional business operations under one cohesive brand system.',
    highlights: [
      'Multi-service architecture bridging corporate advisory, digital operations, and regional divisions.',
      'Fast, conversion-focused landing layouts with structured service directories and inquiry routing.',
      'Consistent cross-browser engineering and responsive grid geometry across all breakpoints.',
    ],
    stack: ['TypeScript', 'Tailwind CSS', 'Corporate UX', 'Cloud Hosting'],
    previewTheme: {
      bgTop: '#211709',
      bgBottom: '#110d07',
      cardBg: '#2e200e',
      accent: '#f59e0b',
      headline: 'Enterprise Solutions Hub',
      subline: 'contactsint.com · Global Operations',
      metrics: ['Multi-Division', 'Client Portal', '99.9% Uptime'],
    },
  },
  {
    id: 'admission-portal',
    indexLabel: '04',
    title: 'Admission Portal',
    domain: 'admission-portal.com',
    url: 'https://admission-portal.com/',
    category: 'edtech',
    categoryLabel: 'Student Enrollment SaaS',
    year: 'Live Production',
    role: 'Full-Stack Developer',
    accentHex: '#818cf8',
    summary:
      'Dedicated university admission and student application portal simplifying document submission, intake tracking, and institution matching for applicants and counselors.',
    highlights: [
      'Step-by-step application workflow engineered to minimize drop-off on mobile devices.',
      'Clear status milestones, academic eligibility views, and structured intake calendars.',
      'Clean component hierarchy keeping dense application data scannable and error-resistant.',
    ],
    stack: ['Full-Stack Web', 'Workflow UI', 'Form Validation', 'Responsive Grid'],
    previewTheme: {
      bgTop: '#131630',
      bgBottom: '#0b0c1b',
      cardBg: '#1c2147',
      accent: '#818cf8',
      headline: 'Streamlined University Intake',
      subline: 'admission-portal.com · EdTech SaaS',
      metrics: ['Fast Apply', 'Doc Tracking', 'Counselor Sync'],
    },
  },
  {
    id: 'myrent',
    indexLabel: '05',
    title: 'MyRent',
    domain: 'myrent.contactsint.com',
    url: 'https://myrent.contactsint.com/',
    category: 'proptech',
    categoryLabel: 'Property & Rental Platform',
    year: 'Live Production',
    role: 'Product & Web Developer',
    accentHex: '#fb7185',
    summary:
      'Modern rental discovery and property management web application enabling landlords and tenants to list, search, and manage residential rentals effortlessly.',
    highlights: [
      'Mobile-first property cards, filterable search views, and structured rental specification sheets.',
      'Streamlined landlord-tenant inquiry handoffs built for fast touch interactions.',
      'Subtle visual hierarchy balancing property photography, pricing clarity, and location metadata.',
    ],
    stack: ['PropTech UI', 'Interactive Search', 'Responsive Cards', 'Web App'],
    previewTheme: {
      bgTop: '#261019',
      bgBottom: '#13090e',
      cardBg: '#371825',
      accent: '#fb7185',
      headline: 'Smart Property & Rental Finder',
      subline: 'myrent.contactsint.com · PropTech',
      metrics: ['Verified Units', 'Instant Filter', 'Mobile First'],
    },
  },
];

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'github',
    platform: 'GitHub',
    handle: '@bilash0283',
    url: 'https://github.com/bilash0283',
    description: 'Open-source repositories, web architecture experiments, and production code.',
    accentHex: '#e2e8f0',
  },
  {
    id: 'linkedin',
    platform: 'LinkedIn',
    handle: 'in/bilash0283',
    url: 'https://www.linkedin.com/in/bilash0283',
    description: 'Professional experience, engineering collaborations, and career updates.',
    accentHex: '#38bdf8',
  },
  {
    id: 'youtube-main',
    platform: 'YouTube',
    handle: '@bilash0283',
    url: 'https://www.youtube.com/@bilash0283',
    description: 'Personal creator channel featuring builds, project walkthroughs, and insights.',
    accentHex: '#f43f5e',
  },
  {
    id: 'youtube-bktech',
    platform: 'BK Tech YouTube',
    handle: '@bktech_24',
    url: 'https://www.youtube.com/@bktech_24',
    description: 'Tech tutorials, web development guides, and developer tooling breakdowns.',
    accentHex: '#fb7185',
  },
  {
    id: 'instagram',
    platform: 'Instagram',
    handle: '@bilash0283',
    url: 'https://www.instagram.com/bilash0283/',
    description: 'Behind-the-scenes setup shots, UI previews, and daily creative snapshots.',
    accentHex: '#f472b6',
  },
  {
    id: 'facebook',
    platform: 'Facebook',
    handle: 'bilash0283',
    url: 'https://www.facebook.com/bilash0283',
    description: 'Community updates, launch announcements, and direct networking.',
    accentHex: '#60a5fa',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    number: '01',
    title: 'Full-Stack Web Engineering',
    description:
      'End-to-end architecture from semantic frontend interfaces to API integration, deployment pipelines, and reliable production hosting.',
    deliverables: ['React & TypeScript', 'REST & Cloud APIs', 'Clean Component Systems'],
  },
  {
    number: '02',
    title: 'Mobile-First Responsive Design',
    description:
      'Fluid layouts engineered simultaneously for compact phones, tablets, and ultra-wide monitors with accessible 44px touch ergonomics.',
    deliverables: ['Adaptive Breakpoints', 'Touch-First UX', 'WCAG AA Contrast'],
  },
  {
    number: '03',
    title: 'Interactive 3D & Spatial Web',
    description:
      'Hardware-accelerated WebGL and Three.js product showcases, studio PBR lighting, and smooth 60fps camera choreography.',
    deliverables: ['Three.js & WebGL', 'Procedural Shaders', 'Damped Controls'],
  },
  {
    number: '04',
    title: 'SEO & Conversion Architecture',
    description:
      'Search-indexed page structure, fast Core Web Vitals, and high-clarity user journeys built for real business portals.',
    deliverables: ['Semantic Markup', 'Fast Page Loads', 'Structured Metadata'],
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'Studio Overview',
    position: [0, 6.8, 13.8],
    target: [0, 1.35, 0],
  },
  {
    id: 'workstation',
    label: 'Dev Rig',
    position: [3.2, 3.1, 4.9],
    target: [0, 1.65, 0],
  },
  {
    id: 'gallery',
    label: 'Site Ring',
    position: [-8.8, 4.8, 9.6],
    target: [0, 1.5, 0.2],
  },
  {
    id: 'orbital',
    label: 'Top Orbital',
    position: [0.1, 14.5, 5.2],
    target: [0, 0.8, 0],
  },
];

export const LIGHTING_MOODS: LightingMood[] = [
  {
    id: 'cobalt',
    label: 'Studio Cobalt',
    swatch: '#38bdf8',
    bgHex: 0x070b14,
    fogDensity: 0.026,
    keyColor: 0xfff1dc,
    keyIntensity: 2.3,
    hemiSky: 0x7dd3fc,
    hemiGround: 0x0f172a,
    rimColor: 0x38bdf8,
    rimIntensity: 1.65,
  },
  {
    id: 'amber',
    label: 'Warm Amber',
    swatch: '#f59e0b',
    bgHex: 0x0d0a09,
    fogDensity: 0.025,
    keyColor: 0xffe4b8,
    keyIntensity: 2.45,
    hemiSky: 0xfdba74,
    hemiGround: 0x1c1411,
    rimColor: 0xf59e0b,
    rimIntensity: 1.55,
  },
  {
    id: 'emerald',
    label: 'Nordic Emerald',
    swatch: '#34d399',
    bgHex: 0x060e0d,
    fogDensity: 0.026,
    keyColor: 0xf4f8ff,
    keyIntensity: 2.2,
    hemiSky: 0x6ee7b7,
    hemiGround: 0x0b1a17,
    rimColor: 0x10b981,
    rimIntensity: 1.6,
  },
];
