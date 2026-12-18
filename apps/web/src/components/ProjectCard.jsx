// One bento card. A screenshot when there is one, otherwise the architecture as a flow.
// Only an award-winning project gets the featured ring (rotating conic border + halo).
export default function ProjectCard({ project, group }) {
  const { name, kind, image, architecture, problem, contribution, stack, award, url, repo } = project;
  const link = url
    ? { href: url, text: `Visit ${new URL(url).hostname.replace(/^www\./, '')} ↗` }
    : repo
      ? { href: repo, text: 'View the code ↗' }
      : null;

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
        {link && (
          <a className="go" href={link.href} target="_blank" rel="noreferrer">
            {link.text}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
    </article>
  );
}
