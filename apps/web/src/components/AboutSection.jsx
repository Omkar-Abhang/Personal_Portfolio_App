import { profile } from '../content/profile.js';
import Section from './Section.jsx';

export default function AboutSection() {
  const { portrait } = profile;
  return (
    <Section id="about" title="A backend engineer who likes the whole path from device to dashboard.">
      <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
        <div className="max-w-[68ch] space-y-6 text-lg leading-relaxed text-slate">
          {profile.about.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </div>

        <div className="grid gap-8 self-start sm:grid-cols-2 sm:items-end lg:grid-cols-1">
          <img
            src={portrait.src}
            width={portrait.width}
            height={portrait.height}
            alt={portrait.alt}
            loading="lazy"
            decoding="async"
            className="aspect-[4/5] w-full max-w-sm rounded-2xl bg-line object-cover"
          />
          <dl aria-label="At a glance" className="max-w-sm divide-y divide-line border-y border-line">
            {profile.glance.map((g) => (
              <div key={g.label} className="flex items-baseline justify-between gap-6 py-3">
                <dt className="text-sm text-slate">{g.label}</dt>
                <dd className="text-right text-sm font-medium text-ink">{g.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Section>
  );
}
