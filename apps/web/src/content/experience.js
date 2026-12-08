// Each number appears once on the page: the headline figures live in `results`
// (from profile.impact), so the bullets describe how, not the same numbers again.
// The first `visibleHighlights` bullets show by default; the rest sit behind "Show more".

export const experience = [
  {
    role: 'Software Development Engineer, Full Stack',
    company: 'IESG Labs Pvt Ltd',
    location: 'Pune',
    period: 'May 2025 – Present',
    context: 'An enterprise analytics platform giving retail organisations financial and operational BI.',
    showResults: true,
    visibleHighlights: 3,
    highlights: [
      'Designed and delivered production REST APIs and microservices in Python/FastAPI (Pydantic, SQLAlchemy) and Java/Spring Boot, powering real-time retail analytics over millions of records across multi-year datasets.',
      'Built event-driven data pipelines on RabbitMQ and MQTT for high-throughput IoT ingestion, with a fault-tolerant, horizontally scalable design reaching 99.9% data consistency.',
      'Architected a configurable scheduling and orchestration system that automates analytics reporting and improved delivery SLAs.',
      'Tuned analytical workloads by rewriting SQL, adding indexes and changing storage layouts across PostgreSQL, MySQL and InfluxDB.',
      'Secured REST APIs with JWT and OAuth2, including Supabase Auth and a GitHub App integration for permissioned service access.',
      'Established CI/CD with Docker and Portainer for automated, low-downtime rollouts, and added Grafana monitoring and alerting that cut production incidents by 50%.',
    ],
    tags: ['FastAPI', 'Spring Boot', 'RabbitMQ', 'MQTT', 'PostgreSQL', 'InfluxDB', 'Redis', 'Docker', 'Grafana'],
  },
  {
    role: 'ReactJS Developer Intern',
    company: 'Celebal Technologies',
    location: 'Pune',
    period: 'Aug 2024 – Feb 2025',
    visibleHighlights: 2,
    highlights: [
      'Built a full-stack dam door control application with live monitoring and control workflows using React.js and REST APIs.',
      'Delivered digital signage interfaces for retail and fuel-station brands using React.js, Tailwind CSS and Ant Design.',
    ],
    tags: ['React.js', 'Tailwind CSS', 'Ant Design', 'REST APIs'],
  },
];
