import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { projectLinks } from '../lib/projectLinks.js';

const isOutside = (el, e) => {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};

// Full case study for one project in a native modal <dialog>: Esc, the close button and a
// click on the backdrop all close it. Portalled to <body> so the tilted, preserve-3d card
// transforms never apply to it. The parent unmounts it on close and returns focus.
export default function CaseStudyDialog({ project, group, onClose }) {
  const ref = useRef(null);
  const downOutside = useRef(false);
  const titleId = useId();
  const { name, kind, award, problem, contribution = [], architecture = [], stack = [], outcomes = [] } = project;
  const links = projectLinks(project);

  // No cleanup: closing here would queue a `close` event that StrictMode's re-run would
  // then receive. An unmounted dialog leaves the top layer on its own.
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  const close = () => ref.current?.close();

  // Only a press that starts and ends on the backdrop closes, so selecting text and
  // releasing outside the panel does not.
  const onPointerDown = (e) => {
    downOutside.current = e.target === ref.current && isOutside(ref.current, e);
  };
  const onClick = (e) => {
    if (downOutside.current && e.target === ref.current && isOutside(ref.current, e)) close();
    downOutside.current = false;
  };

  return createPortal(
    <dialog ref={ref} className="cs" aria-labelledby={titleId} onClose={onClose} onPointerDown={onPointerDown} onClick={onClick}>
      <div className="cs-head">
        <div>
          <span className="kind">
            {group} · {kind}
          </span>
          <h2 id={titleId}>{name}</h2>
        </div>
        <button type="button" className="cs-x" onClick={close} aria-label="Close case study">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className="cs-body">
        {award && <span className="badge">★ {award}</span>}
        <h3>Problem</h3>
        <p>{problem}</p>
        {contribution.length > 0 && (
          <>
            <h3>What I did</h3>
            <ul className="cs-list">
              {contribution.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </>
        )}
        {architecture.length > 0 && (
          <>
            <h3>Architecture</h3>
            <ol className="flowlist" aria-label={`${name} architecture, in order of data flow`}>
              {architecture.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
          </>
        )}
        <h3>Stack</h3>
        <ul className="tags" aria-label="Stack">
          {stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {outcomes.length > 0 && (
          <>
            <h3>Outcomes</h3>
            <ul className="cs-list">
              {outcomes.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </>
        )}
        {links.length > 0 && (
          <div className="cs-links">
            {links.map((l) => (
              <a key={l.href} className="go" href={l.href} target="_blank" rel="noreferrer">
                {l.text}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
