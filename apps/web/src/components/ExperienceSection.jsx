import { useRef, useState } from 'react';
import { experience } from '../content/experience.js';
import { impact } from '../content/profile.js';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import Section, { Tag } from './Section.jsx';

// Headline results for the role, as a ruled row of figures that count up once on view.
function Results() {
  const row = useRef(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray('[data-count]').forEach((el) => {
          const counter = { value: 0 };
          el.textContent = '0';
          gsap.to(counter, {
            value: Number(el.dataset.count),
            duration: 1.6,
            ease: 'power2.out',
            scrollTrigger: { trigger: row.current, start: 'top 85%', once: true },
            onUpdate: () => {
              el.textContent = Math.round(counter.value);
            },
          });
        });
      });
    },
    { scope: row },
  );

  return (
    <section aria-label="Results" className="mt-7">
      <ul ref={row} className="grid border-y border-line sm:grid-cols-2 lg:grid-cols-4">
        {impact.map((m, i) => {
          // Phones: one result per row. sm: a 2×2 grid. lg: a single row of four.
          const borders = [
            i > 0 && 'border-t border-line',
            i < 2 && 'sm:border-t-0',
            i % 2 === 1 && 'sm:border-l sm:pl-5',
            i >= 2 && 'lg:border-t-0',
            i === 2 && 'lg:border-l lg:pl-5',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <li key={m.label} className={`grid grid-cols-[6.5rem_1fr] items-baseline gap-x-4 py-4 sm:block sm:py-5 sm:pr-4 ${borders}`}>
              <p
                className="font-display text-3xl font-semibold tracking-tight text-ink tabular-nums sm:text-4xl lg:text-5xl"
                aria-label={`${m.prefix ?? ''}${m.value}${m.suffix ?? ''}`}
              >
                <span aria-hidden="true">
                  {m.prefix}
                  <span data-count={m.value}>{m.value}</span>
                  <span className="text-blue-ink">{m.suffix}</span>
                </span>
              </p>
              <div>
                <p className="text-sm font-semibold text-ink sm:mt-2">{m.label}</p>
                <p className="mt-1 text-sm leading-relaxed text-slate">{m.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Highlights({ job }) {
  const [expanded, setExpanded] = useState(false);
  const limit = job.visibleHighlights ?? job.highlights.length;
  const hidden = job.highlights.length - limit;
  const shown = expanded ? job.highlights : job.highlights.slice(0, limit);
  const listId = `highlights-${job.company.replace(/\W+/g, '-').toLowerCase()}`;

  const toggle = () => {
    setExpanded((e) => !e);
    // The section's height changes, which moves the pinned Architecture Lab below it.
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <>
      <ul id={listId} className="mt-6 max-w-[72ch] space-y-3 text-slate">
        {shown.map((h) => (
          <li key={h} className="flex gap-3 leading-relaxed">
            <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-cyan-ink" />
            <span>{h}</span>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={toggle}
          className="mt-4 -ml-2 rounded-md px-2 py-2 text-sm font-medium text-blue-ink hover:bg-blue/5"
        >
          {expanded ? 'Show less' : `Show ${hidden} more`}
        </button>
      )}
    </>
  );
}

export default function ExperienceSection() {
  const timeline = useRef(null);

  // Scrollytelling: the rail fills as you read, and each role's marker lights up as you reach it.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '[data-rail-fill]',
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: timeline.current, start: 'top 65%', end: 'bottom 65%', scrub: 0.6 },
          },
        );
        gsap.utils.toArray('[data-marker]').forEach((el) => {
          gsap.fromTo(
            el,
            { scale: 0.6, backgroundColor: '#FFFFFF' },
            {
              scale: 1,
              backgroundColor: '#3978F6',
              duration: 0.4,
              scrollTrigger: { trigger: el, start: 'top 65%', toggleActions: 'play none none reverse' },
            },
          );
        });
      });
    },
    { scope: timeline },
  );

  return (
    <Section id="experience" title="Where I've been shipping." tone="white">
      <ol ref={timeline} className="relative space-y-10 pl-8 sm:pl-12">
        <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-px bg-line sm:left-[11px]" />
        <span aria-hidden="true" data-rail-fill className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-blue sm:left-[11px]" />

        {experience.map((job) => (
          <li key={job.company} className="relative">
            <span
              data-marker
              aria-hidden="true"
              className="absolute top-7 -left-8 size-[15px] rounded-full border-2 border-blue bg-blue sm:-left-12 sm:size-[23px] sm:border-4 sm:border-white sm:ring-1 sm:ring-blue"
            />
            <article className="rounded-2xl border border-line bg-paper p-5 sm:p-9">
              <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                <div>
                  <h3 className="font-display text-xl font-semibold text-ink sm:text-2xl">{job.role}</h3>
                  <p className="mt-1 font-medium text-blue-ink">
                    {job.company}
                    <span className="font-normal text-slate">, {job.location}</span>
                  </p>
                </div>
                <p className="text-sm text-slate tabular-nums">{job.period}</p>
              </header>
              {job.context && <p className="mt-5 text-ink/80">{job.context}</p>}
              {job.showResults && <Results />}
              <Highlights job={job} />
              <ul aria-label="Technologies" className="mt-6 flex flex-wrap gap-2">
                {job.tags.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ol>
    </Section>
  );
}
