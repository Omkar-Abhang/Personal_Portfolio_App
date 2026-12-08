// Personal details and positioning. Every fact here comes from the résumés;
// docs/ROADMAP.md rule: never invent metrics or show client names/infrastructure.

export const profile = {
  name: 'Omkar Abhang',
  roles: ['Software Engineer', 'Backend Engineer', 'Full Stack Developer'],
  location: 'Pune, India',
  // Hero line under the CTAs, linking to the award photo (verified by the plaque and event screen).
  highlight: { text: 'Ginti.ai won the Best In-house Product Development Award, 2025–26', href: '#education' },
  // Hero greeting: names the person and role before the headline.
  greeting: "I'm Omkar Abhang, a backend and full-stack software engineer in Pune.",
  headline: 'I build the systems behind the insights.',
  // Same headline split into lines for the hero reveal.
  headlineLines: ['I build the systems', 'behind the insights.'],
  intro:
    'Building scalable backend systems, distributed data pipelines, IoT integrations and reliable applications using Python, FastAPI and cloud technologies.',
  about: [
    'I am a backend and data engineer with 1.5+ years of production experience. I design REST APIs and microservices in Python/FastAPI and Java/Spring Boot, and the event-driven pipelines that feed them: MQTT and RabbitMQ ingestion, time-series storage, and the SQL tuning that keeps analytics fast across millions of records.',
    'Today I work on an enterprise analytics platform for retail organisations, building its APIs, data pipelines, report scheduling and deployment tooling. I care about secure APIs (JWT, OAuth2), clear service boundaries and calm, repeatable releases with Docker and CI/CD.',
    'Frontend is part of the toolkit too: I started out as a React developer and still build React interfaces when a project needs them.',
  ],
  // Professional headshot supplied by Omkar (2026-12-08). A higher-resolution original would be sharper on retina screens.
  portrait: { src: '/images/omkar-portrait.webp', width: 440, height: 550, alt: 'Omkar Abhang, smiling, in a white shirt' },
  glance: [
    { label: 'Based in', value: 'Pune, India' },
    { label: 'Now', value: 'SDE, Full Stack @ IESG Labs' },
    { label: 'Focus', value: 'APIs, data pipelines, IoT' },
    { label: 'Education', value: 'MCA, CGPA 9.23' },
  ],
  links: {
    email: 'omkarabhang36@gmail.com',
    github: 'https://github.com/Omkar-Abhang',
    linkedin: 'https://www.linkedin.com/in/omkar-abhang',
  },
  resume: {
    primary: { label: 'Résumé (Python / backend)', href: '/resume/omkar-abhang-python.pdf' },
    secondary: { label: 'Résumé (Java / Spring Boot)', href: '/resume/omkar-abhang-java.pdf' },
  },
};

// Verified headline results, shown once: as the Results row of the IESG Labs role (Experience).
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
