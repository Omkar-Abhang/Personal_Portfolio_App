import { useCallback, useEffect, useRef, useState } from 'react';
import { siteStatus as copy } from '../content/site.js';
import { getStatus } from '../lib/assistantApi.js';
import { getHealth } from '../lib/healthApi.js';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion.js';

// Keeps the "checking" state on screen long enough to read; the round trip is timed separately.
const MIN_CHECK_MS = 600;
// Upper bound for the whole check: the assistant status request has no timeout of its own, and
// one that never answers must not leave the card on "Checking…" with Re-check disabled.
const CHECK_TIMEOUT_MS = 6000;
const WORD = { ok: 'OK', down: 'Down', unknown: 'Unknown' };

const reachedApi = (result) => result?.kind === 'ok' || result?.kind === 'degraded';

// getStatus resolves 'offline' for anything that isn't an answer (including a timeout), which says
// nothing about whether the assistant is on: only an actual answer is shown.
const knownAssistant = (bot) => (bot === 'enabled' || bot === 'disabled' ? bot : null);

// `signal`, plus a timeout. Returns the combined signal and a cleanup for the fallback path.
function withTimeout(signal, ms) {
  if (typeof AbortSignal.any === 'function' && typeof AbortSignal.timeout === 'function') {
    return { signal: AbortSignal.any([signal, AbortSignal.timeout(ms)]), clear: () => {} };
  }
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, ms);
  signal.addEventListener('abort', abort, { once: true });
  return {
    signal: controller.signal,
    clear: () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
    },
  };
}

// Node states from one health result. The browser is up by definition (it is running this card);
// Caddy can only be inferred from FastAPI answering through it.
function nodeStates(result) {
  const reached = reachedApi(result);
  let db = 'unknown';
  if (result?.kind === 'degraded' || result?.db === 'down') db = 'down';
  else if (result?.kind === 'ok' && result.db === 'ok') db = 'ok';
  return { browser: 'ok', caddy: reached ? 'ok' : 'unknown', api: reached ? 'ok' : 'unknown', db };
}

function StatusIcon({ state }) {
  return (
    <svg className="ss-ico" viewBox="0 0 16 16" aria-hidden="true">
      {state === 'ok' && <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />}
      {state === 'down' && <path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5" />}
      {state === 'unknown' && <path d="M4 8h8" />}
    </svg>
  );
}

function describe(result, assistant) {
  if (result.kind === 'offline') return `Re-checked. ${copy.offline}`;
  if (result.kind === 'network') return `Re-checked. ${copy.network}`;
  const db = result.kind === 'ok' ? 'PostgreSQL OK' : 'PostgreSQL down';
  const text = `Re-checked. FastAPI OK, ${db}. ${copy.roundTrip}: ${result.ms} ms.`;
  if (!assistant) return text;
  return `${text} ${copy.assistant}: ${assistant === 'enabled' ? 'available' : 'off'}.`;
}

/** Small link on the footer's "Built with" line; shows the card's latest result. */
export function SiteStatusChip({ result }) {
  let state = null;
  if (result?.kind === 'ok') state = 'ok';
  else if (result?.kind === 'degraded') state = 'down';
  else if (result) state = 'unknown';
  const word = { ok: 'OK', down: 'database down', unknown: 'unknown' }[state];
  return (
    <a href="#site-status" className={`ss-chip${state ? ` is-${state}` : ''}`}>
      <span>
        {state && <StatusIcon state={state} />}
        {copy.chip}
        {word ? `: ${word}` : ''}
      </span>
    </a>
  );
}

export default function SiteStatus({ onResult }) {
  const reduce = usePrefersReducedMotion();
  const cardRef = useRef(null);
  const buttonRef = useRef(null);
  const controllerRef = useRef(null);
  const refocusRef = useRef(false);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState(null);
  const [assistant, setAssistant] = useState(null);
  const [announcement, setAnnouncement] = useState('');

  const check = useCallback(
    async (requested) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;
      setChecking(true);
      if (requested) setAnnouncement('');
      const bounded = withTimeout(controller.signal, CHECK_TIMEOUT_MS);
      const [health, rawBot] = await Promise.all([
        getHealth({ signal: bounded.signal }),
        getStatus({ signal: bounded.signal }),
        new Promise((resolve) => setTimeout(resolve, MIN_CHECK_MS)),
      ]);
      bounded.clear();
      // Only a re-check or unmount discards the result; a timeout still ends the check.
      if (controller.signal.aborted) return;
      const bot = reachedApi(health) ? knownAssistant(rawBot) : null;
      setResult(health);
      setAssistant(bot);
      setChecking(false);
      onResult?.(health);
      if (!requested) return;
      setAnnouncement(describe(health, bot));
      refocusRef.current = true;
    },
    [onResult],
  );

  // Disabling the focused button drops focus to <body>: once it is enabled again, put focus back.
  useEffect(() => {
    if (checking || !refocusRef.current) return;
    refocusRef.current = false;
    if (document.activeElement === document.body || document.activeElement === null) buttonRef.current?.focus();
  }, [checking]);

  // One automatic check, the first time the card scrolls into view.
  useEffect(() => {
    const el = cardRef.current;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      check(false);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      controllerRef.current?.abort();
    };
  }, [check]);

  const states = nodeStates(result);
  const reached = reachedApi(result);

  let line;
  if (checking) line = <p>{copy.checking}</p>;
  else if (!result) line = <p className="ss-calm">{copy.notChecked}</p>;
  else if (result.kind === 'offline') line = <p className="ss-calm">{copy.offline}</p>;
  else if (result.kind === 'network') line = <p className="ss-calm">{copy.network}</p>;
  else
    line = (
      <p>
        {copy.roundTrip}: <b>{result.ms} ms</b> · {copy.measured}
      </p>
    );

  return (
    <section id="site-status" ref={cardRef} className="ss glass" aria-labelledby="ss-title">
      <h2 id="ss-title">{copy.title}</h2>
      <div className="ss-path">
        {checking && !reduce && <i className="ss-dot" aria-hidden="true" />}
        <ol>
          {copy.nodes.map((n) => {
            const state = states[n.id];
            return (
              <li key={n.id} className={`ss-node is-${state}`}>
                <span className="ss-name">{n.label}</span>
                <span className="ss-st">
                  <StatusIcon state={state} />
                  {WORD[state]}
                </span>
                <span className="ss-note">{!reached && n.unknownNote ? n.unknownNote : n.note}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="ss-meta">
        <div>
          {line}
          {reached && assistant && (
            <p className={assistant === 'enabled' ? '' : 'ss-calm'}>
              {copy.assistant}: <b>{assistant === 'enabled' ? 'available' : 'off'}</b>
            </p>
          )}
        </div>
        <button
          ref={buttonRef}
          type="button"
          className="btn ghost mini ss-btn"
          onClick={() => check(true)}
          disabled={checking}
          aria-busy={checking}
        >
          {copy.recheck}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
