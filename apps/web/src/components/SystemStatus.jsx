import { useEffect, useState } from 'react';
import { getJSON } from '../lib/api.js';

// Phase 0 seed of the "This site is a system" panel: proves web → Caddy → API → Postgres works.
export default function SystemStatus() {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    const ctrl = new AbortController();
    const started = performance.now();
    getJSON('/health/ready', { signal: ctrl.signal })
      .then((data) => setState({ status: 'ok', data, latency: Math.round(performance.now() - started) }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'down', error: err.message });
      });
    return () => ctrl.abort();
  }, []);

  const dot = { loading: 'bg-muted', ok: 'bg-success', down: 'bg-danger' }[state.status];

  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-border bg-surface px-4 py-2 font-mono text-xs text-muted">
      <span className={`size-2 rounded-full ${dot}`} aria-hidden="true" />
      {state.status === 'loading' && 'checking api…'}
      {state.status === 'down' && `api unreachable (${state.error})`}
      {state.status === 'ok' && (
        <span>
          api {state.data.status} · db {state.data.db} · {state.latency} ms
          {state.data.version && state.data.version !== 'dev' && ` · ${state.data.version}`}
        </span>
      )}
    </div>
  );
}
