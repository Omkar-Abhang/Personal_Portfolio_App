import { profile } from '../../content/profile.js';

// Shown when the assistant or the API is unavailable: the direct ways to reach Omkar.
export default function AssistantFallback({ title, showResume = true, ref }) {
  const { links, resume } = profile;
  return (
    <div className="as-fallback">
      <p ref={ref} tabIndex={-1} className="as-fallback-title">
        {title}
      </p>
      <p>
        You can email Omkar at <a href={`mailto:${links.email}`}>{links.email}</a>
        {showResume ? ' or read his resume.' : '.'}
      </p>
      <div className="as-fallback-links">
        <a className="as-btn as-primary" href={`mailto:${links.email}`}>
          Email Omkar
        </a>
        {showResume && (
          <a className="as-btn as-ghost" href={resume.primary.href} download>
            {resume.primary.label}
            <span className="sr-only"> (PDF)</span>
          </a>
        )}
      </div>
    </div>
  );
}
