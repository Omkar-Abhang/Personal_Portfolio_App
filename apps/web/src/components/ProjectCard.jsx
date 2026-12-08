import ArchitectureDiagram from "./ArchitectureDiagram.jsx";
import { AwardIcon, CheckIcon, ExternalIcon, GitHubIcon } from "./Icons.jsx";
import { Tag } from "./Section.jsx";

function Label({ children }) {
  return <h4 className="text-sm font-semibold text-ink">{children}</h4>;
}

// Screenshot in a minimal browser frame (links to the live site), or the generated diagram.
function ProjectMedia({ project }) {
  const { image, url, name, architecture } = project;
  if (!image) {
    return (
      <div className="overflow-hidden rounded-xl border border-line">
        <ArchitectureDiagram steps={architecture} title={name} />
      </div>
    );
  }
  const host = new URL(url).hostname.replace(/^www\./, "");
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={`Visit ${host} (opens in a new tab)`}
      className="group/media block overflow-hidden rounded-xl border border-line bg-ink"
    >
      <div
        className="flex items-center gap-2 border-b border-line-dark px-4 py-2.5"
        aria-hidden="true"
      >
        <span className="size-2.5 rounded-full bg-line-dark" />
        <span className="size-2.5 rounded-full bg-line-dark" />
        <span className="size-2.5 rounded-full bg-line-dark" />
        <span className="ml-3 flex-1 truncate rounded-md bg-ink-2 px-3 py-1 font-mono text-xs text-slate-dark">
          {host}
        </span>
      </div>
      <div className="aspect-[16/10] overflow-hidden">
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover/media:scale-[1.03]"
        />
      </div>
    </a>
  );
}

function LinkButton({ href, children, label }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-medium text-ink transition-colors hover:border-blue-ink hover:text-blue-ink"
    >
      {children}
      <span className="sr-only">: {label} (opens in a new tab)</span>
    </a>
  );
}

export default function ProjectCard({ project }) {
  const {
    name,
    kind,
    url,
    repo,
    award,
    featured,
    image,
    problem,
    contribution,
    architecture,
    stack,
    outcomes,
  } = project;
  // Screenshot cards are full-width with the image beside the text; diagram cards sit two-up.
  // "featured" only adds the accent border, so both live products share one layout.
  const wide = Boolean(image);
  return (
    <article
      data-project
      className={`flex flex-col rounded-2xl border bg-white p-5 sm:p-6 ${
        featured ? "border-blue/30" : "border-line"
      } ${
        wide
          ? "lg:col-span-2 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-10"
          : ""
      }`}
    >
      <div className={wide ? "lg:sticky lg:top-24" : ""}>
        <ProjectMedia project={project} />
      </div>

      <div className="flex flex-1 flex-col px-2 pt-6 pb-2 lg:pt-2">
        {award && (
          <a
            href="#education"
            className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-violet/10 px-3 py-1.5 text-sm font-medium text-violet-ink hover:bg-violet/15"
          >
            <AwardIcon width={16} height={16} /> {award}
          </a>
        )}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-violet-ink">{kind}</p>
            <h3
              className={`mt-1 font-display font-semibold tracking-tight text-ink ${wide ? "text-3xl" : "text-2xl"}`}
            >
              {name}
            </h3>
          </div>
          <div className="flex gap-2">
            {url && (
              <LinkButton href={url} label={name}>
                Live site <ExternalIcon width={14} height={14} />
              </LinkButton>
            )}
            {repo && (
              <LinkButton href={repo} label={`${name} source code on GitHub`}>
                <GitHubIcon width={16} height={16} /> Code
              </LinkButton>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <section>
            <Label>Problem</Label>
            <p className="mt-2 leading-relaxed text-slate">{problem}</p>
          </section>

          <section>
            <Label>My contribution</Label>
            <ul className="mt-2 space-y-2 text-slate">
              {contribution.map((c) => (
                <li key={c} className="flex gap-3 leading-relaxed">
                  <span
                    aria-hidden="true"
                    className="mt-2.5 size-1.5 shrink-0 rounded-full bg-blue"
                  />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Screenshot cards list the flow as chips; diagram cards only need them on phones,
              where the diagram's text is too small to read. */}
          <section className={project.image ? "" : "sm:hidden"}>
            <Label>Architecture</Label>
            <ol
              aria-label={`${name} data flow`}
              className="mt-3 flex flex-wrap items-center gap-y-2 font-mono text-xs"
            >
              {architecture.map((step, i) => (
                <li key={step} className="flex items-center">
                  {i > 0 && (
                    <span aria-hidden="true" className="px-1.5 text-cyan-ink">
                      →
                    </span>
                  )}
                  <span className="rounded-md bg-ink px-2.5 py-1 text-paper">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {outcomes.length > 0 && (
            <section>
              <Label>Outcomes</Label>
              <ul className="mt-2 space-y-1.5">
                {outcomes.map((o) => (
                  <li key={o} className="flex items-start gap-2 text-ink">
                    <CheckIcon className="mt-0.5 shrink-0 text-cyan-ink" />
                    {o}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <ul
          aria-label="Technologies"
          className="mt-auto flex flex-wrap gap-2 pt-7"
        >
          {stack.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </ul>
      </div>
    </article>
  );
}
