import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';

// The palette (dialog, commands, filter) is a separate chunk, fetched on first open or when the
// pointer/focus reaches the button, like the assistant panel.
const loadPalette = () => import('./CommandPalette.jsx');
const prefetch = () => {
  loadPalette().catch(() => {});
};

const platform = navigator.userAgentData?.platform || navigator.platform || '';
const IS_MAC = /mac|iphone|ipad|ipod/i.test(platform);
const SHORTCUT = IS_MAC ? '⌘K' : 'Ctrl K';

// e.code covers keyboard layouts where the K key doesn't type a Latin "k". Same test in CommandPalette.
const isPaletteShortcut = (e) =>
  (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key?.toLowerCase() === 'k' || e.code === 'KeyK');

const isTyping = (el) => el instanceof Element && (el.isContentEditable || el.closest('input, textarea, select') !== null);

// If the chunk can't be fetched, close again instead of taking down the page.
class PaletteBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// Top-bar search button and the global Ctrl/⌘K shortcut for the command palette.
export default function PaletteLauncher() {
  const [open, setOpen] = useState(false);
  // A rejected lazy() stays rejected; after a failed load the next open gets a fresh one and retries.
  const [CommandPalette, setCommandPalette] = useState(() => lazy(loadPalette));
  const buttonRef = useRef(null);
  const returnTo = useRef(null);

  const show = useCallback(() => {
    // Opened from the keyboard shortcut, focus goes back where it was; otherwise to the button.
    const el = document.activeElement;
    returnTo.current = el && el !== document.body ? el : buttonRef.current;
    setOpen(true);
  }, []);

  // Not every browser restores focus when a dialog closes, so do it here.
  const close = useCallback(() => {
    setOpen(false);
    const el = returnTo.current?.isConnected ? returnTo.current : buttonRef.current;
    // A pending command (scroll to a section, open a case study) runs right after; don't scroll first.
    el?.focus({ preventScroll: true });
  }, []);

  const fail = useCallback(() => {
    setCommandPalette(() => lazy(loadPalette));
    close();
  }, [close]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.defaultPrevented || e.repeat || !isPaletteShortcut(e)) return;
      // The open palette handles its own Ctrl/⌘K (close). Leave the shortcut alone while the
      // visitor types somewhere else or another modal (a case study) is open.
      if (isTyping(e.target) || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      show();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [show]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="pk-btn"
        aria-label={`Search site (${SHORTCUT})`}
        aria-keyshortcuts="Control+K Meta+K"
        aria-haspopup="dialog"
        onClick={show}
        onPointerEnter={prefetch}
        onFocus={prefetch}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <kbd aria-hidden="true">{SHORTCUT}</kbd>
      </button>
      {open && (
        <PaletteBoundary onFail={fail}>
          <Suspense fallback={null}>
            <CommandPalette onClose={close} />
          </Suspense>
        </PaletteBoundary>
      )}
    </>
  );
}
