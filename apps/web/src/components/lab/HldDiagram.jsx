import { useRef, useState } from 'react';
import { hld } from '../../content/lab.js';
import { useLabTick } from './labLoop.js';

const NW = 176;
const NH = 64;
const colX = (c) => 20 + c * 198;
const { lanes, nodes, edges } = hld;

// Curves between lanes; straight vertical lines within a lane.
function edgePath(a, b) {
  const A = nodes[a];
  const B = nodes[b];
  const ax = colX(A.col);
  const bx = colX(B.col);
  if (B.col > A.col) {
    const x1 = ax + NW;
    const y1 = A.y + NH / 2;
    const x2 = bx;
    const y2 = B.y + NH / 2;
    const mx = (x1 + x2) / 2;
    return `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  }
  const down = B.y > A.y;
  const x = ax + NW / 2;
  return `M${x} ${down ? A.y + NH : A.y} L${x} ${down ? B.y : B.y + NH}`;
}

const PATHS = edges.map(([a, b]) => edgePath(a, b));
// Two packets per edge, half a lap apart, with a per-edge offset so they don't move in lockstep.
const PACKETS = edges.flatMap((e, i) => [0, 0.5].map((o) => ({ edge: i, offset: o + i * 0.137, r: e[2] ? 2.5 : 3.5 })));

export default function HldDiagram({ reduce }) {
  const [selected, setSelected] = useState(hld.initial);
  const edgeRefs = useRef([]);
  const pktRefs = useRef([]);
  const lengths = useRef([]);

  useLabTick('hld', (now) => {
    if (reduce) return;
    PACKETS.forEach((p, j) => {
      const c = pktRefs.current[j];
      const path = edgeRefs.current[p.edge];
      if (!c || !path) return;
      lengths.current[p.edge] ??= path.getTotalLength();
      const pt = path.getPointAtLength(((now / 2800 + p.offset) % 1) * lengths.current[p.edge]);
      c.setAttribute('cx', pt.x);
      c.setAttribute('cy', pt.y);
    });
  });

  const neighbours = new Set([selected]);
  const hot = edges.map(([a, b]) => a === selected || b === selected);
  edges.forEach(([a, b], i) => {
    if (hot[i]) {
      neighbours.add(a);
      neighbours.add(b);
    }
  });
  const n = nodes[selected];

  const onKeyDown = (e, id) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelected(id);
    }
  };

  return (
    <>
      <div className="scroll">
        <div className="svgwrap">
          <svg
            className="dia focus"
            viewBox="0 0 1200 520"
            role="group"
            aria-label="Architecture diagram. Select a component to read its role and design notes."
          >
            {lanes.map((l, c) => (
              <g key={l}>
                <rect className="lane" x={colX(c) - 8} y="40" width={NW + 16} height="470" rx="16" />
                <text className="lanet" x={colX(c)} y="27">
                  {l}
                </text>
              </g>
            ))}
            {edges.map(([a, b, obs], i) => (
              <path
                key={`${a}-${b}`}
                ref={(el) => {
                  edgeRefs.current[i] = el;
                }}
                className={`edge${obs ? ' obs' : ''}${hot[i] ? ' hot' : ''}`}
                d={PATHS[i]}
              />
            ))}
            {!reduce && (
              <g>
                {PACKETS.map((p, j) => (
                  <circle
                    key={j}
                    ref={(el) => {
                      pktRefs.current[j] = el;
                    }}
                    className="pkt"
                    r={p.r}
                    cx="-10"
                    cy="-10"
                  />
                ))}
              </g>
            )}
            {Object.entries(nodes).map(([id, node]) => {
              const x = colX(node.col);
              const cls = `node${id === selected ? ' sel' : ''}${neighbours.has(id) ? ' nb' : ''}`;
              return (
                <g
                  key={id}
                  className={cls}
                  tabIndex={0}
                  role="button"
                  aria-pressed={id === selected}
                  aria-label={`${node.title}, ${node.sub}`}
                  onClick={() => setSelected(id)}
                  onKeyDown={(e) => onKeyDown(e, id)}
                >
                  <rect x={x} y={node.y} width={NW} height={NH} rx="12" />
                  <text x={x + 14} y={node.y + 27}>
                    {node.title}
                  </text>
                  <text className="s" x={x + 14} y={node.y + 47}>
                    {node.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <p className="hint">Scroll sideways to see the whole diagram.</p>
      <div className="detail" aria-live="polite">
        <div>
          <p className="dt">{n.title}</p>
          <p>{n.role}</p>
        </div>
        <div>
          <h4>How I&apos;d design it</h4>
          <ul>
            {n.design.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4>When things fail</h4>
          <ul>
            {n.failure.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
