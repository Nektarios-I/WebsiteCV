/**
 * Site content: the single source of truth for every page and 3D scene.
 *
 * Edit this file, commit, and push to `main`; Vercel redeploys automatically.
 * Content mirrors the base CV. Links to private repositories are left out on
 * purpose because visitors would only see a 404.
 */

import type {
  EducationEntry,
  ExperienceEntry,
  ProjectEntry,
  SkillGroup,
  ThesisEntry,
} from './src/types';

export const PERSONAL = {
  name: 'Nektarios Ioannou',
  title: 'Computer Science Student',
  tagline: 'Machine learning, data and reliable software.',
  bio: 'Fourth-year bachelor student in Computer Science at the University of Cyprus (GPA 9.5 / 10), driven by curiosity, discipline, and a genuine passion for solving hard problems. I enjoy turning complex ideas into useful, productive tools and reliable systems, whether that means working through theoretical questions in my thesis, building practical software from scratch, or ideally combining both.',
  goal: 'My goal is to pursue research-oriented postgraduate studies while contributing to industry engineering teams.',
  location: 'Larnaca, Cyprus',
} as const;

export const CONTACT = {
  email: 'ioannou.nektarios@ucy.ac.cy',
  linkedin: 'https://www.linkedin.com/in/nektarios-ioannou',
  github: 'https://github.com/Nektarios-I',
} as const;

export const SITE_CONFIG = {
  title: `${PERSONAL.name} | ${PERSONAL.title}`,
  description:
    'Interactive CV of Nektarios Ioannou, Computer Science student at the University of Cyprus working on machine learning, data and software engineering.',
  url: 'https://website-cv-rho.vercel.app',
} as const;

/** Public CV download. The phone number is intentionally not in this file. */
export const RESUME = {
  file: '/Nektarios_Ioannou_CV.pdf',
  label: 'Download CV',
} as const;

/** Newest first. Dates are YYYY-MM, a plain year, or free text. */
export const EXPERIENCE: ExperienceEntry[] = [
  {
    id: 'hfm-bi',
    company: 'HFM',
    role: 'Business Intelligence Intern',
    startDate: '2026-06',
    endDate: '2026-08',
    location: 'Larnaca, Cyprus',
    summary:
      'Automation, documentation and monitoring tools for a business intelligence team.',
    highlights: [
      'Developed automation workflows in Microsoft Fabric and Python notebooks for BI documentation, data-quality processes, and cloud-job monitoring.',
      'Built a glossary synchronisation tool that compared business terms with Power BI data-model elements using string-similarity methods and LLM-assisted description generation.',
      'Created a Power BI report-documentation tool that extracted report metadata and visual configuration and generated standardised documentation.',
      'Designed a cost-conscious monitoring solution using Fabric REST APIs, scheduled notebooks, custom metadata tables, and Power BI dashboards.',
      'Presented the work, prepared handover documentation, and worked with teammates to check outputs and improve usability.',
    ],
    technologies: ['Microsoft Fabric', 'Python', 'Power BI', 'REST APIs'],
  },
  {
    id: 'humeral-intern',
    company: 'Humeral',
    role: 'ML Research and Full End-to-End Implementation Intern',
    startDate: '2025-06',
    endDate: '2025-08',
    location: 'Remote / Cyprus',
    summary:
      'Estimating Standing Long Jump distance from inertial sensor and video data.',
    highlights: [
      'Developed an ML approach to estimate Standing Long Jump distance from inertial sensor and video data, working with limited training data and computing resources.',
      'Designed and ran experiments in TensorFlow and scikit-learn to compare pose-estimation and regression approaches and assess model performance.',
      'Processed movement signals, extracted features through signal processing and feature extraction (filtering, windowing and PCA), visualised results, and documented findings.',
      'Built a simple interface to run the full workflow.',
    ],
    technologies: ['Python', 'TensorFlow', 'scikit-learn', 'Signal processing'],
  },
  {
    id: 'humeral-research',
    company: 'Humeral',
    role: 'Machine Learning Research Collaborator',
    startDate: 'Summer 2024',
    location: 'Remote / Cyprus',
    summary: 'Machine learning models for Counter-Movement Jump analysis.',
    highlights: [
      'Worked with a sports-science research team to build, train, and evaluate machine learning models for Counter-Movement Jump analysis.',
      'Processed motion data from sensors and video, engineered features, and supported model development and evaluation.',
    ],
    technologies: ['Python', 'scikit-learn', 'Feature engineering'],
  },
];

export const THESIS: ThesisEntry = {
  id: 'thesis-chase',
  title: 'Chase Termination in Ontologies',
  subtitle: 'Undergraduate thesis',
  startDate: '2026',
  endDate: 'Present',
  topics: ['Ontologies', 'Knowledge representation', 'Database theory'],
  highlights: [
    'Working on the Chase Termination Problem, focusing on fairness conditions on TGDs (tuple-generating dependencies).',
    'The research is ongoing; no main result is claimed yet.',
  ],
};

export const EDUCATION: EducationEntry[] = [
  {
    id: 'ucy',
    institution: 'University of Cyprus',
    degree: 'B.Sc. in Computer Science',
    startDate: '2022-09',
    endDate: 'Present',
    location: 'Nicosia, Cyprus',
    grade: 'GPA 9.5 / 10',
    coursework: [
      'Data Structures and Algorithms',
      'Object-Oriented Programming',
      'Software Engineering',
      'Practical Databases',
      'Artificial Intelligence',
      'Machine Learning',
      'Operating Systems',
      'Computer Architecture',
      'Database Theory and Ontologies',
      'Distributed Systems',
      'Security',
      'Theory of Computation',
      'Parallel Programming',
    ],
  },
  {
    id: 'aradippou',
    institution: 'Aradippou High School',
    degree: 'Apolytirion',
    location: 'Larnaca, Cyprus',
    grade: 'Grade 19.90 / 20',
  },
];

