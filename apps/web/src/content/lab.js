// System Design Lab. Every string here has been fact-checked: production work is shown as a
// simplified reference design with no client data, and design studies are labelled as such.
// Edit wording only with the same care; never add metrics, clients or infrastructure.

export const labIntro =
  'High- and low-level design, IIoT protocols and the reliability patterns behind distributed pipelines. Production work is simplified with no client data; design studies are labelled as such.';

// Tabs, in order. `badge.kind` is 'built' (production stack) or 'study' (design study).
export const labPanels = [
  {
    id: 'hld',
    tab: 'Architecture (HLD)',
    title: 'A reference design for the IoT platforms I work on',
    badge: { kind: 'built', text: 'Production stack · reference design' },
    note: 'Select any component for its role and design notes. The components are the stack I have used across Ginti.ai and Vidyutt.io, simplified, with no client data; the design and failure notes describe how I would build each part. Services ship as Docker containers through CI/CD with Portainer.',
  },
  {
    id: 'lld',
    tab: 'Worker design (LLD)',
    title: 'Ingestion worker: one message, from queue to acknowledgement',
    badge: { kind: 'study', text: 'Design study' },
    note: 'How I structure an ingestion worker. Names are generic; the code is a sketch, not production source.',
  },
  {
    id: 'proto',
    tab: 'IIoT protocols',
    title: 'Four ways devices talk, and how each can feed one pipeline',
    badge: { kind: 'built', text: 'Protocols I have integrated' },
  },
  {
    id: 'rel',
    tab: 'Reliability drills',
    title: 'Break it on purpose: what a resilient pipeline does',
    badge: { kind: 'study', text: 'Interactive simulation' },
    note: 'A simulation of the patterns with made-up rates, not production data.',
  },
  {
    id: 'pay',
    tab: 'Payments design study',
    title: 'A money transfer that is safe to retry',
    badge: { kind: 'study', text: 'Design study · not production work' },
  },
];

