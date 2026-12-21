import { useEffect, useId, useRef, useState } from 'react';
import { getStatus } from '../../lib/assistantApi.js';
import AskTab from './AskTab.jsx';
import ShareRoleForm from './ShareRoleForm.jsx';

const TABS = [
  { id: 'ask', label: 'Ask' },
  { id: 'share', label: 'Share a role' },
];

// Non-modal dialog: the page stays usable behind it. Esc or the close button closes it and the
// launcher takes focus back; opening focuses the active tab's first field.
export default function AssistantPanel({ id, open, onClose }) {
  const uid = useId();
  const [tab, setTab] = useState('ask');
  // 'checking' until the first status call returns; chat errors can later move it to disabled/offline.
  const [status, setStatus] = useState('checking');
  const panelRef = useRef(null);
  const tabRefs = useRef([]);

  useEffect(() => {
    let live = true;
    getStatus().then((s) => {
      if (live) setStatus(s);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const target =
      panel?.querySelector('[role="tabpanel"]:not([hidden]) [data-autofocus]') ??
      panel?.querySelector('[role="tab"][aria-selected="true"]');
    target?.focus();
  }, [open]);

  const onTabKey = (e) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const j = (next + TABS.length) % TABS.length;
    setTab(TABS[j].id);
    tabRefs.current[j]?.focus();
  };

  const titleId = `${uid}-title`;

  return (
    <div
      ref={panelRef}
      id={id}
      className="as-panel"
      data-open={open}
      inert={!open}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <div className="as-head">
        <h2 id={titleId}>Recruiter assistant</h2>
        <button type="button" className="as-close" onClick={onClose} aria-label="Close assistant">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="as-tabs" role="tablist" aria-label="Assistant sections" onKeyDown={onTabKey}>
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`${uid}-panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Both panels stay mounted so a half-typed question or form survives switching tabs. */}
      <div
        className="as-tabpanel as-ask"
        role="tabpanel"
        id={`${uid}-panel-ask`}
        aria-labelledby={`${uid}-tab-ask`}
        hidden={tab !== 'ask'}
      >
        <AskTab status={status} onStatus={setStatus} panelOpen={open} />
      </div>
      <div
        className="as-tabpanel as-share"
        role="tabpanel"
        id={`${uid}-panel-share`}
        aria-labelledby={`${uid}-tab-share`}
        hidden={tab !== 'share'}
      >
        <ShareRoleForm offline={status === 'offline'} />
      </div>
    </div>
  );
}
