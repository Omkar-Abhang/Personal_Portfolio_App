import { useRef, useState } from 'react';
import { githubProfile, projectGroups } from '../content/projects.js';
import { GitHubIcon } from './Icons.jsx';
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../lib/gsap.js';
import ProjectCard from './ProjectCard.jsx';
import Section from './Section.jsx';

export default function ProjectsSection() {
  const [tab, setTab] = useState(projectGroups[0].id);
  const tabRefs = useRef({});
  const panel = useRef(null);
  const group = projectGroups.find((g) => g.id === tab);

  // On tab change: fade the new cards in, then re-measure scroll triggers below
  // (the section height may have changed, which moves the pinned Architecture Lab).
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from('[data-project]', { opacity: 0, y: 20, duration: 0.5, ease: 'power2.out', stagger: 0.08 });
      });
      ScrollTrigger.refresh();
    },
    { scope: panel, dependencies: [tab], revertOnUpdate: true },
  );

  // WAI-ARIA tabs: arrow keys move between tabs.
  const onKeyDown = (e) => {
    const i = projectGroups.findIndex((g) => g.id === tab);
    const delta = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = projectGroups[(i + delta + projectGroups.length) % projectGroups.length];
    setTab(next.id);
    tabRefs.current[next.id]?.focus();
  };

  return (
    <Section
      id="projects"
      title="Systems I've designed and built."
      intro="Each one: the problem, what I did, how it's wired, and only the results I can verify."
      tone="paper"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label="Project type" className="inline-flex rounded-xl border border-line bg-white p-1" onKeyDown={onKeyDown}>
          {projectGroups.map((g) => {
            const selected = g.id === tab;
            return (
              <button
                key={g.id}
                ref={(el) => (tabRefs.current[g.id] = el)}
                id={`tab-${g.id}`}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls={`panel-${g.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(g.id)}
                className={`rounded-lg px-5 py-2.5 text-sm font-medium transition-colors ${
                  selected ? 'bg-ink text-paper' : 'text-slate hover:text-ink'
                }`}
              >
                {g.label} <span className={`ml-1 tabular-nums ${selected ? 'text-cyan' : 'text-slate'}`}>{g.projects.length}</span>
              </button>
            );
          })}
        </div>
        {tab === 'professional' && (
          <p className="text-sm text-slate">Described at a general level, without client names or data.</p>
        )}
      </div>

      <div
        ref={panel}
        id={`panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        tabIndex={0}
        className="mt-8 grid gap-6 lg:grid-cols-2"
      >
        {group.projects.map((p) => (
          <ProjectCard key={p.name} project={p} />
        ))}
      </div>

      <a
        href={githubProfile}
        target="_blank"
        rel="noreferrer"
        className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg px-1 text-sm font-medium text-blue-ink hover:underline"
      >
        <GitHubIcon width={18} height={18} /> More of my code on GitHub
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </Section>
  );
}