/* ---------- HLD: architecture diagram ---------- */
// `col` is the lane index, `y` the node's top edge in the 1200 × 520 viewBox.
export const hld = {
  initial: 'workers',
  lanes: ['Edge', 'Ingestion', 'Messaging', 'Processing', 'Storage', 'Serving'],
  nodes: {
    sensors: {
      col: 0, y: 110, title: 'IoT sensors', sub: 'Counters, meters',
      role: 'Footfall counters and meters from several OEMs send data, each in its own payload format.',
      design: ['Topics namespaced by site and device', 'No parsing at the edge: normalisation happens centrally'],
      failure: ['A device that reconnects may resend data, so every write downstream is idempotent'],
    },
    field: {
      col: 0, y: 330, title: 'Field devices', sub: 'Modbus, BACnet, TCP',
      role: 'Meters, controllers and legacy systems that speak Modbus, BACnet or raw TCP/IP rather than MQTT.',
      design: ['Kept behind protocol services, so protocol details never leak into the platform'],
      failure: ['An offline device is retried with backoff without blocking the others'],
    },
    mqtt: {
      col: 1, y: 110, title: 'MQTT broker', sub: 'EMQX, pub/sub',
      role: 'Publish/subscribe entry point for devices that can push their own data.',
      design: ['Decouples devices from whatever consumes their data', 'Wildcard subscriptions per site'],
      failure: ['Persistent sessions let consumers resume after a restart'],
    },
    proto: {
      col: 1, y: 330, title: 'Protocol services', sub: 'Python adapters',
      role: 'Services that poll or listen to Modbus, BACnet and TCP/IP devices and turn readings into messages.',
      design: ['One adapter per protocol behind a common interface', 'Polling schedules per device'],
      failure: ['Timeouts, reconnects and malformed frames are handled per device'],
    },
    rmq: {
      col: 2, y: 220, title: 'RabbitMQ', sub: 'Queues + DLQ',
      role: 'Buffers and routes every reading to the workers that process it.',
      design: ['Durable queues and persistent messages', 'Routing by message type'],
      failure: ['Messages that can never succeed go to a dead-letter queue', 'The backlog absorbs spikes while workers catch up'],
    },
    workers: {
      col: 3, y: 220, title: 'Python workers', sub: 'Competing consumers',
      role: 'Validate, normalise and store each reading in one consistent schema.',
      design: ['Add workers to add throughput: they compete for the same queue', 'Pydantic models as the contract between stages'],
      failure: ['Acknowledge only after a durable write: a crash means redelivery, not loss', 'Idempotent upserts make redelivery safe'],
    },
    graf: {
      col: 3, y: 400, title: 'Grafana', sub: 'Metrics + alerts',
      role: 'Monitoring and alerting across the pipeline and the services.',
      design: ['Dashboards for queue depth, error rates and latency'],
      failure: ['Alerts on the signals that come before an incident'],
    },
    influx: {
      col: 4, y: 70, title: 'InfluxDB', sub: 'Time-series',
      role: 'Time-series store for high-volume readings over multi-year history.',
      design: ['Storage layout tuned for time-range queries'],
      failure: ['Writes are batched; a failed batch is retried, not dropped'],
    },
    pg: {
      col: 4, y: 220, title: 'PostgreSQL', sub: 'Relational data',
      role: 'Organisations, sites, devices, users and aggregates.',
      design: ['Indexes and query rewrites tuned for analytics'],
      failure: ['Transactions keep related writes consistent'],
    },
    redis: {
      col: 4, y: 370, title: 'Redis', sub: 'Cache',
      role: 'Cache for hot reads such as repeated dashboard queries.',
      design: ['Cache-aside with expiry'],
      failure: ['A cache miss falls back to the database, never to an error'],
    },
    api: {
      col: 5, y: 70, title: 'FastAPI services', sub: 'JWT / OAuth2',
      role: 'REST APIs for analytics, configuration and device communication.',
      design: ['JWT / OAuth2 on every route', 'Pydantic request and response models'],
      failure: ['Stateless instances, so they scale horizontally'],
    },
    dash: {
      col: 5, y: 200, title: 'Dashboards', sub: 'Real-time + reports',
      role: 'Real-time monitoring dashboards and automated analytics reports for retail organisations.',
      design: ['Reads go through the API, never straight to the stores'],
      failure: ['Cached responses keep dashboards fast under load'],
    },
    sched: {
      col: 5, y: 330, title: 'Report scheduler', sub: 'Orchestration',
      role: 'Configurable scheduling and orchestration of automated analytics reports.',
      design: ['Schedules are configuration, so a new report needs no deploy'],
      failure: ['Each run is tracked, so a failed report can be re-run'],
    },
  },
  // [from, to, observability-only (dashed)]
  edges: [
    ['sensors', 'mqtt'], ['field', 'proto'], ['mqtt', 'rmq'], ['proto', 'rmq'], ['rmq', 'workers'],
    ['workers', 'influx'], ['workers', 'pg'], ['influx', 'api'], ['pg', 'api'], ['redis', 'api'], ['api', 'dash'],
    ['pg', 'sched'], ['sched', 'dash'], ['workers', 'graf', true], ['rmq', 'graf', true],
  ],
};

/* ---------- LLD: ingestion worker ---------- */
export const workerStages = [
  { title: 'Consume', detail: 'Durable queue with a prefetch limit, so a worker never takes more than it can finish' },
  { title: 'Resolve adapter', detail: 'Pick the vendor adapter from the message header (strategy pattern)' },
  { title: 'Parse and validate', detail: 'Vendor format to one FootfallEvent model; invalid input goes to the dead-letter queue' },
  { title: 'Upsert', detail: 'Idempotent write keyed on vendor, site, device and UTC timestamp; timeouts go to a retry queue, up to five attempts' },
  { title: 'Acknowledge', detail: 'Only after a durable write or hand-off, so a crash means redelivery, never loss' },
];

