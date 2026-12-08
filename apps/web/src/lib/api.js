// Relative base: Vite proxies /api in dev, Caddy routes it in production.
const BASE = import.meta.env.VITE_API_BASE ?? '/api';

export async function getJSON(path, { signal } = {}) {
  const res = await fetch(`${BASE}${path}`, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}
