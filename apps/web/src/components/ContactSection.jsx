import { useEffect, useRef, useState } from 'react';
import { profile } from '../content/profile.js';
import { DownloadIcon } from './Icons.jsx';

// Roadmap step 6 adds a contact form backed by FastAPI (POST /api/contact).
// Copies the address; if the clipboard is blocked, says so and how to copy it by hand.
function CopyEmail({ email, onResult }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      onResult('Email address copied.');
    } catch {
      onResult('Copy was blocked here: select the address above to copy it.');
    }
  };
  return (
    <button type="button" className="btn primary" onClick={copy}>
      Copy email
    </button>
  );
}

export default function ContactSection() {
  const { links, resume } = profile;
  const [status, setStatus] = useState('');
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onResult = (message) => {
    setStatus(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(''), 4000);
  };

  return (
    <section id="contact" className="dz" aria-labelledby="contact-title">
      <div className="wrap">
        <div className="glass spot contact rv">
          <span className="kicker glass">
            <i />
            Get in touch
          </span>
          <h2 id="contact-title">Let&apos;s talk about your next system.</h2>
          <p className="mail">{links.email}</p>
          <div className="ctas">
            <CopyEmail email={links.email} onResult={onResult} />
            <a className="btn ghost" href={`mailto:${links.email}`}>
              Open mail app
            </a>
            <a className="btn ghost" href={links.github} target="_blank" rel="noreferrer">
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a className="btn ghost" href={links.linkedin} target="_blank" rel="noreferrer">
              LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          <div className="ctas">
            {[resume.primary, resume.secondary].map((r) => (
              <a key={r.href} className="btn ghost" href={r.href} download>
                <DownloadIcon /> {r.label}
                <span className="sr-only"> (PDF)</span>
              </a>
            ))}
          </div>
          <p className="copied" aria-live="polite">
            {status}
          </p>
        </div>
      </div>
    </section>
  );
}
