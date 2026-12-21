import { useEffect, useState } from 'react';
import { applyTheme, currentTheme, systemDark } from '../lib/theme.js';

// Light/dark switch. With no saved choice the site follows the system theme; a click saves
// the choice, which the inline script in index.html restores before first paint.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(currentTheme);

  // Keep the icon right when the system theme changes and no choice has been saved, and when
  // the theme is switched elsewhere (the command palette).
  useEffect(() => {
    const mq = systemDark();
    const onChange = () => setTheme(currentTheme());
    mq.addEventListener('change', onChange);
    window.addEventListener('themechange', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      window.removeEventListener('themechange', onChange);
    };
  }, []);

  const next = theme === 'dark' ? 'light' : 'dark';
  // The new theme is revealed from the button's center.
  const toggle = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    applyTheme(next, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  return (
    <button
      type="button"
      className="theme"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
