// Deterministic "distributed system" graph shared by the 3D scene and its static SVG
// fallback, so both show the same network. Pure JS: importing this does not pull in three.js.

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildGraph({ count = 110, seed = 11, width = 14, height = 10, depth = 6, links = 3, maxDist = 3.1 } = {}) {
  const rand = mulberry32(seed);
  const nodes = Array.from({ length: count }, () => [
    (rand() - 0.5) * width,
    (rand() - 0.5) * height,
    (rand() - 0.5) * depth,
  ]);

  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const seen = new Set();
  const edges = [];
  const adj = nodes.map(() => []);

  nodes.forEach((n, i) => {
    nodes
      .map((m, j) => [j, dist(n, m)])
      .filter(([j, d]) => j !== i && d < maxDist)
      .sort((x, y) => x[1] - y[1])
      .slice(0, links)
      .forEach(([j]) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) return;
        seen.add(key);
        edges.push([i, j]);
        adj[i].push(j);
        adj[j].push(i);
      });
  });

  // Well-connected nodes act as "services"; they render larger and in cyan.
  const hub = adj.map((a) => a.length >= 5);
  return { nodes, edges, adj, hub };
}

export const GRAPH = buildGraph();
