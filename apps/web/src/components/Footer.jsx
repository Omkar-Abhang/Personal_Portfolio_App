import { profile } from '../content/profile.js';
import { GitHubIcon, LinkedInIcon, MailIcon } from './Icons.jsx';
import SystemStatus from './SystemStatus.jsx';

export default function Footer() {
  const { links } = profile;
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display font-semibold">{profile.name}</p>
          <p className="mt-1 text-sm text-slate-dark">
            © {new Date().getFullYear()}. Built with React, Three.js, GSAP and FastAPI.
          </p>
        </div>
        {/* Live web → API → Postgres check: the seed of the "this site is a system" panel. */}
        <SystemStatus />
        <div className="flex items-center gap-1">
          <a href={links.github} target="_blank" rel="noreferrer" aria-label="GitHub (opens in a new tab)" className="rounded-md p-2 text-slate-dark hover:text-paper">
            <GitHubIcon />
          </a>
          <a href={links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn (opens in a new tab)" className="rounded-md p-2 text-slate-dark hover:text-paper">
            <LinkedInIcon />
          </a>
          <a href={`mailto:${links.email}`} aria-label={`Email ${links.email}`} className="rounded-md p-2 text-slate-dark hover:text-paper">
            <MailIcon />
          </a>
        </div>
      </div>
    </footer>
  );
}