export const PROJECTS: ProjectEntry[] = [
  {
    id: 'acp',
    title: 'Agent Control Plane',
    description:
      'An orchestration system for bounded coding tasks between worker agents and reviewer agents.',
    highlights: [
      'Building an agent orchestration system with CLI and UI layers for bounded coding tasks between worker agents and reviewer agents.',
      'Implemented role separation across language models, with stronger models for planning and review and lighter models for implementation and analysis.',
      'Implemented review-gated execution loops with durable run state in Redis, human-in-the-loop controls, and integrations with the Perplexity API and the GitHub API.',
    ],
    technologies: ['TypeScript', 'Fastify', 'BullMQ', 'Redis'],
    category: 'AI systems',
    date: '2026 – Present',
    links: { github: 'https://github.com/Nektarios-I/AgentsNetwork' },
  },
  {
    id: 'whisper',
    title: 'Greek Whisper',
    description:
      'Preparing OpenAI Whisper for Greek speech, intended for an educational application.',
    highlights: [
      'Preparing fine-tuning of OpenAI Whisper for the Greek language.',
      'The intended use is an educational application.',
    ],
    technologies: ['Python', 'OpenAI Whisper'],
    category: 'Machine learning',
    date: '2026 – Present',
    links: {},
  },
  {
    id: 'football',
    title: 'Football Analytics Platform',
    description:
      'A research platform that reconciles free football data sources into one shared schema.',
    highlights: [
      'Combining free football data sources and reconciling records into a shared schema for teams, competitions, matches, markets, and odds providers.',
      'Built the initial data-ingestion layer in Python with FastAPI, PostgreSQL (SQL), and Docker, and assessed source selection, free-tier limits, collection reliability, and data availability.',
      'Designed a specialised-model and final-model prediction workflow that remains planned or experimental; no custom model has been trained or fine-tuned.',
    ],
    technologies: ['Python', 'FastAPI', 'PostgreSQL', 'Docker'],
    category: 'Data engineering',
    date: '2026 – Present',
    links: {},
  },
  {
    id: 'corehouse',
    title: 'Corehouse Pilates Studio',
    description:
      'A live marketing and booking platform, delivered for a real client.',
    highlights: [
      'Worked with the studio owner through interviews and prototypes to gather requirements and turn business needs into clear specifications.',
      'Delivered a live marketing and booking platform for the studio.',
      'Iterated with the client through design, testing, feedback, and refinement.',
    ],
    technologies: ['Client delivery', 'Requirements', 'Web platform'],
    category: 'Client work',
    date: '2026',
    links: { live: 'https://corehousepilatescy.com' },
  },
  {
    id: 'slj',
    title: 'Standing Long Jump Prediction',
    description:
      'From raw sensor and video data to a jump-distance estimate, with an interface for the full workflow.',
    highlights: [
      'A visual and technical showcase of the system developed during the Humeral internship.',
      'Covers sensor signals, event timing, feature extraction and regression for jump length.',
    ],
    technologies: ['Python', 'TensorFlow', 'scikit-learn'],
    category: 'Machine learning',
    date: '2025',
    links: { github: 'https://github.com/Nektarios-I/SLJ_Prediction_Showcase' },
  },
  {
    id: 'cmj',
    title: 'Counter-Movement Jump Models',
    description:
      'A regression workflow that predicts jump outcome from biomechanical features.',
    highlights: [
      'Lasso feature selection, grid search with cross-validation, and a comparison of several regression models.',
      'Published with synthetic sample data, because the original athlete measurements are private.',
    ],
    technologies: ['Python', 'scikit-learn', 'Jupyter'],
    category: 'Machine learning',
    date: '2024',
    links: { github: 'https://github.com/Nektarios-I/CMJ_ML_Prediction' },
  },
  {
    id: 'kouppi',
    title: 'Kouppi',
    description:
      'A multiplayer web version of the Kouppi card game, with real-time rooms and spectators.',
    highlights: [
      'Single-player and real-time multiplayer modes over Socket.IO, with lobbies, chat and spectators.',
      'Monorepo with a shared, tested game core and typed messages between client and server.',
    ],
    technologies: ['TypeScript', 'Next.js', 'Socket.IO'],
    category: 'Web',
    date: '2025',
    links: {
      live: 'https://kouppi-web.vercel.app',
      github: 'https://github.com/Nektarios-I/Kouppi',
    },
  },
];

export const SKILLS: SkillGroup[] = [
  { category: 'Programming', skills: ['Python', 'Java', 'C', 'SQL'] },
  {
    category: 'Machine Learning',
    skills: [
      'Feature engineering',
      'Regression',
      'Model evaluation',
      'Computer vision',
      'TensorFlow',
      'scikit-learn',
    ],
  },
  {
    category: 'Signal & Data Analysis',
    skills: [
      'Signal processing',
      'Sensor data analysis',
      'Video data analysis',
      'Data visualisation',
    ],
  },
  {
    category: 'Data & Systems',
    skills: [
      'Data ingestion',
      'Schema design',
      'PostgreSQL',
      'REST APIs',
      'Microsoft Fabric',
      'Power BI',
    ],
  },
  {
    category: 'Research Methods',
    skills: ['Experimental design', 'Technical reporting'],
  },
  {
    category: 'Knowledge Representation',
    skills: ['Ontologies', 'Tuple-generating dependencies', 'Chase reasoning'],
  },
];
