// Light/dark theme. With no saved choice the site follows the system theme; a choice is saved
// and restored before first paint by the inline script in index.html.
export const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)');

export const currentTheme = () =>
  document.documentElement.dataset.theme || (systemDark().matches ? 'dark' : 'light');

const REVEAL_MS = 450;

const setTheme = (next) => {
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Storage blocked (private mode): the choice lasts for this visit only.
  }
  // Every control showing the theme (the toggle's icon, palette labels) listens for this.
  window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }));
};

// Switch theme. Where View Transitions exist and motion is allowed, the new theme is revealed
// as a circle growing from `origin` (viewport coordinates, e.g. the toggle's center);
// otherwise it switches instantly. The pseudo-element baseline lives in styles/palette.css.
export function applyTheme(next, origin) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) {
    setTheme(next);
    return;
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  const x = origin?.x ?? w / 2;
  const y = origin?.y ?? h / 2;
  // Radius to the farthest viewport corner, so the circle ends covering the whole screen.
  const r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const transition = document.startViewTransition(() => setTheme(next));
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: REVEAL_MS, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    // A skipped transition (e.g. the tab was hidden) still applied the theme; nothing to animate.
    .catch(() => {});
}
