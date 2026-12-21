import { useEffect, useRef, useState } from 'react';
import { profile } from '../content/profile.js';
import { resumeJson } from '../content/site.js';
import SiteStatus, { SiteStatusChip } from './SiteStatus.jsx';

// The same resume as JSON (generated at build time by scripts/export-resume.mjs), for the curl-minded.
function ResumeCurl() {
  const command = `curl -s ${window.location.origin}${resumeJson.path}`;
  const [message, setMessage] = useState('');
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    let text;
    try {
      await navigator.clipboard.writeText(command);
      text = 'Command copied.';
    } catch {
      text = 'Copy was blocked here: select the command to copy it.';
    }
    setMessage(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(''), 4000);
  };

  return (
    <div className="rcurl">
      <a href={resumeJson.path}>{resumeJson.label}</a>
      <code>{command}</code>
      <button type="button" onClick={copy}>
        Copy<span className="sr-only"> curl command</span>
      </button>
      <span className="rcurl-msg" aria-live="polite">
        {message}
      </span>
    </div>
  );
}

export default function Footer() {
  const [health, setHealth] = useState(null);

  return (
    <footer className="dz">
      <div className="wrap">
        <SiteStatus onResult={setHealth} />
        <ResumeCurl />
        <span>
          © {new Date().getFullYear()} {profile.name} · {profile.location}
        </span>
        <span className="built">
          Built with React and Tailwind CSS. <SiteStatusChip result={health} />
        </span>
      </div>
    </footer>
  );
}
