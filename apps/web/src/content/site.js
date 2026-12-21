// Copy for the footer's live status card (components/SiteStatus.jsx). The card shows only what the
// visitor's own browser measures just now: no uptime, history or build version.

export const siteStatus = {
  title: 'This site runs on the same stack I build with.',
  // The request path, in order. Caddy can't be probed on its own: it counts as up when FastAPI answers.
  nodes: [
    { id: 'browser', label: 'Browser', note: 'you, loading this page' },
    {
      id: 'caddy',
      label: 'Caddy',
      note: 'inferred — your request reached FastAPI through it',
      unknownNote: "inferred from the API check; it can't be probed directly",
    },
    { id: 'api', label: 'FastAPI', note: 'GET /api/health/ready' },
    { id: 'db', label: 'PostgreSQL', note: 'checked by the API' },
  ],
  checking: 'Checking…',
  notChecked: 'Checks when this card scrolls into view.',
  offline: "Live status isn't available on this deployment.",
  network: "Couldn't reach the API just now.",
  roundTrip: 'Round trip from your browser',
  measured: 'measured just now',
  assistant: 'Recruiter assistant',
  recheck: 'Re-check',
  chip: 'Live status',
};

export const resumeJson = {
  label: 'Resume as JSON',
  path: '/resume.json',
};
