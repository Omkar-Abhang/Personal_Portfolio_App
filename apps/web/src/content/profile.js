// Personal details and positioning. Every fact here comes from the resumes;
// docs/ROADMAP.md rule: never invent metrics or show client names/infrastructure.

// Job title used everywhere: hero, top bar, <title>, link previews and JSON-LD (index.html).
const title = 'Software Engineer (Backend)';

export const profile = {
  name: 'Omkar Abhang',
  title,
  roles: [title, 'Backend Engineer', 'Full Stack Developer'],
  location: 'Pune, India',
  // Owner-provided wording; shown as the hero pill.
  availability: 'Open to opportunities for backend, full-stack and software roles',
  // Hero line under the CTAs, linking to the award photo (verified by the plaque and event screen).
  highlight: { text: 'Ginti.ai won the Best In-house Product Development Award, 2025–26', href: '#recognition' },
  // Hero greeting: names the person and role before the headline.
  greeting: "I'm Omkar Abhang, a backend and full-stack software engineer in Pune.",
  headline: 'I build the systems behind the insights.',
  // Same headline split into lines for the hero reveal.
  headlineLines: ['I build the systems', 'behind the insights.'],
  // The experience figure appears only here (not repeated in About).
  intro:
    '1.5+ years building production REST APIs, microservices and event-driven data pipelines with Python/FastAPI and Java/Spring Boot.',
  // Phrases of `intro` the hero sets in bold, so the stack reads at a glance.
  introEmphasis: ['1.5+ years', 'Python/FastAPI', 'Java/Spring Boot'],
  about: [
    'I am a backend and data engineer. I design REST APIs and microservices, and the event-driven pipelines that feed them: MQTT and RabbitMQ ingestion, time-series storage, and the SQL tuning that keeps analytics fast across millions of records.',
    'Today I work on an enterprise analytics platform for retail organisations, building its APIs, data pipelines, report scheduling and deployment tooling. I care about secure APIs (JWT, OAuth2), clear service boundaries and calm, repeatable releases with Docker and CI/CD.',
    'Frontend is part of the toolkit too: I started out as a React developer and still build React interfaces when a project needs them.',
  ],
  // Professional headshot supplied by Omkar (2026-12-08). A higher-resolution original would be sharper on retina screens.
  portrait: { src: '/images/omkar-portrait.webp', width: 880, height: 1100, alt: 'Omkar Abhang, smiling, in a dark suit and white shirt' },
  glance: [
    { label: 'Based in', value: 'Pune, India' },
    { label: 'Now', value: 'SDE, Full Stack @ IESG Labs' },
    { label: 'Focus', value: 'APIs, data pipelines, IoT' },
    { label: 'Education', value: 'MCA' },
  ],
  links: {
    email: 'omkarabhang36@gmail.com',
    github: 'https://github.com/Omkar-Abhang',
    linkedin: 'https://www.linkedin.com/in/omkar-abhang',
  },
  resume: {
    primary: { label: 'Resume (Python / backend)', href: '/resume/omkar-abhang-python.pdf' },
    secondary: { label: 'Resume (Java / Spring Boot)', href: '/resume/omkar-abhang-java.pdf' },
  },
};

// Verified headline results, shown once: as the results row in About.
export const impact = [
  {
    value: 50,
    suffix: '+',
    label: 'retail organisations',
    detail: 'use the analytics platform I build APIs, pipelines and reporting for.',
  },
  {
    value: 700,
    suffix: '+',
    label: 'sites',
    detail: 'streaming operational data into those pipelines.',
  },
  {
    value: 70,
    prefix: '~',
    suffix: '%',
    label: 'faster analytical queries',
    detail: 'through SQL rewrites, indexing and storage-layout changes across PostgreSQL, MySQL and InfluxDB.',
  },
  {
    value: 80,
    prefix: '~',
    suffix: '%',
    label: 'less manual reporting effort',
    detail: 'after I architected a configurable scheduling and orchestration system for automated analytics reports.',
  },
];
