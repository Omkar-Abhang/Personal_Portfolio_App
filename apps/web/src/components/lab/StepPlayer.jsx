import { useLayoutEffect, useRef, useState } from 'react';
import { useLabTick } from './labLoop.js';

const FW = 140;
const FH = 46;
const MOVE_MS = 1100;
const ease = (k) => 1 - (1 - k) ** 3;

// Dots run between box edges, so they never cover a node's label.
function edgePt(P, Q) {
  const vx = Q.x - P.x;
  const vy = Q.y - P.y;
  const k = Math.min(vx ? (FW / 2 + 9) / Math.abs(vx) : Infinity, vy ? (FH / 2 + 9) / Math.abs(vy) : Infinity);
  return { x: P.x + vx * k, y: P.y + vy * k };
}

function placeDots(hops, e) {
  hops.forEach(({ c, A, B }) => {
    if (!c) return;
    c.setAttribute('cx', A.x + (B.x - A.x) * e);
    c.setAttribute('cy', A.y + (B.y - A.y) * e);
  });
}

// Steps through a message exchange: each step moves a dot along one or more hops while the
// caption explains it. Autoplay captions are aria-live="off"; only steps the user asks for
// ("Next step") are announced. With reduced motion it starts paused and dots jump into place.
export default function StepPlayer({ tab, data, label, reduce }) {
  const [paused, setPaused] = useState(reduce);
  // Reduced motion switched on while the page is open: stop autoplay too.
  const [seenReduce, setSeenReduce] = useState(reduce);
  if (seenReduce !== reduce) {
    setSeenReduce(reduce);
    if (reduce) setPaused(true);
  }
  const [step, setStep] = useState({ i: 0, user: false });
  const [shownData, setShownData] = useState(data);
  if (shownData !== data) {
    setShownData(data);
    setStep({ i: 0, user: false });
  }
  const t0 = useRef(0);
  const dotRefs = useRef([]);
  const hops = useRef([]);

  const current = data.steps[Math.min(step.i, data.steps.length - 1)];
  const count = data.steps.length;

  // A new step: measure its hops and restart the move.
  useLayoutEffect(() => {
    hops.current = current.hops.map(([a, b], k) => ({
      c: dotRefs.current[k],
      A: edgePt(data.nodes[a], data.nodes[b]),
      B: edgePt(data.nodes[b], data.nodes[a]),
    }));
    t0.current = performance.now();
    placeDots(hops.current, reduce ? 1 : 0);
  }, [current, data, reduce]);

  const advance = (user) => {
    t0.current = performance.now();
    setStep((s) => ({ i: (s.i + 1) % count, user }));
  };

  useLabTick(
    tab,
    (now) => {
      const k = reduce ? 1 : Math.min(1, (now - t0.current) / MOVE_MS);
      placeDots(hops.current, ease(k));
      if (!paused && now - t0.current > (step.i === count - 1 ? 5200 : 4200)) advance(false);
    },
    () => {
      t0.current = performance.now();
    },
  );

  const togglePause = () => {
    setPaused((p) => !p);
    t0.current = performance.now() - MOVE_MS;
  };

  // Each pair of nodes that ever exchanges a message gets one dashed line.
  const pairs = new Map();
  data.steps.forEach((s) => s.hops.forEach(([a, b]) => pairs.set([a, b].sort().join('|'), [a, b])));

  return (
    <>
      <div className="flow">
        <div className="scroll">
          <div className="svgwrap2">
            <svg className="fp" viewBox="0 0 720 320" role="img" aria-label={label}>
              {[...pairs.entries()].map(([key, [a, b]]) => (
                <line key={key} className="fl" x1={data.nodes[a].x} y1={data.nodes[a].y} x2={data.nodes[b].x} y2={data.nodes[b].y} />
              ))}
              {Object.entries(data.nodes).map(([id, n]) => {
                const act = current.hops.some(([a, b]) => a === id || b === id);
                return (
                  <g key={id} className={`fn${act ? ' act' : ''}`}>
                    <rect x={n.x - FW / 2} y={n.y - FH / 2} width={FW} height={FH} rx="12" />
                    <text x={n.x} y={n.y + 5}>
                      {n.t}
                    </text>
                  </g>
                );
              })}
              <g className="hops">
                {current.hops.map(([a, b, text], k) => {
                  const A = data.nodes[a];
                  const B = data.nodes[b];
                  return (
                    <g key={`${step.i}-${k}`}>
                      <text className="lab" x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 - 30}>
                        {text}
                      </text>
                      <circle
                        ref={(el) => {
                          dotRefs.current[k] = el;
                        }}
                        className={`dot${current.bad ? ' bad' : ''}`}
                        r="7"
                      />
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>
      </div>
      <div className="cap">
        <p aria-live={step.user ? 'polite' : 'off'}>
          <b>
            Step {step.i + 1} of {count}.
          </b>{' '}
          {current.caption}
        </p>
        <div className="ctrl">
          <button type="button" onClick={togglePause}>
            {paused ? 'Play' : 'Pause'}
          </button>
          <button type="button" onClick={() => advance(true)}>
            Next step
          </button>
        </div>
      </div>
    </>
  );
}
