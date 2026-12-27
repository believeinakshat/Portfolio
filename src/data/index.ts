import type { Experience, Skill } from '../types';
import exploreGenai from '../assets/certificates/explore-genai-vertex.webp';
import genaiApps from '../assets/certificates/genai-apps-streamlit.webp';
import ictPaper from '../assets/certificates/ict4sd-paper.webp';
import ictPresentation from '../assets/certificates/ict4sd-presentation.webp';
import ictTitleCard from '../assets/certificates/ict4sd-title-card.webp';
import industryIot from '../assets/certificates/industry-iot.webp';
import nayiRahein from '../assets/certificates/nayi-rahein.webp';
import outskill from '../assets/certificates/outskill-genai.webp';
import promptDesign from '../assets/certificates/prompt-design-vertex.webp';
import realWorldAi from '../assets/certificates/real-world-ai-imagen.webp';
import richDocuments from '../assets/certificates/rich-documents-rag.webp';
import techgyanJava from '../assets/certificates/techgyan-java.webp';
import techgyanPython from '../assets/certificates/techgyan-python.webp';

export const person = {
  handle: 'believeinakshat',
  name: 'Akshat Sharma',
  email: 'sharmakshat99@gmail.com',
  location: 'Dubai, United Arab Emirates',
  github: 'https://github.com/believeinakshat',
  linkedin: 'https://linkedin.com/in/believeinakshatsharma',
};

export const paperUrl = 'https://doi.org/10.1007/978-3-032-06694-7_50';

export const experiences: Experience[] = [
  {
    id: 'bookmag',
    short: 'BookMAG',
    year: 'Now',
    position: 'Technical Project Manager',
    company: 'BookMAG',
    duration: 'Jul 2026 - Present',
    description: [
      'Lead delivery of an AI-powered travel platform for travellers and travel agencies, managing a team of 8.',
      'Conducted market research, designed the system architecture and database, selected the tech stack and authored the technical requirements documents (TRDs).',
      'Recruited the team from scratch; translate requirements into designs, review web and mobile UX, and contribute to feature prioritisation.',
    ],
    technologies: ['Software Architecture', 'Database Design', 'SaaS Development', 'Product Management', 'Team Management'],
  },
  {
    id: 'dmag',
    short: 'DMAG',
    year: '2026',
    position: 'AI & IT Operations Specialist',
    company: 'DMAG International Properties LLC',
    duration: 'Feb 2026 - Present',
    description: [
      'Operate and monitor AI tools, integrate them with the CRM and other business systems, and automate repetitive workflows.',
      'Manage access control, security and backups.',
    ],
    technologies: ['AI Tools', 'CRM Integration', 'Automation', 'IT Operations'],
  },
  {
    id: 'rainbow',
    short: 'Rainbow',
    year: '2025',
    position: 'Property Consultant',
    company: 'Rainbow Properties LLC Dubai',
    duration: 'Nov 2025 - Feb 2026',
    description: ['Handled client outreach, follow-ups and property sales in the Dubai real estate market.'],
    technologies: ['Sales', 'Client Communication'],
  },
  {
    id: 'iconma',
    short: 'ICONMA',
    year: '2025',
    position: 'IT Recruiter',
    company: 'ICONMA',
    duration: 'Jul 2025 - Sep 2025',
    description: ['Specialised in IT recruitment for Google, Apple and Salesforce, covering sourcing, screening and interview coordination.'],
    technologies: ['Recruiting'],
  },
  {
    id: 'wonderland',
    short: 'WonderLand',
    year: '2024',
    position: 'Data Analyst (AI)',
    company: 'WonderLand',
    duration: 'Nov 2024 - Apr 2025',
    description: ['Developed dashboards and automated manual reporting, reducing the time the team spent collecting data.'],
    technologies: ['Python', 'Artificial Intelligence', 'Data Analysis'],
  },
  {
    id: 'techgyan',
    short: 'TechGyan',
    year: '2024',
    position: 'Python Intern',
    company: 'TechGyan',
    duration: 'May 2024 - Jul 2024',
    description: ['Developed data projects in Python in a fully remote environment.'],
    technologies: ['Python'],
  },
  {
    id: 'cosmic',
    short: 'COSMIC365.AI',
    year: '2023',
    position: 'Data Science Intern',
    company: 'COSMIC365.AI',
    duration: 'Nov 2023 - Apr 2024',
    description: ['Analysed website user behaviour in Python and ran A/B tests to improve user retention.'],
    technologies: ['Python', 'Data Analysis', 'A/B Testing'],
  },
  {
    id: 'uproi',
    short: 'Uproi',
    year: '2022',
    position: 'Search Engine Optimization Analyst (Intern)',
    company: 'Uproi - Digital Marketing Agency',
    duration: 'May 2022 - Jul 2022',
    description: ['Executed off-page SEO that contributed to a 15% increase in visibility and engagement.'],
    technologies: ['SEO', 'WordPress'],
  },
];

