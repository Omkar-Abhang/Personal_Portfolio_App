import { projectGroups } from '../content/projects.js';
import ProjectCard from './ProjectCard.jsx';

export default function ProjectsSection() {
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="head rv">
          <h2 id="work-title">Selected work</h2>
          <p>Two production platforms I build for at IESG Labs, and two independent projects.</p>
        </div>
        <div className="bento">
          {projectGroups.flatMap((g) =>
            g.projects.map((p) => <ProjectCard key={p.name} project={p} group={g.label} />),
          )}
        </div>
      </div>
    </section>
  );
}
