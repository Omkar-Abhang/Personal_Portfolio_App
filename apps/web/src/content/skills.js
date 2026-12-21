// `primary` groups are the backend/data core and render larger; the rest render as "also".
export const skills = [
  {
    group: 'Backend & APIs',
    primary: true,
    items: ['Python', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'Java', 'Spring Boot', 'Hibernate', 'REST API design', 'Microservices', 'Async I/O', 'System design'],
  },
  {
    group: 'Messaging & pipelines',
    primary: true,
    items: ['RabbitMQ', 'MQTT (EMQX)', 'Event-driven architecture', 'ETL / ELT', 'Apache Kafka (familiar)'],
  },
  {
    group: 'Databases',
    primary: true,
    items: ['PostgreSQL', 'MySQL', 'InfluxDB', 'MongoDB', 'Redis', 'pgvector', 'Schema design', 'Indexing & query optimisation'],
  },
  {
    group: 'Cloud & DevOps',
    primary: true,
    items: ['Docker', 'GitHub Actions', 'CI/CD', 'AWS (EC2, S3, RDS)', 'Portainer', 'Grafana', 'Linux', 'Bash'],
  },
  { group: 'Security & caching', items: ['JWT', 'OAuth2', 'Supabase Auth', 'GitHub App integration', 'Redis'] },
  { group: 'IoT', items: ['MQTT', 'BACnet', 'Modbus', 'TCP/IP', 'Time-series pipelines'] },
  { group: 'ML & AI', items: ['NumPy', 'Pandas', 'scikit-learn', 'OpenAI API', 'MCP'] },
  { group: 'Frontend', items: ['React.js', 'JavaScript', 'Tailwind CSS', 'Ant Design'] },
];

// Match terms for the "Where I used it" map (src/lib/skillEvidence.js): how each skill is written in
// projects.js stacks/contributions and experience.js tags/highlights. Skills without an entry match
// by their own name. Kept separate so the `skills` shape the assistant export reads stays unchanged.
// A term with a capital letter matches case-sensitively (so "REST" and "React" skip "at rest" and
// "react to"); an all-lowercase term matches any case. Sentence-case names made of ordinary words
// therefore carry a lowercase alias, so they still match mid-sentence.
export const skillAliases = {
  'REST API design': ['REST', 'RESTful', 'REST APIs'],
  Microservices: ['microservices'],
  'Async I/O': ['async I/O'],
  'System design': ['system design'],
  'MQTT (EMQX)': ['MQTT', 'EMQX'],
  'Event-driven architecture': ['event-driven'],
  'ETL / ELT': ['ETL', 'ELT'],
  'Apache Kafka (familiar)': ['Kafka'],
  'Schema design': ['schema design'],
  'Indexing & query optimisation': ['indexing', 'indexes', 'query optimisation'],
  'AWS (EC2, S3, RDS)': ['AWS', 'EC2', 'S3', 'RDS'],
  'GitHub App integration': ['GitHub App'],
  // Not 'time-series' on its own: RetailIQ's "time-series training" is model training, not a pipeline.
  'Time-series pipelines': ['time-series pipelines'],
  'React.js': ['React'],
};

// Places that mention a skill's terms but aren't evidence of it, by project name or company.
// Celebal: the intern bullet and tags are about calling REST APIs from React, not designing them.
export const skillExclusions = {
  'REST API design': ['Celebal Technologies'],
};