// `path` lists stage indexes; `err` / `warn` mark the stage that fails or retries.
export const workerScenarios = [
  { id: 1042, path: [0, 1, 2, 3, 4], end: 'Message #1042: stored once and acknowledged.' },
  { id: 1043, path: [0, 1, 2], err: 2, end: 'Message #1043 failed validation: rejected to the dead-letter queue, not retried.' },
  { id: 1044, path: [0, 1, 2, 3, 4], warn: 3, end: 'Message #1044 hit a database timeout: re-published to the retry queue with backoff, then acknowledged.' },
  { id: 1044, path: [0, 1, 2, 3, 4], end: 'Retry of #1044 succeeded. The upsert is idempotent, so there is no duplicate row.' },
];

export const workerIdleStatus = 'Press Play to step a message through the worker.';

// Python sketch. Highlighting uses short tags, rendered as text by the component:
// <c> comment, <k> keyword, <t> type, <f> function name, <st> string/number literal.
export const workerCode = `<c># Design sketch, not production source</c>
<k>class</k> <t>FootfallEvent</t>(BaseModel):
    site_id: <t>str</t>
    device_id: <t>str</t>
    vendor: <t>str</t>
    ts: <t>AwareDatetime</t>  <c># naive timestamps are rejected</c>
    count_in: <t>int</t> = Field(ge=<st>0</st>)
    count_out: <t>int</t> = Field(ge=<st>0</st>)

    <k>@property</k>
    <k>def</k> <f>key</f>(self) -> <t>str</t>:  <c># idempotency key</c>
        utc = self.ts.astimezone(UTC).isoformat()
        <k>return</k> <st>f"{self.vendor}:{self.site_id}:{self.device_id}:{utc}"</st>


<k>class</k> <t>VendorAdapter</t>(Protocol):
    vendor: <t>str</t>
    <k>def</k> <f>parse</f>(self, raw: <t>bytes</t>) -> <t>list</t>[FootfallEvent]: ...


ADAPTERS = {a.vendor: a <k>for</k> a <k>in</k> (VendorA(), VendorB(), VendorC())}


MAX_ATTEMPTS = <st>5</st>


<k>async def</k> <f>handle</f>(msg: AbstractIncomingMessage) -> <k>None</k>:
    <c># unexpected errors reject to the DLQ, never hold a slot</c>
    <k>async with</k> msg.process(requeue=<k>False</k>, ignore_processed=<k>True</k>):
        vendor = as_text(msg.headers.get(<st>"vendor"</st>))  <c># str or bytes</c>
        attempt = <t>int</t>(msg.headers.get(<st>"x-attempt"</st>, <st>0</st>))
        <k>try</k>:
            events = ADAPTERS[vendor].parse(msg.body)  <c># -> one schema</c>
        <k>except</k> (KeyError, ValueError):  <c># incl. ValidationError</c>
            <k>await</k> msg.reject(requeue=<k>False</k>)  <c># poison message -> DLQ</c>
            <k>return</k>
        <k>try</k>:
            <k>await</k> store.upsert(events)  <c># ON CONFLICT (key) DO UPDATE</c>
        <k>except</k> TransientError:
            <k>if</k> attempt + <st>1</st> >= MAX_ATTEMPTS:
                <k>raise</k>  <c># gave up -> DLQ via process()</c>
            <k>await</k> retry.schedule(msg, attempt + <st>1</st>)  <c># TTL queue + jitter</c>
    <c># leaving the block acks, after a durable write or hand-off</c>`;

export const workerPatterns = [
  'Strategy / adapter', 'Pydantic contracts', 'Idempotent consumer', 'Dead-letter queue',
  'Bounded retry with backoff + jitter', 'Ack after durable write', 'Prefetch backpressure',
];

/* ---------- Step players (protocols, payments) ---------- */
// `nodes` are box centres in a 720 × 320 viewBox. Each step's `hops` are [from, to, label];
// `bad` draws the moving dot in red.

