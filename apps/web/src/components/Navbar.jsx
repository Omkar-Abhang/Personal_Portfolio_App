import { profile } from '../content/profile.js';
import ThemeToggle from './ThemeToggle.jsx';

const NAV_LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
];

// Glass top bar. Section-by-section navigation lives in the dock; below 900px only the
// brand and the contact button remain here.
export default function Navbar() {
  return (
    <header className="top glass">
      <a className="brand" href="#home">
        {profile.name}
        <span>{profile.roles[1]}</span>
      </a>
      <nav aria-label="Primary">
        {NAV_LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`}>
            {l.label}
          </a>
        ))}
        <ThemeToggle />
        <a className="btn primary" href="#contact">
          Get in touch
        </a>
      </nav>
    </header>
  );
}
