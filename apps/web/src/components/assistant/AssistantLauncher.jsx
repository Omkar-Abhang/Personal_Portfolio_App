import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { profile } from '../../content/profile.js';

// The panel (chat, form, API client) is a separate chunk, fetched on first open or when the
// pointer/focus reaches the launcher, so it adds almost nothing to the initial bundle.
const loadPanel = () => import('./AssistantPanel.jsx');
const AssistantPanel = lazy(loadPanel);
const PANEL_ID = 'assistant-panel';
const prefetch = () => {
  loadPanel().catch(() => {});
};

// If the chunk can't be fetched (offline, or a deploy replaced it), show the email instead of
// letting the error take down the whole page.
class PanelBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const { open, onClose } = this.props;
    return (
      <div id={PANEL_ID} className="as-panel as-panel-min" data-open={open} inert={!open} role="dialog" aria-modal="false" aria-labelledby="as-min-title">
        <div className="as-head">
          <h2 id="as-min-title">Recruiter assistant</h2>
          <button type="button" className="as-close" onClick={onClose} aria-label="Close assistant">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <p className="as-min-text">
          The assistant couldn&apos;t load. Please email <a href={`mailto:${profile.links.email}`}>{profile.links.email}</a>.
        </p>
      </div>
    );
  }
}

// Floating "Ask about Omkar" button, bottom-right, clear of the dock; opens the assistant panel.
export default function AssistantLauncher() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const launcherRef = useRef(null);

  const close = useCallback(() => {
    setOpen(false);
    launcherRef.current?.focus();
  }, []);

  // Stays mounted after the first open so the conversation and form survive closing.
  const show = useCallback(() => {
    setMounted(true);
    setOpen(true);
  }, []);

  const toggle = () => {
    if (open) {
      close();
      return;
    }
    show();
  };

  // The command palette opens the assistant with an `open-assistant` window event.
  useEffect(() => {
    window.addEventListener('open-assistant', show);
    return () => window.removeEventListener('open-assistant', show);
  }, [show]);

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        className="as-launcher"
        aria-expanded={open}
        aria-controls={mounted ? PANEL_ID : undefined}
        onClick={toggle}
        onPointerEnter={prefetch}
        onFocus={prefetch}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) close();
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z" />
          <path d="M12 8.2l.9 2 2 .9-2 .9-.9 2-.9-2-2-.9 2-.9z" />
        </svg>
        <span className="as-launcher-label">Ask about Omkar</span>
      </button>
      {mounted && (
        <PanelBoundary open={open} onClose={close}>
          <Suspense fallback={null}>
            <AssistantPanel id={PANEL_ID} open={open} onClose={close} />
          </Suspense>
        </PanelBoundary>
      )}
    </>
  );
}
