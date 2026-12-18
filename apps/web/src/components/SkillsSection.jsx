import { skills } from '../content/skills.js';

export default function SkillsSection() {
  return (
    <section id="skills" aria-labelledby="skills-title">
      <div className="wrap">
        <div className="head rv">
          <h2 id="skills-title">Skills</h2>
          <p>The backend and data core first, then everything around it.</p>
        </div>
        <div className="skills">
          {skills.map((s) => (
            <div key={s.group} className={`sk glass spot rv${s.primary ? '' : ' alt'}`}>
              <h3>
                <i aria-hidden="true" />
                {s.group}
              </h3>
              <ul className="tags">
                {s.items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