/** Where a skill was used outside a job. */
export const places: Record<string, { name: string; note: string; href: string; action: string }> = {
  airs: { name: 'Automated Incident Response System', note: 'Project and published research', href: '#project-airs', action: 'See the project' },
  nebula: { name: 'Nebula', note: 'Sales analytics dashboard', href: '#project-nebula', action: 'See the project' },
  healthwise: { name: 'HealthWise', note: 'Health risk checks', href: '#project-healthwise', action: 'See the project' },
  nasdock: { name: 'NasDock', note: 'Stock range estimates', href: '#project-nasdock', action: 'See the project' },
  gola: { name: 'Gola', note: 'Interactive 3D globes', href: '#project-gola', action: 'See the project' },
  games: { name: 'Video Game Sales Analysis', note: 'Team project', href: '#project-games', action: 'See the project' },
  axcrypt: { name: 'AxCrypt', note: 'Team project', href: '#project-axcrypt', action: 'See the project' },
  portfolio: { name: 'This portfolio', note: 'You are looking at it', href: '/made/index.html#portfolio', action: 'See how it was made' },
  credentials: { name: 'Google Cloud skill badges', note: 'Earned in 2025', href: '#credentials', action: 'See certifications' },
};

export const visitors = [
  { id: 'hiring', choice: "I'm hiring", next: 'Every role, with dates and details. No buzzword bingo.', action: 'See experience', href: '#journey' },
  { id: 'lead', choice: 'I need a project led', next: 'See how BookMAG goes from research to delivery, one sensible step at a time.', action: 'See BookMAG', href: '#bookmag' },
  { id: 'developer', choice: "I'm a developer", next: 'Press the buttons first. Judge the code second.', action: 'Try projects', href: '#projects' },
];

export const stages = [
  { name: 'Research', text: 'Studied how existing travel platforms work, what they are missing, and where the business opportunity lies.', output: 'Market research' },
  { name: 'Architecture', text: 'Designed the system architecture and database from scratch, selected the tech stack and tools, and defined how the platform should perform.', output: 'Architecture and database design' },
  { name: 'Requirements', text: 'Documented the plan as workflows and technical requirements that the team builds from.', output: 'Workflows and TRDs' },
  { name: 'Team', text: 'Built the team from scratch, applying earlier experience in IT recruitment.', output: 'A team of 8' },
  { name: 'Delivery', text: 'Turn requirements into designs, review the web and mobile experience, and help decide what gets built first.', output: 'In progress' },
];

/** Scoring weights used by Nebula (lib/scoring.ts). */
export const scoreWeights = [
  { id: 'calls', name: 'Calls', weight: 3, start: 18, max: 60 },
  { id: 'leads', name: 'Leads', weight: 1, start: 12, max: 40 },
  { id: 'prospects', name: 'Prospects', weight: 3, start: 6, max: 30 },
  { id: 'rsvp', name: 'RSVPs', weight: 10, start: 3, max: 15 },
  { id: 'meetings', name: 'Meetings', weight: 15, start: 2, max: 10 },
  { id: 'sales', name: 'Sales', weight: 20, start: 1, max: 10 },
];

