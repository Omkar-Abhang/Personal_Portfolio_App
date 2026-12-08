import { GRAPH } from './graph.js';

// Static SVG drawing of the same graph: used on mobile, with reduced motion, without
// WebGL, and while the 3D chunk is loading (so there is no layout shift when it swaps in).
const CAMERA_Z = 13;
const project = ([x, y, z]) => {
  const s = CAMERA_Z / (CAMERA_Z - z);
  return [x * s, -y * s];
};
const POINTS = GRAPH.nodes.map(project);

export default function NetworkFallback() {
  return (
    <svg
      className="h-full w-full"
      viewBox="-7.5 -6 15 12"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="#3978F6" strokeOpacity="0.28" strokeWidth="0.02">
        {GRAPH.edges.map(([a, b]) => (
          <line key={`${a}-${b}`} x1={POINTS[a][0]} y1={POINTS[a][1]} x2={POINTS[b][0]} y2={POINTS[b][1]} />
        ))}
      </g>
      {POINTS.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={GRAPH.hub[i] ? 0.11 : 0.07} fill={GRAPH.hub[i] ? '#39C5D8' : '#3978F6'} />
      ))}
    </svg>
  );
}
