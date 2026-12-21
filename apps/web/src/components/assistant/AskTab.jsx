import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { profile } from '../../content/profile.js';
import { MAX_USER_CHARS, retryMinutes, streamChat } from '../../lib/assistantApi.js';
import AssistantFallback from './AssistantFallback.jsx';

const SUGGESTIONS = [
  'What has Omkar built with FastAPI?',
  'Is Omkar open to new roles?',
  "Summarize Omkar's experience",
];
const COUNTER_FROM = 800;

function errorText(result) {
  switch (result.kind) {
    case 'rate-limited':
      return `You've asked a lot of questions. Please try again in ${retryMinutes(result.retryAfter)}.`;
    case 'daily-limit':
      return (
        <>
          The assistant has reached its daily limit. Please <a href={`mailto:${profile.links.email}`}>email Omkar</a> instead.
        </>
      );
    case 'invalid':
      return "That question couldn't be sent. Please shorten or rephrase it and try again.";
    case 'stream-error':
      return result.message;
    default:
      return "Couldn't reach the assistant. Check your connection and try again.";
  }
}

function Thinking() {
  return (
    <span className="as-typing">
      <i aria-hidden="true" />
      <i aria-hidden="true" />
      <i aria-hidden="true" />
      <span className="sr-only">Thinking…</span>
    </span>
  );
}

// Chat tab. Replies stream in token by token, but the log is aria-busy while streaming so screen
// readers announce the finished answer once rather than every token.
export default function AskTab({ status, onStatus, panelOpen }) {
  const uid = useId();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef(null);
  const logRef = useRef(null);
  const stickRef = useRef(true);
  const honeypotRef = useRef(null);
  const fallbackRef = useRef(null);
  const nextId = useRef(0);

  const unavailable = status === 'disabled' || status === 'offline';
  const ready = status === 'enabled';

  useEffect(() => () => abortRef.current?.abort(), []);

  // Follow new text unless the reader scrolled up to re-read something.
  useLayoutEffect(() => {
    const log = logRef.current;
    if (log && stickRef.current) log.scrollTop = log.scrollHeight;
  }, [messages]);

  // If the composer disappeared under the cursor (assistant went offline), keep focus in the panel.
  useEffect(() => {
    if (unavailable && panelOpen && (!document.activeElement || document.activeElement === document.body)) {
      fallbackRef.current?.focus();
    }
  }, [unavailable, panelOpen]);

  const onLogScroll = () => {
    const log = logRef.current;
    if (log) stickRef.current = log.scrollHeight - log.scrollTop - log.clientHeight < 24;
  };

  const send = async (raw) => {
    const text = raw.trim().slice(0, MAX_USER_CHARS);
    if (!text || streaming || !ready) return;
    nextId.current += 2;
    const replyId = nextId.current;
    const history = [...messages, { id: replyId - 1, role: 'user', content: text }];
    setMessages([...history, { id: replyId, role: 'assistant', content: '', pending: true }]);
    setDraft('');
    setStreaming(true);
    stickRef.current = true;

    const controller = new AbortController();
    abortRef.current = controller;
    const update = (patch) => setMessages((prev) => prev.map((m) => (m.id === replyId ? { ...m, ...patch } : m)));

    const result = await streamChat(history, {
      signal: controller.signal,
      website: honeypotRef.current?.value ?? '',
      onDelta: (_, full) => update({ content: full, pending: false }),
      // Another model is starting the answer over: drop the partial text and show "thinking" again.
      onReset: () => update({ content: '', pending: true }),
    });
    abortRef.current = null;
    setStreaming(false);

    if (result.ok) {
      update({ content: result.text, pending: false });
    } else if (result.kind === 'aborted') {
      update({ pending: false, stopped: true });
    } else if (result.kind === 'disabled' || result.kind === 'offline') {
      setMessages((prev) => prev.filter((m) => m.id !== replyId));
      onStatus(result.kind);
    } else {
      // Keep whatever arrived before the failure and explain underneath it.
      update({ pending: false, error: errorText(result), ...(result.text ? { content: result.text } : {}) });
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send(draft);
    }
  };

  const counterId = `${uid}-count`;
  const showCounter = draft.length >= COUNTER_FROM;

  return (
    <>
      {messages.length === 0 && (
        <div className="as-intro">
          <p>Ask about Omkar&apos;s experience, projects and stack. Answers come only from this portfolio.</p>
          {!unavailable && (
            <ul className="as-chips" aria-label="Suggested questions">
              {SUGGESTIONS.map((q) => (
                <li key={q}>
                  <button type="button" className="as-chip" disabled={!ready} onClick={() => send(q)}>
                    {q}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div
        ref={logRef}
        className="as-log"
        role="log"
        aria-live="polite"
        aria-busy={streaming}
        aria-label="Conversation"
        onScroll={onLogScroll}
        hidden={messages.length === 0}
      >
        {messages.map((m) => (
          <div key={m.id} className={`as-msg as-${m.role}`}>
            <span className="sr-only">{m.role === 'user' ? 'You: ' : 'Assistant: '}</span>
            {m.pending && <Thinking />}
            {m.content && <p className="as-text">{m.content}</p>}
            {m.stopped && <p className="as-note">Stopped.</p>}
            {m.error && <p className="as-error">{m.error}</p>}
          </div>
        ))}
      </div>

      {unavailable ? (
        <AssistantFallback ref={fallbackRef} title="The assistant is offline right now." />
      ) : (
        <form
          className="as-composer"
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          <input
            ref={honeypotRef}
            className="as-hp"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            defaultValue=""
          />
          <label htmlFor={`${uid}-input`} className="sr-only">
            Your question
          </label>
          <textarea
            id={`${uid}-input`}
            data-autofocus
            rows={2}
            maxLength={MAX_USER_CHARS}
            value={draft}
            placeholder={status === 'checking' ? 'Connecting…' : 'Ask a question…'}
            aria-describedby={showCounter ? counterId : undefined}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <div className="as-actions">
            {showCounter && (
              <span id={counterId} className="as-count">
                {draft.length}/{MAX_USER_CHARS} characters
              </span>
            )}
            {streaming && (
              <button type="button" className="as-btn as-ghost" onClick={() => abortRef.current?.abort()}>
                Stop
              </button>
            )}
            <button type="submit" className="as-btn as-primary" disabled={!draft.trim() || streaming || !ready}>
              Send
            </button>
          </div>
        </form>
      )}

      {(!unavailable || messages.length > 0) && <p className="as-disclaimer">AI-generated from portfolio content. Please confirm details by email.</p>}
    </>
  );
}
