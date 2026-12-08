import { profile } from '../content/profile.js';
import { DownloadIcon } from './Icons.jsx';

// One clear résumé action. "Open résumé" lives in the navbar and both PDF versions in Contact,
// so the hero isn't crowded with near-duplicate choices.
export default function ResumeActions({ dark = true }) {
  const { primary } = profile.resume;
  const outline = dark
    ? 'border-line-dark text-paper hover:border-cyan hover:text-cyan'
    : 'border-line text-ink hover:border-blue-ink hover:text-blue-ink';

  return (
    <a
      href={primary.href}
      download
      className={`inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-medium transition-colors ${outline}`}
    >
      <DownloadIcon /> Download résumé
    </a>
  );
}
