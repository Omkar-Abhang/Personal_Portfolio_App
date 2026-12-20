import { useEffect, useRef, useState } from 'react';
import { profile } from '../content/profile.js';
import { DownloadIcon } from './Icons.jsx';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion.js';

// An illustrative MQTT message (made-up device and counts), typed in once, then ticking.
const TOPIC = 'site/42/footfall';
const START_COUNT = 128;
const FIELDS = [
  ['device', '"sensor-7f3a"', 'js'],
  ['count', START_COUNT, 'jn'],
  ['direction', '"in"', 'js'],
  ['status', '"ok"', 'js'],
];
const PLAIN = `{\n${FIELDS.map(([k, v]) => `  "${k}": ${v}`).join(',\n')}\n}`;

function LiveMessage() {
  const reduce = usePrefersReducedMotion();
  const [typed, setTyped] = useState(false);
  const typingRef = useRef(null);
  const countRef = useRef(null);

  // Typing: plain text, two characters per step, into its own <pre> (not React-managed text).
  useEffect(() => {
    if (reduce || typed) return undefined;
    const pre = typingRef.current;
    let i = 0;
    let timer = 0;
    const type = () => {
      i += 2;
      pre.textContent = PLAIN.slice(0, i);
      if (i < PLAIN.length) timer = window.setTimeout(type, 28);
      else setTyped(true);
    };
    timer = window.setTimeout(type, 700);
    return () => window.clearTimeout(timer);
  }, [reduce, typed]);

  // Then the count ticks up, flashing on each change.
  useEffect(() => {
    if (reduce || !typed) return undefined;
    let count = START_COUNT;
    const id = window.setInterval(() => {
      const c = countRef.current;
      if (!c) return;
      count += 1 + Math.floor(Math.random() * 3);
      c.textContent = String(count);
      c.classList.remove('flash');
      void c.offsetWidth; // restart the flash animation
      c.classList.add('flash');
    }, 2400);
    return () => window.clearInterval(id);
  }, [reduce, typed]);

  return (
    <figure className="msg glass spot rv" aria-label="Illustrative MQTT message">
      <div className="bar">
        <b>
          <i />
          {TOPIC}
        </b>
        <span>Illustrative message</span>
      </div>
      {/* Distinct keys: the typing <pre> holds DOM-written text, so it must not be reused. */}
      {reduce || typed ? (
        <pre key="final">
          {'{\n'}
          {FIELDS.map(([k, v, cls], n) => (
            <span key={k}>
              {'  '}
              <span className="jk">&quot;{k}&quot;</span>:{' '}
              <span className={cls} ref={k === 'count' ? countRef : undefined}>
                {v}
              </span>
              {n < FIELDS.length - 1 ? ',\n' : '\n'}
            </span>
          ))}
          {'}'}
        </pre>
      ) : (
        <pre key="typing" ref={typingRef} />
      )}
    </figure>
  );
}

// Sets the given phrases of `text` in bold, so the stack and experience read at a glance.
function Emphasis({ text, phrases = [] }) {
  if (!phrases.length) return text;
  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return text
    .split(new RegExp(`(${escaped.join('|')})`))
    .map((part, i) => (phrases.includes(part) ? <strong key={i}>{part}</strong> : part));
}

export default function HeroSection() {
  const { headline, intro, introEmphasis, availability, highlight, portrait, glance, location, name, title, resume } = profile;
  const now = glance.find((g) => g.label === 'Now')?.value;
  const words = headline.split(' ');

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="wrap">
        <div>
          <span className="kicker glass rv">
            <i />
            {title} · {location}
          </span>
          <h1 id="hero-title" aria-label={headline}>
            {words.map((w, i) => (
              <span key={`${w}-${i}`}>
                <span className="w" aria-hidden="true" style={{ '--i': i }}>
                  {w}
                </span>
                {i < words.length - 1 && ' '}
              </span>
            ))}
          </h1>
          <p className="lead rv">
            <Emphasis text={intro} phrases={introEmphasis} />
          </p>
          {availability && (
            <p className="avail rv">
              <i aria-hidden="true" />
              {availability}
            </p>
          )}
          <div className="ctas rv">
            <a className="btn primary" href={resume.primary.href} download>
              <DownloadIcon />
              Download resume<span className="sr-only"> (PDF, Python and backend)</span>
            </a>
            <a className="btn ghost" href="#work">
              See the work
            </a>
            <a className="cvalt" href={resume.secondary.href} download>
              <DownloadIcon />
              Java resume<span className="sr-only"> (PDF, Java and Spring Boot)</span>
            </a>
          </div>
          {highlight && (
            <a className="awardpill glass rv" href={highlight.href}>
              <b>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                  <circle cx="12" cy="9" r="5" />
                  <path d="M8.5 13.5 7 21l5-3 5 3-1.5-7.5" />
                </svg>
              </b>
              {highlight.text}
            </a>
          )}
        </div>
        <div className="stack">
          <div className="pcard glass spot rv">
            <img src={portrait.src} width={portrait.width} height={portrait.height} alt={portrait.alt} fetchPriority="high" />
            <div className="who">
              <strong>{name}</strong>
              <span>{now}</span>
            </div>
          </div>
          <div className="chip glass rv" role="img" aria-label="MQTT to RabbitMQ to FastAPI">
            <span>MQTT</span>
            <em aria-hidden="true">↓</em>
            <span>RabbitMQ</span>
            <em aria-hidden="true">↓</em>
            <span>FastAPI</span>
          </div>
          <LiveMessage />
        </div>
      </div>
    </section>
  );
}
