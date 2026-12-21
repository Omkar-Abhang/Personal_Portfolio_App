import { useEffect, useRef, useState } from 'react';
import { projectGroups } from '../content/projects.js';
import CaseStudyDialog from './CaseStudyDialog.jsx';
import ProjectCard from './ProjectCard.jsx';

export default function ProjectsSection() {
  const [open, setOpen] = useState(null);
  const trigger = useRef(null);

  const openCase = (project, group, el) => {
    trigger.current = el;
    setOpen({ project, group });
  };
  // Other parts of the page (command palette, skill map) open a case study with
  // `open-case` and detail.name = the project's name as in content/projects.js. When
  // detail.returnTo is an element, focus returns there on close and the page stays put;
  // otherwise the card's button is scrolled into view and becomes the target, as if clicked.
  useEffect(() => {
    const onOpenCase = (e) => {
      const name = e.detail?.name;
      const group = projectGroups.find((g) => g.projects.some((p) => p.name === name));
      if (!group) return;
      let target = e.detail.returnTo instanceof HTMLElement ? e.detail.returnTo : null;
      if (!target) {
        // Instant, not smooth: the dialog locks page scrolling as soon as it opens.
        target = [...document.querySelectorAll('[data-case]')].find((b) => b.dataset.case === name) ?? null;
        target?.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
      trigger.current = target;
      setOpen({ project: group.projects.find((p) => p.name === name), group: group.label });
    };
    window.addEventListener('open-case', onOpenCase);
    return () => window.removeEventListener('open-case', onOpenCase);
  }, []);

  // Not every browser restores focus when a dialog closes, so return it to the button that opened it.
  const closeCase = () => {
    setOpen(null);
    trigger.current?.focus();
  };

  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="head rv">
          <h2 id="work-title">Selected work</h2>
          <p>Two production platforms I build for at IESG Labs, and two independent projects.</p>
        </div>
        <div className="bento">
          {projectGroups.flatMap((g) =>
            g.projects.map((p) => (
              <ProjectCard key={p.name} project={p} group={g.label} onOpen={(project, el) => openCase(project, g.label, el)} />
            )),
          )}
        </div>
      </div>
      {open && <CaseStudyDialog key={open.project.name} project={open.project} group={open.group} onClose={closeCase} />}
    </section>
  );
}
