import { skills } from '../content/skills.js';
import Section from './Section.jsx';

// A ruled two-column index (group → items) instead of a grid of cards: easier to scan,
// and the backend/data core reads first and largest.
export default function SkillsSection() {
  return (
    <Section id="skills" title="Backend and data first, with the rest of the stack in reach.">
      <dl className="border-t border-ink">
        {skills.map((s) => (
          <div
            key={s.group}
            className="grid gap-3 border-b border-line py-6 sm:grid-cols-[14rem_1fr] sm:gap-8 lg:grid-cols-[18rem_1fr]"
          >
            <dt className={`font-display font-semibold ${s.primary ? 'text-lg text-ink' : 'text-base text-slate'}`}>{s.group}</dt>
            <dd>
              {s.primary ? (
                <ul className="flex flex-wrap gap-2">
                  {s.items.map((item) => (
                    <li key={item} className="rounded-lg bg-white px-3 py-1.5 text-sm text-ink ring-1 ring-line">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-slate">{s.items.join(', ')}</p>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