export const protocols = {
  mqtt: {
    name: 'MQTT', sub: 'Publish / subscribe',
    nodes: { a: { x: 90, y: 70, t: 'Sensor A' }, b: { x: 90, y: 250, t: 'Sensor B' }, br: { x: 360, y: 160, t: 'MQTT broker' }, s1: { x: 630, y: 70, t: 'Ingestion' }, s2: { x: 630, y: 250, t: 'Monitoring' } },
    steps: [
      { hops: [['a', 'br', 'PUBLISH site/7/in']], caption: 'Sensor A publishes to the topic site/7/in. It does not know, or need to know, who is listening.' },
      { hops: [['br', 's1', 'site/+/in'], ['br', 's2', 'site/#']], caption: 'The broker fans the message out to every matching subscription. Wildcards pick topics: + matches one level, # matches the rest.' },
      { hops: [['b', 'br', 'PUBLISH · QoS 1']], caption: 'Sensor B publishes with QoS 1, at-least-once delivery: it keeps the message until the broker acknowledges it.' },
      { hops: [['br', 'b', 'PUBACK']], caption: 'The broker answers PUBACK. If that ack is lost, the sensor resends with the DUP flag when it reconnects, so consumers must handle duplicates.' },
      { hops: [['br', 's1', 'deliver']], caption: 'Ingestion receives the reading and hands it to RabbitMQ, where workers validate and store it.' },
    ],
    facts: [
      ['Model', 'Publish/subscribe through a broker'],
      ['Transport', 'TCP 1883, TLS 8883, or WebSockets'],
      ['Data model', 'Hierarchical topics with + and # wildcards; opaque payloads'],
      ['Delivery', 'QoS 0 at most once, 1 at least once, 2 exactly once per hop; retained messages and last will'],
      ['Pipeline hand-off (reference design)', 'Subscribe per site, then forward to RabbitMQ for processing'],
    ],
  },
  modbus: {
    name: 'Modbus', sub: 'Polled registers',
    nodes: { c: { x: 110, y: 160, t: 'Poller (client)' }, m1: { x: 610, y: 70, t: 'Energy meter' }, m2: { x: 610, y: 250, t: 'PLC' } },
    steps: [
      { hops: [['c', 'm1', 'FC 03 · read 10 registers']], caption: 'The client asks the meter for 10 holding registers with function code 03. Modbus devices never push on their own.' },
      { hops: [['m1', 'c', '10 × 16-bit values']], caption: "The meter replies with raw 16-bit registers. Scaling, word order and units come from the device's register map." },
      { hops: [['c', 'm2', 'FC 04 · input registers']], caption: 'Next device in the polling schedule: input registers, function code 04.' },
      { hops: [['m2', 'c', 'Exception 02']], bad: true, caption: 'Exception 02, illegal data address: the register map does not match this device, so the reading is flagged instead of guessed.' },
      { hops: [['c', 'm1', 'FC 03 · next poll']], caption: 'Polling repeats on a schedule, so data is only as fresh as the poll interval.' },
    ],
    facts: [
      ['Model', 'Request/response: a client polls servers'],
      ['Transport', 'Modbus TCP on port 502, or RTU over serial RS-485'],
      ['Data model', 'Coils and discrete inputs (1-bit); input and holding registers (16-bit)'],
      ['Delivery', 'No push and no subscriptions; errors come back as exception codes'],
      ['Pipeline hand-off (reference design)', 'Poll on a schedule, decode registers into typed readings, publish as messages'],
    ],
  },
  bacnet: {
    name: 'BACnet', sub: 'Building automation',
    nodes: { c: { x: 110, y: 160, t: 'BACnet client' }, d1: { x: 610, y: 55, t: 'AHU controller' }, d2: { x: 610, y: 160, t: 'Chiller' }, d3: { x: 610, y: 265, t: 'Lighting panel' } },
    steps: [
      { hops: [['c', 'd1', 'Who-Is'], ['c', 'd2', ''], ['c', 'd3', '']], caption: 'Who-Is is broadcast to discover devices on the network. BACnet/IP runs over UDP, port 47808.' },
      { hops: [['d1', 'c', 'I-Am'], ['d2', 'c', ''], ['d3', 'c', '']], caption: 'Each device answers I-Am with its device instance, so the client can address it directly.' },
      { hops: [['c', 'd2', 'ReadProperty']], caption: 'ReadProperty asks for one property of one object, for example Present-Value of Analog Input 1.' },
      { hops: [['d2', 'c', 'Present-Value']], caption: 'The chiller returns the value; objects also describe their units and status.' },
      { hops: [['c', 'd1', 'SubscribeCOV']], caption: 'SubscribeCOV asks the controller to report changes of value instead of being polled. Subscriptions expire and are renewed, and not every device supports COV.' },
      { hops: [['d1', 'c', 'COV notification']], caption: 'When the value changes, the device pushes a COV notification.' },
    ],
    facts: [
      ['Model', 'Objects with properties, plus discovery and services'],
      ['Transport', 'BACnet/IP over UDP 47808, or MS/TP over serial'],
      ['Data model', 'Objects such as Analog Input or Binary Value, with properties like Present-Value'],
      ['Delivery', 'Who-Is / I-Am discovery, ReadProperty, and change-of-value (COV) subscriptions'],
      ['Pipeline hand-off (reference design)', 'Discover devices, then read the properties that matter, subscribing to COV where the device supports it'],
    ],
  },
  tcp: {
    name: 'TCP/IP', sub: 'Raw vendor sockets',
    nodes: { dev: { x: 100, y: 160, t: 'Legacy device' }, fr: { x: 360, y: 160, t: 'Framer' }, h: { x: 620, y: 160, t: 'Handler' } },
    steps: [
      { hops: [['dev', 'fr', 'bytes 00 1A 7B …']], caption: 'TCP delivers an ordered byte stream with no message boundaries: one read can split a message or merge two.' },
      { hops: [['fr', 'h', 'frame 1']], caption: 'The framer reads a length prefix (or a delimiter) and emits only complete frames.' },
      { hops: [['dev', 'fr', '… half a frame']], caption: 'Half a frame arrives. The framer buffers it instead of parsing garbage.' },
      { hops: [['dev', 'fr', '… rest + frame 3']], caption: 'The rest arrives in the same read as the next frame.' },
      { hops: [['fr', 'h', 'frames 2 and 3']], caption: 'Both complete frames are emitted, in order.' },
      { hops: [['fr', 'dev', 'heartbeat']], caption: 'Heartbeats detect dead connections; the client reconnects with exponential backoff.' },
    ],
    facts: [
      ['Model', 'Vendor-specific messages over a socket'],
      ['Transport', 'TCP: ordered and reliable, but a stream with no message boundaries'],
      ['Data model', 'Custom binary or text frames defined by the vendor'],
      ['Delivery', "Framing, timeouts and reconnects are the application's job"],
      ['Pipeline hand-off (reference design)', 'Length-prefix or delimiter framing, heartbeats, reconnect with backoff'],
    ],
  },
};