const P = 'Product and leadership';
const D = 'Architecture and development';
const A = 'AI and data';
export const skills: Skill[] = [
  { name: 'IT Project Management', group: P, where: ['bookmag'] },
  { name: 'Product Management', group: P, where: ['bookmag'] },
  { name: 'Product Strategy', group: P, where: ['bookmag'] },
  { name: 'Technical Leadership', group: P, where: ['bookmag'] },
  { name: 'Team Management', group: P, where: ['bookmag'] },
  { name: 'Market Research', group: P, where: ['bookmag'] },
  { name: 'Recruiting', group: P, where: ['iconma', 'bookmag'] },
  { name: 'Software Architecture', group: D, where: ['bookmag'] },
  { name: 'Database Design', group: D, where: ['bookmag'] },
  { name: 'SaaS Development', group: D, where: ['bookmag'] },
  { name: 'Next.js', group: D, where: ['healthwise', 'nebula', 'gola'] },
  { name: 'TypeScript', group: D, where: ['healthwise', 'nebula', 'gola', 'portfolio'] },
  { name: 'React', group: D, where: ['healthwise', 'nebula', 'gola', 'portfolio'] },
  { name: 'Three.js', group: D, where: ['gola', 'portfolio'] },
  { name: 'Tailwind CSS', group: D, where: ['healthwise', 'nebula', 'gola'] },
  { name: 'Git and GitHub', group: D, where: ['healthwise'] },
  { name: 'User Interface Design', group: D, where: ['healthwise', 'nasdock', 'gola', 'portfolio'] },
  { name: 'Python', group: A, where: ['cosmic', 'techgyan', 'wonderland', 'airs', 'nasdock', 'axcrypt', 'games'] },
  { name: 'Machine Learning', group: A, where: ['airs', 'nasdock'] },
  { name: 'Keras', group: A, where: ['nasdock'] },
  { name: 'Data Analysis', group: A, where: ['cosmic', 'wonderland', 'nasdock', 'games'] },
  { name: 'Data Visualisation', group: A, where: ['games', 'nebula', 'nasdock'] },
  { name: 'Automation', group: A, where: ['airs', 'dmag'] },
  { name: 'Cybersecurity', group: A, where: ['airs'] },
  { name: 'Generative AI', group: A, where: ['credentials'] },
  { name: 'Gemini', group: A, where: ['credentials'] },
  { name: 'Vertex AI', group: A, where: ['credentials'] },
];

/** Certificates shown in the moving strip, in this order. `text` is read out by screen readers. */
export const certifications = [
  { image: ictPaper, text: 'Paper certificate for Automated Incident Response System for Cybersecurity Threat Mitigation, ICT4SD, Jul 2025' },
  { image: ictTitleCard, text: 'Conference title card for Automated Incident Response System for Cybersecurity Threat Mitigation, ICT4SD, Jul 2025' },
  { image: ictPresentation, text: 'Presentation certificate for Automated Incident Response System for Cybersecurity Threat Mitigation, ICT4SD, Jul 2025' },
  { image: exploreGenai, text: 'Explore Generative AI with the Vertex AI Gemini API, Google Cloud, Jun 2025' },
  { image: industryIot, text: 'Introduction to Industry 4.0 and Industrial Internet of Things, IIT Kharagpur (NPTEL), May 2025' },
  { image: genaiApps, text: 'Develop GenAI Apps with Gemini and Streamlit, Google Cloud, May 2025' },
  { image: outskill, text: 'Generative AI Mastermind, Outskill' },
  { image: richDocuments, text: 'Inspect Rich Documents with Gemini Multimodality and Multimodal RAG, Google Cloud, Apr 2025' },
  { image: techgyanPython, text: 'Python Programming, TechGyan, Mar 2025' },
  { image: realWorldAi, text: 'Build Real World AI Applications with Gemini and Imagen, Google Cloud, Apr 2025' },
  { image: nayiRahein, text: '60-hour internship programme, Nayi Rahein, Oct 2024 to Jun 2025' },
  { image: promptDesign, text: 'Prompt Design in Vertex AI, Google Cloud, Apr 2025' },
  { image: techgyanJava, text: 'Java Programming, TechGyan, Mar 2025' },
];
