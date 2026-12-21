import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { labIntro, labPanels } from '../content/lab.js';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion.js';
import HldDiagram from './lab/HldDiagram.jsx';
import { createLabLoop, LabLoopContext } from './lab/labLoop.js';
import PaymentsStudy from './lab/PaymentsStudy.jsx';
import Protocols from './lab/Protocols.jsx';
import ReliabilityDrills from './lab/ReliabilityDrills.jsx';
import WorkerDesign from './lab/WorkerDesign.jsx';

const BODIES = {
  hld: HldDiagram,
  lld: WorkerDesign,
  proto: Protocols,
  rel: ReliabilityDrills,
  pay: PaymentsStudy,
};

// Deep links: #lab-<panel id> opens that tab (an unknown id opens the first one).
const HASH_PREFIX = '#lab-';
const panelFromHash = () => {
  const { hash } = window.location;
  if (!hash.startsWith(HASH_PREFIX)) return null;
  let id;
  try {
    id = decodeURIComponent(hash.slice(HASH_PREFIX.length));
  } catch {
    // A malformed escape (e.g. #lab-%E0) throws URIError during render; treat it as unknown.
    return labPanels[0].id;
  }
  return labPanels.some((p) => p.id === id) ? id : labPanels[0].id;
};

// System Design Lab: five tabs (WAI-ARIA tabs with roving tabindex). All panels stay mounted
// so each keeps its state; one animation loop ticks only the visible panel while on screen.
export default function SystemDesignLab() {
  const reduce = usePrefersReducedMotion();
  const [loop] = useState(createLabLoop);
  const [active, setActive] = useState(() => panelFromHash() ?? labPanels[0].id);
  const sectionRef = useRef(null);
  const tablistRef = useRef(null);
  const pillRef = useRef(null);
  const tabRefs = useRef({});

  useEffect(() => {
    const io = new IntersectionObserver((entries) => loop.setVisible(entries[entries.length - 1].isIntersecting));
    io.observe(sectionRef.current);
    return () => {
      io.disconnect();
      loop.stop();
    };
  }, [loop]);

  useEffect(() => {
    loop.setActive(active);
  }, [loop, active]);

  // The sliding pill sits under the selected tab; re-measure on resize and once fonts load.
  useLayoutEffect(() => {
    let alive = true;
    const place = () => {
      const b = tabRefs.current[active];
      const pill = pillRef.current;
      if (!alive || !b || !pill) return;
      pill.style.width = `${b.offsetWidth}px`;
      pill.style.transform = `translateX(${b.offsetLeft}px)`;
    };
    place();
    window.addEventListener('resize', place);
    document.fonts?.ready.then(place);
    return () => {
      alive = false;
      window.removeEventListener('resize', place);
    };
  }, [active]);

  const select = (id, focus) => {
    const b = tabRefs.current[id];
    setActive(id);
    tablistRef.current?.scrollTo({ left: b.offsetLeft - 24, behavior: reduce ? 'auto' : 'smooth' });
    if (focus) b.focus();
  };

  // Picking a tab makes the URL shareable without adding history entries or scrolling.
  const choose = (id, focus) => {
    select(id, focus);
    window.history.replaceState(window.history.state, '', `${HASH_PREFIX}${id}`);
  };

  // A #lab-<id> link, on load or later, opens that tab and brings the lab into view.
  // Latest-ref pattern: the listener is added once but always calls the current `select`.
  const selectRef = useRef(select);
  useLayoutEffect(() => {
    selectRef.current = select;
  });
  useEffect(() => {
    const open = () => {
      const id = panelFromHash();
      if (!id) return;
      selectRef.current(id);
      const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      requestAnimationFrame(() => sectionRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }));
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);

  const onKeyDown = (e) => {
    const i = labPanels.findIndex((p) => p.id === active);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: labPanels.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    choose(labPanels[(to + labPanels.length) % labPanels.length].id, true);
  };

  return (
    <section id="lab" className="dz" ref={sectionRef} aria-labelledby="lab-title">
      <div className="wrap">
        <div className="head rv">
          <div>
            <span className="kicker glass">
              <i />
              Engineering depth
            </span>
            <h2 id="lab-title" className="mt-3.5">
              System design lab
            </h2>
          </div>
          <p>{labIntro}</p>
        </div>
        <div className="tabs glass rv" ref={tablistRef} role="tablist" aria-label="System design lab" onKeyDown={onKeyDown}>
          <i className="pill" ref={pillRef} aria-hidden="true" />
          {labPanels.map((p) => (
            <button
              key={p.id}
              ref={(el) => {
                tabRefs.current[p.id] = el;
              }}
              type="button"
              role="tab"
              id={`t-${p.id}`}
              aria-controls={`p-${p.id}`}
              aria-selected={p.id === active}
              tabIndex={p.id === active ? 0 : -1}
              onClick={() => choose(p.id)}
            >
              {p.tab}
            </button>
          ))}
        </div>
        <LabLoopContext.Provider value={loop}>
          <div className="rv">
            {labPanels.map((p) => {
              const Body = BODIES[p.id];
              const on = p.id === active;
              return (
                <div
                  key={p.id}
                  className={`panel${on ? ' on' : ''}`}
                  id={`p-${p.id}`}
                  role="tabpanel"
                  aria-labelledby={`t-${p.id}`}
                  hidden={!on}
                >
                  <div className="glass pn">
                    <div className="ptop">
                      <h3>{p.title}</h3>
                      <span className={`lbl ${p.badge.kind}`}>{p.badge.text}</span>
                    </div>
                    <Body reduce={reduce} />
                    {p.note && <p className="note">{p.note}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </LabLoopContext.Provider>
      </div>
    </section>
  );
}