export const payments = {
  nodes: {
    cl: { x: 85, y: 165, t: 'Client app' }, api: { x: 290, y: 165, t: 'Transfer API' }, idem: { x: 488, y: 45, t: 'Keys (ledger DB)' },
    led: { x: 488, y: 165, t: 'Ledger DB' }, rel: { x: 488, y: 280, t: 'Outbox relay' }, bus: { x: 648, y: 280, t: 'Event bus' }, con: { x: 648, y: 165, t: 'Consumers' },
  },
  steps: [
    { hops: [['cl', 'api', 'POST /transfers (K1)']], caption: 'The client sends a transfer with a unique Idempotency-Key, K1.' },
    { hops: [['api', 'idem', 'reserve K1']], caption: 'The API inserts K1 as in progress, in the ledger database, before doing any work. A concurrent repeat of K1 gets a 409.' },
    { hops: [['api', 'led', 'debit + credit + outbox']], caption: "The debit, the matching credit, an outbox row and K1's stored response commit in one ACID transaction. Ledger entries always sum to zero." },
    { hops: [['led', 'api', 'committed']], caption: 'It commits. K1 and its result were written together, so a crash can never leave a key without a result.' },
    { hops: [['api', 'cl', '201 · lost']], bad: true, caption: 'The response is lost on the network. The client cannot tell whether the money moved.' },
    { hops: [['cl', 'api', 'retry (K1)']], caption: 'So it retries with the same key. This is safe by design.' },
    { hops: [['api', 'idem', 'K1 seen']], caption: 'The API finds K1 completed, with its response stored…' },
    { hops: [['api', 'cl', '201 · same transfer']], caption: '…and returns the original result. There is no second debit.' },
    { hops: [['led', 'rel', 'outbox row']], caption: 'Separately, a relay reads the outbox row written in the same transaction as the ledger entries…' },
    { hops: [['rel', 'bus', 'TransferCompleted']], caption: '…and publishes it at least once, and only if the transfer committed. There is no dual write to fall out of sync.' },
    { hops: [['bus', 'con', 'event']], caption: 'Notification and reconciliation services consume it idempotently: at-least-once delivery, exactly-once effect.' },
  ],
};

