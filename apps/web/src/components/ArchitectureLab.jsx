import { useRef, useState } from 'react';
import { labStages } from '../content/lab.js';
import { gsap, useGSAP, ScrollTrigger } from '../lib/gsap.js';
import ArchitectureNode from './ArchitectureNode.jsx';
import Section from './Section.jsx';

const N = labStages.length;
// Pin + scroll-driven stages only where there is room and motion is welcome.
const PIN_QUERY = '(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)';

export default function ArchitectureLab() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null); // the ScrollTrigger while pinned, else null
  const tabRefs = useRef([]);
  const [active, setActive] = useState(0);
  const stage = labStages[active];

  // Scrollytelling: on desktop the lab pins and scrolling walks a packet through each stage.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(PIN_QUERY, () => {
        pinRef.current = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: 'top top',
          end: `+=${N * 35}%`,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            const i = Math.min(N - 1, Math.floor(self.progress * N));
            setActive((prev) => (prev === i ? prev : i));
            gsap.set('[data-lab-progress]', { scaleX: self.progress });
          },
        });
        return () => {
          pinRef.current = null;
        };
      });
    },
    { scope: sectionRef },
  );

  // Selecting a stage while pinned scrolls to it, so scroll position and selection agree.
  const select = (i) => {
    setActive(i);
    const st = pinRef.current;
    if (st) window.scrollTo({ top: st.start + (st.end - st.start) * ((i + 0.5) / N), behavior: 'smooth' });
  };

  const onKeyDown = (e) => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (e.key === 'Home' || e.key === 'End' || delta) {
      e.preventDefault();
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? N - 1 : (active + delta + N) % N;
      select(next);
      tabRefs.current[next]?.focus();
    }
  };

  return (
    <Section
      ref={sectionRef}
      id="lab"
      title="Follow a reading from sensor to insight."
      tone="dark"
      className="lg:flex lg:min-h-svh lg:items-center"
    >
      <p
        className="-mt-6 mb-10 inline-flex items-center gap-2 rounded-full border border-line-dark px-3 py-1.5 text-sm text-slate-dark sm:-mt-10"
      >
        <span aria-hidden="true" className="size-1.5 rounded-full bg-violet" />
        An illustrative pipeline with simulated data. It isn't a client's real system.
      </p>

      <div className="relative">
        {/* Desktop track: base line, progress fill and ambient packets, behind the nodes. */}
        <div aria-hidden="true" className="absolute inset-x-[10%] top-1/2 hidden h-px -translate-y-1/2 bg-line-dark lg:block">
          <div
            className="h-full origin-left bg-cyan transition-transform duration-500"
            style={{ transform: `scaleX(${active / (N - 1)})` }}
          />
          <div className="lab-track absolute inset-0">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="lab-packet" style={{ animationDelay: `${i * 0.55}s` }} />
            ))}
          </div>
        </div>

        <div role="tablist" aria-label="Pipeline stages" aria-orientation="horizontal" onKeyDown={onKeyDown} className="relative grid gap-3 lg:grid-cols-5 lg:gap-6">
          {labStages.map((s, i) => (
            <ArchitectureNode
              key={s.id}
              ref={(el) => (tabRefs.current[i] = el)}
              stage={s}
              index={i}
              state={i === active ? 'active' : i < active ? 'passed' : 'idle'}
              onSelect={select}
            />
          ))}
        </div>
      </div>

      <div
        id="lab-panel"
        role="tabpanel"
        aria-labelledby={`lab-tab-${stage.id}`}
        aria-live="polite"
        className="mt-8 rounded-2xl border border-line-dark bg-ink p-7 sm:p-9"
      >
        <div key={stage.id} className="lab-panel-in grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
          <div>
            <p className="text-sm text-cyan">
              Stage {active + 1} of {N}
            </p>
            <h3 className="mt-2 font-display text-2xl font-semibold text-paper">{stage.title}</h3>
            <p className="mt-3 leading-relaxed text-slate-dark">{stage.summary}</p>
          </div>
          <ul className="space-y-3 self-center">
            {stage.points.map((p) => (
              <li key={p} className="flex gap-3 leading-relaxed text-paper/90">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-cyan" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div aria-hidden="true" className="mt-6 hidden items-center gap-4 lg:flex motion-reduce:lg:hidden">
        <div className="h-0.5 flex-1 overflow-hidden rounded-full bg-line-dark">
          <div data-lab-progress className="h-full origin-left scale-x-0 bg-blue" />
        </div>
        <p className="text-xs text-slate-dark">Scroll or select a stage</p>
      </div>
    </Section>
  );
}
