import { useRef, useState } from 'react';
import { drillConcepts, drillLog, drills } from '../../content/lab.js';
import { useLabTick } from './labLoop.js';

// A small queue simulation with made-up rates: producers -> queue -> three workers -> store.
const WORKERS = [0, 1, 2];
const freshSim = () => ({
  t: 0, depth: 0, down: [0, 0, 0], spike: 0, slow: 0, stored: 0, dup: 0, retry: 0, dlq: 0,
  inR: 8, outR: 8, busy: 0.67, drain: false, flags: {}, r: 1,
});
const capacity = (S, up) => up.filter(Boolean).length * (S.t < S.slow ? 1.6 : 4);
const firstEntry = () => [{ id: 0, text: `t+0s · ${drillLog.reset}` }];

export default function ReliabilityDrills() {
  const sim = useRef(freshSim());
  const nextId = useRef(1);
  const [log, setLog] = useState(firstEntry);
  const el = useRef({ workers: [], meters: [] });

  const addLog = (text) => {
    const entry = { id: nextId.current, text: `t+${Math.floor(sim.current.t)}s · ${text}` };
    nextId.current += 1;
    setLog((l) => [entry, ...l].slice(0, 4));
  };
  const upNow = () => sim.current.down.map((d) => sim.current.t >= d);

  // Per-frame: advance the model; about ten times a second, write the numbers to the DOM.
  useLabTick('rel', (now, dt) => {
    const S = sim.current;
    if (dt <= 0) return;
    S.t += dt;
    const spike = S.t < S.spike;
    const slow = S.t < S.slow;
    const up = upNow();
    const inRate = spike ? 26 : 8;
    S.depth += inRate * dt;
    const cap = up.filter(Boolean).length * (slow ? 1.6 : 4);
    const take = Math.min(S.depth, cap * dt);
    S.depth -= take;
    let ok = take;
    if (slow) {
      const fail = take * 0.45;
      ok -= fail;
      S.depth += fail;
      S.retry += fail;
    }
    S.stored += ok;
    S.inR += (inRate - S.inR) * 0.08;
    S.outR += (ok / dt - S.outR) * 0.08;
    S.busy = cap ? (S.depth > 1 ? 1 : take / dt / cap) : 0;
    up.forEach((u, i) => {
      if (u && S.flags[`w${i}`]) {
        S.flags[`w${i}`] = false;
        addLog(drillLog.restarted(i + 1));
      }
    });
    if (S.flags.spike && !spike) {
      S.flags.spike = false;
      addLog(drillLog.spikeOver);
    }
    if (S.flags.slow && !slow) {
      S.flags.slow = false;
      addLog(drillLog.dbRecovered);
    }
    if (S.drain && S.depth < 1 && !spike && !slow && up.every(Boolean)) {
      S.drain = false;
      addLog(drillLog.drained);
    }
    S.r += dt;
    if (S.r < 0.1) return;
    S.r = 0;

    const e = el.current;
    if (!e.in) return;
    e.in.textContent = Math.round(S.inR);
    e.out.textContent = Math.max(0, Math.round(S.outR));
    e.depth.textContent = Math.floor(S.depth);
    e.depthBar.style.width = `${Math.min(100, S.depth / 1.5)}%`;
    e.depthMeter.classList.toggle('hot', S.depth > 40);
    WORKERS.forEach((i) => {
      const row = e.workers[i];
      const bar = e.meters[i];
      if (!row || !bar) return;
      row.className = `wk${!up[i] ? ' down' : slow ? ' slow' : ''}`;
      bar.style.width = `${up[i] ? Math.round(S.busy * 100) : 0}%`;
    });
    e.stored.textContent = Math.floor(S.stored).toLocaleString('en-IN');
    e.dup.textContent = S.dup;
    e.retry.textContent = Math.floor(S.retry);
    e.dlq.textContent = S.dlq;
    e.lost.textContent = 0;
  });

  const onDrill = (d) => {
    const S = sim.current;
    const up = upNow();
    if (d === 'reset') {
      sim.current = freshSim();
      setLog(firstEntry());
    } else if (d === 'spike') {
      S.spike = S.t + 6;
      S.flags.spike = true;
      S.drain = true;
      addLog(drillLog.spike(+capacity(S, up).toFixed(1)));
    } else if (d === 'kill') {
      const i = up.indexOf(true);
      if (i < 0) {
        addLog(drillLog.noWorker);
        return;
      }
      S.down[i] = S.t + 8;
      S.flags[`w${i}`] = true;
      S.depth += 5;
      S.drain = true;
      addLog(drillLog.kill(i + 1));
    } else if (d === 'dup') {
      S.dup += 1;
      addLog(drillLog.dup);
    } else if (d === 'poison') {
      S.dlq += 1;
      addLog(drillLog.poison);
    } else if (d === 'slow') {
      S.slow = S.t + 8;
      S.flags.slow = true;
      S.drain = true;
      addLog(drillLog.slow);
    }
  };

  return (
    <>
      <div className="drills">
        {drills.map((d) => (
          <button key={d.id} type="button" className={d.id === 'reset' ? 'reset' : undefined} onClick={() => onDrill(d.id)}>
            {d.label}
          </button>
        ))}
      </div>
      <div className="sim">
        <div className="box">
          <h4>Producers</h4>
          <div className="bignum" ref={(n) => {
            el.current.in = n;
          }}>
            8
          </div>
          <span className="sm">messages / s in</span>
        </div>
        <div className="box">
          <h4>Queue</h4>
          <div className="bignum" ref={(n) => {
            el.current.depth = n;
          }}>
            0
          </div>
          <span className="sm">waiting</span>
          <span className="meter" ref={(n) => {
            el.current.depthMeter = n;
          }}>
            <i ref={(n) => {
            el.current.depthBar = n;
          }} />
          </span>
        </div>
        <div className="box">
          <h4>Workers</h4>
          <div className="workers">
            {WORKERS.map((i) => (
              <div
                key={i}
                className="wk"
                ref={(node) => {
                  el.current.workers[i] = node;
                }}
              >
                <i />
                Worker {i + 1}
                <span className="meter">
                  <i
                    ref={(node) => {
                      el.current.meters[i] = node;
                    }}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="box">
          <h4>Store</h4>
          <div className="bignum" ref={(n) => {
            el.current.out = n;
          }}>
            8
          </div>
          <span className="sm">writes / s</span>
        </div>
      </div>
      <div className="counters">
        <div className="ok">
          <b ref={(n) => {
            el.current.stored = n;
          }}>0</b>
          <span>Stored</span>
        </div>
        <div>
          <b ref={(n) => {
            el.current.dup = n;
          }}>0</b>
          <span>Duplicates skipped</span>
        </div>
        <div>
          <b ref={(n) => {
            el.current.retry = n;
          }}>0</b>
          <span>Retries</span>
        </div>
        <div>
          <b ref={(n) => {
            el.current.dlq = n;
          }}>0</b>
          <span>Dead-lettered</span>
        </div>
        <div className="ok">
          <b ref={(n) => {
            el.current.lost = n;
          }}>0</b>
          <span>Lost</span>
        </div>
      </div>
      <ul className="log" aria-live="polite">
        {log.map((l) => (
          <li key={l.id}>{l.text}</li>
        ))}
      </ul>
      <div className="concepts">
        {drillConcepts.map(([t, d]) => (
          <div key={t} className="concept glass">
            <h4>{t}</h4>
            <p>{d}</p>
          </div>
        ))}
      </div>
    </>
  );
}