export const paymentDecisions = [
  ['Idempotency keys', 'Every write endpoint takes an Idempotency-Key, stored in the same transaction as the ledger entries. Retries get the stored result, a retry while the first is still running gets a 409, and the same key with a different payload gets a 422.'],
  ['Double-entry ledger', 'Each transfer is a set of entries that sum to zero, written in one transaction. Entries are append-only: corrections are new entries, which keeps a full audit trail.'],
  ['Transactional outbox', 'Events are written in the same transaction as the ledger and published by a relay, so there is no dual write to the database and the broker.'],
  ['Consistency where it matters', 'Balances are strongly consistent, with row locks or a single writer per account. Notifications and analytics can be eventually consistent.'],
  ['Sagas for multi-service steps', 'Steps that span services or external payment rails run as a saga: each step has a compensating action instead of a distributed transaction.'],
  ['Exactly-once effect', 'Brokers deliver at least once. Consumers keyed on event IDs turn that into an exactly-once effect.'],
];

/* ---------- Reliability drills (simulation with made-up rates) ---------- */
export const drills = [
  { id: 'spike', label: 'Traffic spike' },
  { id: 'kill', label: 'Kill a worker' },
  { id: 'dup', label: 'Duplicate delivery' },
  { id: 'poison', label: 'Poison message' },
  { id: 'slow', label: 'Slow database' },
  { id: 'reset', label: 'Reset' },
];

export const drillLog = {
  reset: 'Steady state: 8 messages/s in, three workers with spare capacity.',
  restarted: (n) => `Worker ${n} restarted and rejoined as a competing consumer; the backlog drains.`,
  spikeOver: 'Spike over: the workers drain the backlog at full speed.',
  dbRecovered: 'Database recovered: retried writes succeed and the queue drains.',
  drained: 'Queue drained: back to steady state, nothing lost.',
  spike: (capacity) => `Traffic spike: 26 messages/s against ${capacity}/s of capacity. The queue absorbs the burst; nothing is dropped.`,
  noWorker: 'No worker is running: messages wait safely in the queue until one restarts.',
  kill: (n) => `Worker ${n} crashed holding 5 unacknowledged messages. RabbitMQ re-queues them for the other workers.`,
  dup: 'A message arrives twice after a lost ack. The upsert finds the same key and skips it: stored once.',
  poison: 'A malformed message fails validation and goes to the dead-letter queue for inspection; the line keeps moving.',
  slow: 'The database slows down: writes time out and go to the retry queue with exponential backoff. Depth rises; nothing is dropped.',
};

export const drillConcepts = [
  ['At-least-once + idempotency', 'Brokers may redeliver; idempotency keys and upserts make every repeat harmless.'],
  ['Backpressure', 'Queues absorb bursts, and prefetch limits stop any worker taking more than it can finish.'],
  ['Dead-letter queues', 'Messages that can never succeed are parked for inspection instead of blocking the line.'],
  ['Retry with backoff', 'Transient failures retry with growing, jittered delays, so a struggling dependency can recover.'],
  ['Horizontal scaling', 'Competing consumers share one queue: add workers to add throughput, with no coordination.'],
  ['Observability', 'Queue depth, error rate and latency on dashboards, with alerts before users notice.'],
];
