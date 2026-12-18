// Small inline icons (no icon library needed). All decorative: callers supply the label.
const base = { width: 18, height: 18, 'aria-hidden': true, focusable: false };

export function DownloadIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...base} {...props}>
      <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
    </svg>
  );
}
