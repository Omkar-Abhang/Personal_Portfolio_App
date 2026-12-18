// Each project: problem, contribution, architecture (as a flow), stack, outcomes.
// `outcomes` lists only verified results from the résumés; leave it empty rather than guess.
// Optional: `url` (live site), `repo` (source code), `image` (screenshot), `featured`, `award`. Without an image, the card draws
// its architecture flow as a diagram instead.
//
// Pending details from Omkar before they can be added (never invent them):
//   - PCM Real-Time Analytics (professional)
//   - IoT Escalator/Travelator Monitoring (professional)
//   - Other independent projects + GitHub links (personal)

export const githubProfile = 'https://github.com/Omkar-Abhang?tab=repositories';

export const projectGroups = [
  {
    id: 'professional',
    label: 'Professional',
    projects: [
      {
        name: 'Ginti.ai',
        kind: 'IoT data & analytics platform',
        url: 'https://www.ginti.ai',
        // Screenshot of the public homepage, captured 2026-12-08.
        image: { src: '/images/projects/ginti.webp', width: 1200, height: 750, alt: 'Ginti.ai homepage: "The Future of Footfall Analysis"' },
        problem:
          'Footfall data arrives from many OEM counting devices, each with its own format, and has to become one consistent, queryable analytics stream.',
        contribution: [
          'Built Python ingestion pipelines on MQTT and RabbitMQ that ingest and process millions of footfall records.',
          'Designed FastAPI REST APIs over PostgreSQL and InfluxDB for high-volume storage, retrieval and analytics.',
          'Built normalisation workflows for footfall, gender and visitor-group analytics, wired into real-time monitoring dashboards.',
        ],
        architecture: ['OEM devices', 'MQTT', 'RabbitMQ', 'Python workers', 'PostgreSQL + InfluxDB', 'FastAPI', 'Dashboards'],
        stack: ['Python', 'FastAPI', 'MQTT', 'RabbitMQ', 'PostgreSQL', 'InfluxDB', 'Docker'],
        outcomes: ['Millions of footfall records ingested from multiple device vendors'],
        // The award adds the badge and the featured ring; all project cards are the same size.
        featured: true,
        award: 'Best In-house Product Development Award, 2025–26',
      },
      {
        name: 'Vidyutt.io',
        kind: 'Industrial IoT & smart energy management',
        url: 'https://www.vidyutt.io',
        // Screenshot of the public homepage, captured 2026-12-08.
        image: { src: '/images/projects/vidyutt.webp', width: 1200, height: 750, alt: 'Vidyutt.io homepage: "Smart Energy & Asset Management for Multi-Location Businesses"' },
        problem:
          'Industrial sites run a mix of modern devices and legacy systems that speak different protocols, which makes unified telemetry and energy management hard.',
        contribution: [
          'Developed backend services integrating heterogeneous industrial devices and legacy systems over MQTT, BACnet, Modbus and TCP/IP.',
          'Designed FastAPI REST APIs for device communication, configuration, telemetry processing and energy-management workflows.',
        ],
        architecture: ['Field devices', 'MQTT, BACnet, Modbus, TCP/IP', 'Protocol services', 'FastAPI', 'PostgreSQL'],
        stack: ['Python', 'FastAPI', 'MQTT', 'BACnet', 'Modbus', 'TCP/IP', 'PostgreSQL'],
        outcomes: [],
      },
    ],
  },
  {
    id: 'personal',
    label: 'Personal',
    projects: [
      {
        name: 'RetailIQ',
        kind: 'AI-powered footfall forecasting',
        problem:
          'Business users want to know expected footfall, but forecasts locked in notebooks and charts are hard for them to query.',
        contribution: [
          'Built a forecasting pipeline applying linear regression to historical IoT sensor data, with data-cleaning and feature-extraction workflows for time-series training.',
          'Exposed forecasts through FastAPI endpoints, with the OpenAI API and a custom MCP server so users can ask about predicted footfall in natural language.',
        ],
        architecture: ['Sensor history', 'Pandas cleaning', 'scikit-learn model', 'FastAPI', 'MCP server + OpenAI', 'Natural-language queries'],
        stack: ['Python', 'Pandas', 'NumPy', 'scikit-learn', 'FastAPI', 'OpenAI API', 'MCP'],
        outcomes: [],
      },
      {
        name: 'Smart Order Management System',
        kind: 'Full-stack Java application',
        repo: 'https://github.com/Omkar-Abhang/Smart-Order-Management-System_Major',
        problem:
          'Small stores handle browsing, ordering, tracking and inventory by hand; this digitises the whole flow for customers and store owners.',
        contribution: [
          'Built separate customer and admin/store-owner interfaces covering product browsing, order placement, order tracking and inventory management.',
          'Designed the Java backend with a layered Controller → Service → Repository architecture for maintainability and easy feature expansion.',
          'Developed RESTful APIs covering the complete order workflow, from request validation to persistence and response.',
        ],
        architecture: ['React (customer + admin)', 'REST API', 'Controller', 'Service', 'Repository', 'SQL database'],
        stack: ['Java', 'Spring Boot', 'REST APIs', 'React.js', 'SQL'],
        outcomes: [],
      },
    ],
  },
];
