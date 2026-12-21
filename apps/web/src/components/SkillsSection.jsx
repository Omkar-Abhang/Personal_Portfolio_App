import { useId, useRef, useState } from 'react';
import { skills } from '../content/skills.js';
import { evidenceFor } from '../lib/skillEvidence.js';

// ProjectsSection listens for this and opens the matching case study. returnTo keeps the visitor
// here: focus comes back to this button on close instead of jumping to the Work section.
const openCase = (name, returnTo) => window.dispatchEvent(new CustomEvent('open-case', { detail: { name, returnTo } }));

function Evidence({ skill, headingId }) {
  const { projects, roles } = evidenceFor(skill);
  return (
    <>
      <h4 id={headingId}>{skill}: where I used it</h4>
      {projects.length === 0 && roles.length === 0 ? (
        <p className="skp-none">Listed on my resume.</p>
      ) : (
        <ul className="skp-list">
          {projects.map((p) => (
            <li key={p.name}>
              <strong>{p.name}</strong>
              <p>{p.why ?? "Part of this project's stack."}</p>
              <button type="button" className="btn ghost mini" onClick={(e) => openCase(p.name, e.currentTarget)}>
                Open case study<span className="sr-only">: {p.name}</span>
              </button>
            </li>
          ))}
          {roles.map((r) => (
            <li key={`${r.company}-${r.role}`}>
              <strong>
                {r.role}, {r.company}
              </strong>
              <p>{r.quote ? <q>{r.quote}</q> : "Part of this role's stack."}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// One disclosure per group card: a chip toggles the shared panel below the chips.
function SkillGroup({ group }) {
  const [open, setOpen] = useState(null);
  const chips = useRef(new Map());
  const uid = useId();
  const panelId = `${uid}-panel`;
  const headingId = `${uid}-heading`;

  const onKeyDown = (e) => {
    if (e.key !== 'Escape' || !open) return;
    e.stopPropagation();
    chips.current.get(open)?.focus();
    setOpen(null);
  };

  return (
    // Escape closes the panel from either a chip or a button inside the panel.
    <div className={`sk glass spot rv${group.primary ? '' : ' alt'}`} onKeyDown={onKeyDown}>
      <h3>
        <i aria-hidden="true" />
        {group.group}
      </h3>
      <ul className="tags">
        {group.items.map((t) => (
          <li key={t} className="skc">
            <button
              type="button"
              className="skb"
              aria-expanded={open === t}
              aria-controls={panelId}
              ref={(el) => {
                if (el) chips.current.set(t, el);
                else chips.current.delete(t);
              }}
              onClick={() => setOpen((cur) => (cur === t ? null : t))}
            >
              {t}
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M3 4.5 6 7.5 9 4.5" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      <div id={panelId} role="region" aria-labelledby={headingId} className="skp" hidden={!open}>
        {open && <Evidence skill={open} headingId={headingId} />}
      </div>
    </div>
  );
}

export default function SkillsSection() {
  return (
    <section id="skills" aria-labelledby="skills-title">
      <div className="wrap">
        <div className="head rv">
          <h2 id="skills-title">Skills</h2>
          <p>The backend and data core first, then everything around it. Select a skill to see where I used it.</p>
        </div>
        <div className="skills">
          {skills.map((s) => (
            <SkillGroup key={s.group} group={s} />
          ))}
        </div>
      </div>
    </section>
  );
}
