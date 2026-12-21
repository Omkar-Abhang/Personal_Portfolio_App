import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { buildCommands, filterCommands } from '../../lib/commands.js';

const isOutside = (el, e) => {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};

// Same test as PaletteLauncher's (e.code: layouts where the K key doesn't type a Latin "k").
const isShortcut = (e) =>
  (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key?.toLowerCase() === 'k' || e.code === 'KeyK');

// Command palette in a native modal <dialog> (same pattern as CaseStudyDialog): Esc, Ctrl/⌘K
// and a click on the backdrop close it; the launcher unmounts it on close and returns focus.
// The input is an ARIA combobox over a grouped listbox, so focus stays in the input while
// the arrow keys move the active option.
export default function CommandPalette({ onClose }) {
  const ref = useRef(null);
  const downOutside = useRef(false);
  const pending = useRef(null);
  const uid = useId();
  const listId = `${uid}-list`;
  const optionId = (cmd) => `${uid}-${cmd.id.replace(/\W+/g, '-')}`;

  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [message, setMessage] = useState('');

  const commands = useMemo(() => buildCommands(), []);
  const results = useMemo(() => filterCommands(commands, query), [commands, query]);
  // Groups appear in the order of their best match (content order when the query is empty), so
  // the first option is always the best one; `flat` is the displayed order, for the arrow keys.
  const groups = [...new Set(results.map((c) => c.group))].map((name) => ({ name, items: results.filter((c) => c.group === name) }));
  const flat = groups.flatMap((g) => g.items);
  const current = flat[Math.min(active, flat.length - 1)];
  const activeId = current ? optionId(current) : undefined;

  // No cleanup: see CaseStudyDialog (StrictMode re-run would receive the `close` event).
  useEffect(() => {
    if (!ref.current.open) ref.current.showModal();
  }, []);

  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  const close = () => ref.current?.close();

  // Commands that move focus or scroll (sections, case studies, the assistant) run only after
  // the dialog has closed and focus has gone back, so they decide where focus ends up.
  const run = async (cmd) => {
    if (!cmd) return;
    if (cmd.keepOpen) {
      setMessage(await cmd.run());
      return;
    }
    const r = ref.current.getBoundingClientRect();
    pending.current = () => cmd.run({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    close();
  };

  const onDialogClose = () => {
    const action = pending.current;
    pending.current = null;
    onClose();
    action?.();
  };

  const move = (to) => {
    if (!flat.length) return;
    setActive((to + flat.length) % flat.length);
  };

  // Ctrl/⌘K closes from anywhere in the dialog.
  const onDialogKeyDown = (e) => {
    if (!isShortcut(e)) return;
    e.preventDefault();
    // Holding the shortcut that opened the palette must not close it again.
    if (!e.repeat) close();
  };

  // List keys belong to the input only, so Enter on the Esc button still presses that button.
  const onInputKeyDown = (e) => {
    // Enter or arrows while an IME is composing belong to the IME (229: Safari's composing keydown).
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    const i = flat.indexOf(current);
    const actions = {
      ArrowDown: () => move(i + 1),
      ArrowUp: () => move(i - 1),
      Enter: () => run(current),
    };
    // With text in the input, Home/End move the caret instead.
    if (!query) {
      actions.Home = () => move(0);
      actions.End = () => move(flat.length - 1);
    }
    if (!actions[e.key]) return;
    e.preventDefault();
    actions[e.key]();
  };

  // Only a press that starts and ends on the backdrop closes.
  const onPointerDown = (e) => {
    downOutside.current = e.target === ref.current && isOutside(ref.current, e);
  };
  const onClick = (e) => {
    if (downOutside.current && e.target === ref.current && isOutside(ref.current, e)) close();
    downOutside.current = false;
  };

  const count = flat.length;
  const status = message || (query.trim() ? (count ? `${count} result${count === 1 ? '' : 's'}` : 'No results') : '');

  return createPortal(
    <dialog
      ref={ref}
      className="pk"
      aria-label="Search site"
      onClose={onDialogClose}
      onPointerDown={onPointerDown}
      onClick={onClick}
      onKeyDown={onDialogKeyDown}
    >
      <div className="pk-head">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <input
          type="text"
          role="combobox"
          aria-label="Search sections, projects and actions"
          aria-expanded={count > 0}
          aria-controls={listId}
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="Search or jump to…"
          value={query}
          onKeyDown={onInputKeyDown}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setMessage('');
          }}
        />
        <button type="button" className="pk-esc" onClick={close} aria-label="Close search">
          Esc
        </button>
      </div>
      {/* preventDefault keeps focus (and the active option) in the input when an option is clicked. */}
      <div id={listId} role="listbox" aria-label="Results" className="pk-list" hidden={!count} onMouseDown={(e) => e.preventDefault()}>
        {groups.map((g) => (
          <div key={g.name} role="group" aria-label={g.name}>
            <div className="pk-gl" aria-hidden="true">
              {g.name}
            </div>
            {g.items.map((cmd) => (
              <div
                key={cmd.id}
                id={optionId(cmd)}
                role="option"
                aria-selected={cmd === current}
                className="pk-opt"
                onPointerMove={() => cmd !== current && setActive(flat.indexOf(cmd))}
                onClick={() => run(cmd)}
              >
                <span>{cmd.label}</span>
                {cmd.hint && <small>{cmd.hint}</small>}
              </div>
            ))}
          </div>
        ))}
      </div>
      {!count && <p className="pk-empty">No results</p>}
      {message && <p className="pk-status">{message}</p>}
      <p className="sr-only" aria-live="polite">
        {status}
      </p>
    </dialog>,
    document.body,
  );
}
