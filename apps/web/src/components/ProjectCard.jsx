import { projectLinks } from '../lib/projectLinks.js';

// One bento card. A screenshot when there is one, otherwise the architecture as a flow.
// Only an award-winning project gets the featured ring (rotating conic border + halo).
// The full case study opens in a dialog rendered by ProjectsSection, outside the tilted card.
export default function ProjectCard({ project, group, onOpen }) {
  const { name, kind, image, architecture, problem, contribution, stack, award } = project;
  // The card shows one outbound link: the live site if there is one, otherwise the code.
  const link = projectLinks(project)[0];

  return (
    <article className={`pj half glass spot rv${award ? ' spin-ring feature' : ''}`}>
      {award && (
        <span className="halo" aria-hidden="true">
          <i />
        </span>
      )}
      <div className="shot">
        {image ? (
          <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
        ) : (
          <ol className="flowlist" aria-label="Architecture">
            {architecture.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        )}
      </div>
      <div className="body">
        <span className="kind">
          {group} · {kind}
        </span>
        <h3>{name}</h3>
        {award && <span className="badge">★ {award}</span>}
        <p>{problem}</p>
        {contribution?.[0] && <p className="did">{contribution[0]}</p>}
        <ul className="tags" aria-label="Stack">
          {stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="acts">
          <button type="button" className="btn ghost mini" aria-haspopup="dialog" data-case={name} onClick={(e) => onOpen(project, e.currentTarget)}>
            Read case study<span className="sr-only">: {name}</span>
          </button>
          {link && (
            <a className="go" href={link.href} target="_blank" rel="noreferrer">
              {link.text}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
