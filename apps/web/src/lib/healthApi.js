// Live readiness check for the footer status card. Never throws; resolves to {kind, db, ms}:
//   ok        FastAPI answered 200 and the database is reachable
//   degraded  FastAPI answered 503: it is up but the database is down
//   offline   no backend on this deployment (static hosting, 404, HTML app shell, unexpected body)
//   network   the request failed, timed out, or a proxy error came back (e.g. 502 while the API restarts)
// `ms` is the browser-measured round trip to the response headers, only when FastAPI answered.
// The response also carries the build version; it is deliberately not returned (owner decision).

const HEALTH_URL = '/api/health/ready';
const TIMEOUT_MS = 5000;

const isJson = (res) => (res.headers.get('content-type') || '').includes('application/json');

export async function getHealth({ signal } = {}) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, TIMEOUT_MS);
  if (signal?.aborted) abort();
  else signal?.addEventListener('abort', abort, { once: true });

  try {
    const start = performance.now();
    const res = await fetch(HEALTH_URL, {
      signal: controller.signal,
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    const ms = Math.round(performance.now() - start);

    if (res.status === 404 || !isJson(res)) {
      // Caddy/nginx error pages are not JSON; a 5xx from them means the proxy is up but the API is not answering.
      return { kind: res.status >= 500 ? 'network' : 'offline', db: null, ms: null };
    }
    let body;
    try {
      body = await res.json();
    } catch {
      return { kind: 'offline', db: null, ms: null };
    }
    const db = typeof body?.db === 'string' ? body.db : null;
    if (res.status === 503 && body?.status === 'degraded') return { kind: 'degraded', db: db ?? 'down', ms };
    if (res.ok && body?.status === 'ok') return { kind: 'ok', db, ms };
    return { kind: res.status >= 500 ? 'network' : 'offline', db: null, ms: null };
  } catch {
    return { kind: 'network', db: null, ms: null };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}
