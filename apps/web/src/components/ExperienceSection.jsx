import { useEffect, useRef } from 'react';
import { experience } from '../content/experience.js';

export default function ExperienceSection() {
  const tlRef = useRef(null);

  // The timeline rail fills as you read (a CSS variable, written on scroll).
  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return undefined;
    let queued = false;
    const update = () => {
      queued = false;
      const r = tl.getBoundingClientRect();
      tl.style.setProperty('--fill', Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height)));
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section id="experience" aria-labelledby="experience-title">
      <div className="wrap exp">
        <div className="side rv">
          <h2 id="experience-title">Experience</h2>
          <p>From React interfaces to the backend and data systems behind them.</p>
        </div>
        <div className="tl" ref={tlRef}>
          <i className="fill" aria-hidden="true" />
          {experience.map((job) => (
            <article key={`${job.company}-${job.period}`} className="job glass spot rv">
              <span className="when">
                {job.period} · {job.location}
              </span>
              <h3>{job.role}</h3>
              <div className="co">{job.company}</div>
              {job.context && <p className="ctx">{job.context}</p>}
              <ul className="hl">
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <ul className="tags" aria-label="Stack">
                {job.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
