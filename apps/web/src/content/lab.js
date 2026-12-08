// Architecture Lab: an ILLUSTRATIVE IoT pipeline. It explains the pattern Omkar works with;
// it is not a diagram of any client's infrastructure and shows no real data.

export const labStages = [
  {
    id: 'devices',
    title: 'IoT devices',
    tech: 'Sensors, counters, meters',
    summary: 'Edge devices publish small, frequent readings: counts, temperatures, power draw.',
    points: [
      'Devices from different vendors send different payload shapes.',
      'Each reading carries a device ID and timestamp so it can be de-duplicated later.',
      'Devices buffer locally and retry when the network drops.',
    ],
  },
  {
    id: 'broker',
    title: 'MQTT / RabbitMQ',
    tech: 'EMQX, RabbitMQ',
    summary: 'MQTT is the lightweight device-facing protocol; RabbitMQ queues decouple ingestion from processing.',
    points: [
      'Topics per site or device type keep routing explicit.',
      'Durable queues absorb bursts, so a slow consumer never drops data.',
      'Acknowledgements and dead-letter queues make failures visible instead of silent.',
    ],
  },
  {
    id: 'services',
    title: 'FastAPI services',
    tech: 'Python, FastAPI, Pydantic',
    summary: 'Workers validate, normalise and enrich messages; APIs expose the results.',
    points: [
      'Pydantic models reject malformed payloads at the edge of the system.',
      'Normalisation maps vendor-specific fields into one schema.',
      'Stateless services scale horizontally behind the queue.',
    ],
  },
  {
    id: 'storage',
    title: 'PostgreSQL / InfluxDB',
    tech: 'Relational + time-series',
    summary: 'Relational data (sites, devices, users) lives in PostgreSQL; high-volume readings go to InfluxDB.',
    points: [
      'Each store is used for what it is good at.',
      'Indexes and storage layout are designed around the queries dashboards actually run.',
      'Idempotent writes keep data consistent when messages are retried.',
    ],
  },
  {
    id: 'analytics',
    title: 'Analytics & monitoring',
    tech: 'Dashboards, reports, Grafana',
    summary: 'Dashboards, scheduled reports and alerts turn the stream into decisions.',
    points: [
      'Scheduled jobs generate reports automatically instead of by hand.',
      'Grafana dashboards and alerts watch the pipeline itself, not just the data.',
      'Forecasting models can read from the same clean history.',
    ],
  },
];
