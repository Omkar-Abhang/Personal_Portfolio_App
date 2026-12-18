import { useEffect, useRef } from 'react';
import { impact, profile } from '../content/profile.js';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion.js';

const format = (m, v) => `${m.prefix ?? ''}${v}${m.suffix ?? ''}`;
const capitalise = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const ease = (t) => 1 - (1 - t) ** 3;

// One headline result. The figure counts up once when it scrolls into view; screen readers
// get the final value from the visually hidden copy.
function Stat({ m, reduce }) {
  const numRef = useRef(null);

  useEffect(() => {
    const el = numRef.current;
    if (!el || reduce) return undefined;
    let raf = 0;
    el.textContent = format(m, 0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / 1400);
          el.textContent = format(m, Math.round(m.value * ease(k)));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = format(m, m.value);
    };
  }, [m, reduce]);

  return (
    <div className="stat glass spot rv">
      <div className="num" ref={numRef} aria-hidden="true">
        {format(m, m.value)}
      </div>
      <span className="sr-only">{format(m, m.value)}</span>
      <h3>{capitalise(m.label)}</h3>
      <p>{m.detail}</p>
    </div>
  );
}

export default function AboutSection() {
  const reduce = usePrefersReducedMotion();
  return (
    <section id="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="head rv">
          <h2 id="about-title">About</h2>
          <p>Backend and data engineering, with React when a project needs it.</p>
        </div>
        <div className="about">
          <div className="glass spot txt rv">
            {profile.about.map((p) => (
              <p key={p.slice(0, 32)}>{p}</p>
            ))}
          </div>
          <ul className="glance glass spot rv">
            {profile.glance.map((g) => (
              <li key={g.label}>
                <span>{g.label}</span>
                <b>{g.value}</b>
              </li>
            ))}
          </ul>
        </div>
        <div className="stats">
          {impact.map((m) => (
            <Stat key={m.label} m={m} reduce={reduce} />
          ))}
        </div>
      </div>
    </section>
  );
}
