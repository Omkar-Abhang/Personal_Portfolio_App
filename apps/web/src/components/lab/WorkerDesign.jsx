import { useEffect, useRef, useState } from 'react';
import { workerCode, workerIdleStatus, workerPatterns, workerScenarios, workerStages } from '../../content/lab.js';
import { useLabTick } from './labLoop.js';

// The sketch's highlight tags become spans; everything else stays plain text (never HTML).
const TOKENS = workerCode.split(/(<(c|k|t|f|st)>[\s\S]*?<\/\2>)/).reduce((out, part, i) => {
  if (i % 3 === 2) return out; // the captured tag name
  const m = part.match(/^<(c|k|t|f|st)>([\s\S]*)<\/\1>$/);
  if (m) out.push({ cls: m[1], text: m[2] });
  else if (part) out.push({ cls: null, text: part });
  return out;
}, []);
const CODE_TEXT = TOKENS.map((t) => t.text).join('');
const STEP_MS = 1100;

function setStatus(el, bold, rest = '') {
  const b = document.createElement('b');
  b.textContent = bold;
  el.replaceChildren(b, rest);
}

export default function WorkerDesign({ reduce }) {
  const [initiallyPaused] = useState(reduce);
  const [paused, setPaused] = useState(reduce);
  // Reduced motion switched on while the page is open: stop autoplay too.
  const [seenReduce, setSeenReduce] = useState(reduce);
  if (seenReduce !== reduce) {
    setSeenReduce(reduce);
    if (reduce) setPaused(true);
  }
  const [copyLabel, setCopyLabel] = useState('Copy');
  const stageRefs = useRef([]);
  const statusRef = useRef(null);
  const run = useRef({ sc: 0, st: -1, last: 0 });
  const copyTimer = useRef(0);

  useEffect(() => {
    if (initiallyPaused && statusRef.current) statusRef.current.textContent = workerIdleStatus;
  }, [initiallyPaused]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // Steps one message through the stages, then shows how it ended, then moves to the next scenario.
  useLabTick('lld', (now) => {
    const r = run.current;
    const status = statusRef.current;
    if (paused || now - r.last < STEP_MS || !status) return;
    r.last = now;
    const s = workerScenarios[r.sc];
    r.st += 1;
    if (r.st < s.path.length) {
      const k = s.path[r.st];
      stageRefs.current.forEach((li, j) => {
        if (!li) return;
        li.classList.toggle('on', j === k && s.err !== k && s.warn !== k);
        li.classList.toggle('err', j === k && s.err === k);
        li.classList.toggle('warn', j === k && s.warn === k);
      });
      setStatus(status, `Message #${s.id}`, ` · ${workerStages[k].title}`);
    } else if (r.st === s.path.length) {
      setStatus(status, s.end);
    } else if (r.st > s.path.length + 1) {
      r.sc = (r.sc + 1) % workerScenarios.length;
      r.st = -1;
      stageRefs.current.forEach((li) => li?.classList.remove('on', 'err', 'warn'));
    }
  });

  const copy = async () => {
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(CODE_TEXT);
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Copy blocked');
    }
    copyTimer.current = window.setTimeout(() => setCopyLabel('Copy'), 1800);
  };

  return (
    <>
      <div className="lld">
        <div>
          <ol className="stages">
            {workerStages.map((s, k) => (
              <li
                key={s.title}
                ref={(el) => {
                  stageRefs.current[k] = el;
                }}
              >
                <i>{k + 1}</i>
                <b>{s.title}</b>
                <span>{s.detail}</span>
              </li>
            ))}
          </ol>
          <p className="status" ref={statusRef} />
          <div className="ctrl">
            <button type="button" onClick={() => setPaused((p) => !p)}>
              {paused ? 'Play' : 'Pause'}
            </button>
          </div>
        </div>
        <div className="code">
          <div className="cbar">
            <span>worker.py · sketch</span>
            <button type="button" onClick={copy}>
              {copyLabel}
            </button>
          </div>
          <pre>
            {TOKENS.map((t, i) =>
              t.cls ? (
                <span key={i} className={t.cls}>
                  {t.text}
                </span>
              ) : (
                t.text
              ),
            )}
          </pre>
        </div>
      </div>
      <ul className="tags chips">
        {workerPatterns.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </>
  );
}
