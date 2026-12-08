const TONES = {
  paper: 'bg-paper text-ink',
  white: 'bg-white text-ink',
  dark: 'bg-ink-2 text-paper',
};

// Shared section shell: tone (light/dark) and heading. The navbar already names each
// section, so headings carry no eyebrow labels or numbering.
export default function Section({ id, title, intro, tone = 'paper', ref, className = '', children }) {
  const dark = tone === 'dark';
  return (
    <section id={id} ref={ref} aria-labelledby={`${id}-title`} className={`${TONES[tone]} ${className}`}>
      <div className="mx-auto max-w-7xl px-6 py-20 sm:py-28">
        <header className="mb-12 max-w-3xl sm:mb-16">
          <h2 id={`${id}-title`} className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {title}
          </h2>
          {intro && <p className={`mt-5 max-w-2xl text-lg leading-relaxed ${dark ? 'text-slate-dark' : 'text-slate'}`}>{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  );
}

// Technology tag: the one place small monospace labels are used (per the brief).
export function Tag({ children, dark = false }) {
  return (
    <li
      className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
        dark ? 'border-line-dark text-slate-dark' : 'border-line bg-white text-slate'
      }`}
    >
      {children}
    </li>
  );
}
