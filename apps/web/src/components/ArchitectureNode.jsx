// One selectable stage in the Architecture Lab pipeline (a WAI-ARIA tab).
export default function ArchitectureNode({ stage, index, state, onSelect, ref }) {
  const styles = {
    active: 'border-cyan bg-ink text-paper shadow-[0_0_0_4px_rgba(57,197,216,0.15)]',
    passed: 'border-blue/60 bg-ink text-paper',
    idle: 'border-line-dark bg-ink/70 text-slate-dark hover:border-blue/60 hover:text-paper',
  }[state];

  return (
    <button
      ref={ref}
      id={`lab-tab-${stage.id}`}
      type="button"
      role="tab"
      aria-selected={state === 'active'}
      aria-controls="lab-panel"
      tabIndex={state === 'active' ? 0 : -1}
      onClick={() => onSelect(index)}
      className={`relative z-10 flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-[border-color,background-color,color,box-shadow] duration-300 lg:flex-col lg:items-start lg:gap-3 ${styles}`}
    >
      <span
        aria-hidden="true"
        className={`grid size-9 shrink-0 place-items-center rounded-lg font-mono text-xs transition-colors ${
          state === 'idle' ? 'bg-ink-2 text-slate-dark' : 'bg-blue-ink text-white'
        } ${state === 'active' ? 'lab-pulse' : ''}`}
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <span>
        <span className="block font-display text-base font-semibold">{stage.title}</span>
        <span className="mt-0.5 block font-mono text-xs text-slate-dark">{stage.tech}</span>
      </span>
    </button>
  );
}
