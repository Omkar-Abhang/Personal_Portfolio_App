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
