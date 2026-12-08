import { achievements, education, recognition } from '../content/education.js';
import Section from './Section.jsx';

export default function EducationSection() {
  const certificates = achievements.filter((a) => a.type !== 'award');
  const { image } = recognition;

  return (
    <Section id="education" title="Education and recognition" tone="dark">
      {/* The award photo is the one large image on the page: real proof, not decoration. */}
      <figure className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-14">
        <img
          src={image.src}
          srcSet={image.srcSet}
          sizes="(min-width: 1024px) 60vw, 100vw"
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          className="aspect-[3/2] w-full rounded-2xl bg-ink object-cover"
        />
        <figcaption>
          <p className="text-sm font-medium text-cyan">
            {recognition.product}, {recognition.year}
          </p>
          <h3 className="mt-2 font-display text-3xl font-semibold tracking-tight text-balance text-paper">{recognition.title}</h3>
          <p className="mt-4 leading-relaxed text-slate-dark">{recognition.summary}</p>
          <p className="mt-4 text-sm text-slate-dark">Pictured: receiving the award on stage with the team.</p>
        </figcaption>
      </figure>

      <div className="mt-20 grid gap-14 lg:grid-cols-2">
        <div>
          <h3 className="font-display text-xl font-semibold text-paper">Degrees</h3>
          <ol className="mt-5 border-t border-slate-dark/60">
            {education.map((e) => (
              <li key={e.short} className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 border-b border-line-dark py-5">
                <p className="font-semibold text-paper">
                  {e.degree} ({e.short})
                </p>
                <p className="row-span-2 self-center text-right">
                  <span className="block font-display text-3xl font-semibold text-cyan tabular-nums">{e.cgpa}</span>
                  <span className="text-xs text-slate-dark">CGPA out of 10</span>
                </p>
                <p className="text-sm text-slate-dark">
                  {e.school}, {e.location}. {e.period}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="font-display text-xl font-semibold text-paper">Certifications</h3>
          <ul className="mt-5 border-t border-slate-dark/60">
            {certificates.map((c) => (
              <li key={c.title} className="border-b border-line-dark py-5">
                <p className="font-semibold text-paper">{c.title}</p>
                <p className="mt-1 text-sm text-slate-dark">
                  {c.issuer}. {c.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
