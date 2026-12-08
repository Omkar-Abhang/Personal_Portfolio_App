// Design tokens shared by apps/web and apps/admin.
// Keep in sync with theme.css. Use these in JS (e.g. Three.js materials, charts)
// where Tailwind classes can't reach.
export const colors = {
  bg: '#0b0d12',
  surface: '#141821',
  border: '#232a36',
  text: '#e6e9ef',
  muted: '#8b93a4',
  accent: '#4fd1c5',
  accent2: '#7c8cff',
  danger: '#f87171',
  success: '#34d399',
};

// Portfolio palette (see theme.css).
export const palette = {
  ink: '#101827',
  ink2: '#17243A',
  paper: '#F7F8FA',
  white: '#FFFFFF',
  blue: '#3978F6',
  violet: '#7C6CF2',
  cyan: '#39C5D8',
  lineDark: '#24324A',
};

export const fonts = {
  sans: '"Inter Variable", "Inter", system-ui, sans-serif',
  mono: '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace',
};
