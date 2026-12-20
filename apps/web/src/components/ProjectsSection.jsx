import { useRef, useState } from 'react';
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
  // Not every browser restores focus when a dialog closes, so return it to the card's button.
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
