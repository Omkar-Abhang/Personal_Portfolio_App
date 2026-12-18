import { profile } from '../content/profile.js';

export default function Footer() {
  return (
    <footer className="dz">
      <div className="wrap">
        <span>
          © {new Date().getFullYear()} {profile.name} · {profile.location}
        </span>
        <span>Built with React and Tailwind CSS.</span>
      </div>
    </footer>
  );
}
