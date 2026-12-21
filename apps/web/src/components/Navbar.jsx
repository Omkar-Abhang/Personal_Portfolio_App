import { profile } from '../content/profile.js';
import { DownloadIcon } from './Icons.jsx';
import PaletteLauncher from './palette/PaletteLauncher.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const NAV_LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
];

// Glass top bar. Section-by-section navigation lives in the dock; below 900px only the
// brand, the resume link (hidden on narrow phones), search, the theme toggle and the contact button remain here.
export default function Navbar() {
  return (
    <header className="top glass">
      <a className="brand" href="#home">
        {profile.name}
        <span>{profile.title}</span>
      </a>
      <nav aria-label="Primary">
        {NAV_LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`}>
            {l.label}
          </a>
        ))}
        <a className="cvlink" href={profile.resume.primary.href} download>
          <DownloadIcon />
          Resume<span className="sr-only"> (PDF)</span>
        </a>
        <PaletteLauncher />
        <ThemeToggle />
        <a className="btn primary" href="#contact">
          Get in touch
        </a>
      </nav>
    </header>
  );
}
