import { useId } from 'react';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion.js';

// Draws a project's architecture steps as a "snake" flow diagram (3 per row), with one
// data packet travelling the path. Used as the card image when there's no screenshot.
const W = 640;
const H = 400;
const COLS = 3;
const BOX_W = 186;
const BOX_H = 48;
const GAP_X = 26;
const GAP_Y = 64;

function layout(count) {
  const rows = Math.ceil(count / COLS);
  const padX = (W - (COLS * BOX_W + (COLS - 1) * GAP_X)) / 2;
  const padY = (H - (rows * BOX_H + (rows - 1) * GAP_Y)) / 2 + 10;
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / COLS);
    const k = i % COLS;
    const col = row % 2 === 0 ? k : COLS - 1 - k;
    const x = padX + col * (BOX_W + GAP_X);
    const y = padY + row * (BOX_H + GAP_Y);
    return { x, y, cx: x + BOX_W / 2, cy: y + BOX_H / 2 };
  });
}

export default function ArchitectureDiagram({ steps, title }) {
  const reduced = usePrefersReducedMotion();
  const gridId = useId();
  const boxes = layout(steps.length);
  const path = boxes.map((b, i) => `${i ? 'L' : 'M'}${b.cx} ${b.cy}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title} architecture: ${steps.join(' → ')}`} className="block h-auto w-full">
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#24324A" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="#101827" />
      <rect width={W} height={H} fill={`url(#${gridId})`} />
      <text x="24" y="34" fill="#9AA4B6" fontFamily="JetBrains Mono Variable, monospace" fontSize="12" letterSpacing="2">
        ARCHITECTURE
      </text>

      <path d={path} fill="none" stroke="#3978F6" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="4 5" />

      {boxes.map((b, i) => {
        const edge = i === 0 || i === steps.length - 1;
        return (
          <g key={steps[i]}>
            <rect x={b.x} y={b.y} width={BOX_W} height={BOX_H} rx="10" fill="#17243A" stroke={edge ? '#39C5D8' : '#24324A'} strokeWidth="1.5" />
            <text x={b.cx} y={b.cy + 4} textAnchor="middle" fill="#F7F8FA" fontFamily="JetBrains Mono Variable, monospace" fontSize="11.5">
              {steps[i]}
            </text>
          </g>
        );
      })}

      <circle r="5" fill="#39C5D8" cx={reduced ? boxes[0].cx : 0} cy={reduced ? boxes[0].cy - BOX_H / 2 : 0} opacity={reduced ? 0 : 1}>
        {!reduced && <animateMotion dur={`${steps.length * 1.1}s`} repeatCount="indefinite" path={path} />}
      </circle>
    </svg>
  );
}
