// Client for the recruiter assistant endpoints in services/api. Calls never throw: they resolve
// to plain result objects so the UI can branch on `kind`:
//   offline      no backend at all (static hosting, 404, HTML app shell)
//   disabled     the backend answered 503: the assistant is switched off
//   rate-limited 429 for this visitor, with `retryAfter` in seconds
//   daily-limit  429 because the site-wide daily cap is used up
//   invalid      422, with best-effort `fields` ({ field: message })
//   network      the request failed, the stream broke off, or a 5xx (e.g. a proxy 502 mid-deploy)
//   aborted      the caller aborted (Stop button)
//   stream-error the server sent `event: error` mid-stream, with `message`

const BASE = '/api/assistant';
export const MAX_USER_CHARS = 1000;
// The API rejects longer assistant turns, so long earlier replies are clipped when sent back.
// Keep in sync with ASSISTANT_MESSAGE_MAX in services/api/app/schemas/assistant.py.
const MAX_ASSISTANT_CHARS = 2000;
const MAX_MESSAGES = 12;

const contentType = (res) => res.headers.get('content-type') || '';
const isJson = (res) => contentType(res).includes('application/json');
const isAbort = (err) => err?.name === 'AbortError';

function retryAfterSeconds(res) {
  const raw = res.headers.get('retry-after');
  if (raw !== null && raw.trim() !== '' && Number.isFinite(Number(raw))) return Math.max(0, Number(raw));
  const date = Date.parse(raw ?? '');
  if (!Number.isNaN(date)) return Math.max(0, Math.round((date - Date.now()) / 1000));
  return 60;
}

// FastAPI 422 bodies look like {detail: [{loc: ['body', 'contact_email'], msg: '...'}]}.
async function fieldErrors(res) {
  try {
    const body = await res.json();
    if (!Array.isArray(body?.detail)) return {};
    const fields = {};
    for (const item of body.detail) {
      const name = Array.isArray(item?.loc) ? item.loc[item.loc.length - 1] : undefined;
      if (typeof name === 'string' && typeof item.msg === 'string') fields[name] = item.msg;
    }
    return fields;
  } catch {
    return {};
  }
}

async function detail(res) {
  try {
    return (await res.json())?.detail;
  } catch {
    return undefined;
  }
}

// Maps a non-2xx response that arrived before any data to a typed failure.
async function failure(res) {
  if (res.status === 429) {
    if (isJson(res) && (await detail(res)) === 'daily_limit') return { ok: false, kind: 'daily-limit' };
    return { ok: false, kind: 'rate-limited', retryAfter: retryAfterSeconds(res) };
  }
  if (res.status === 404) return { ok: false, kind: 'offline' };
  if (res.status === 503 && isJson(res)) return { ok: false, kind: 'disabled' };
  // Any other 5xx is likely transient (the proxy answers 502 while the API restarts), so let the
  // visitor resend instead of switching the assistant off for the whole session.
  if (res.status >= 500) return { ok: false, kind: 'network' };
  // Our API always answers in JSON; anything else (404 page, app shell) means no backend.
  if (!isJson(res)) return { ok: false, kind: 'offline' };
  if (res.status === 422) return { ok: false, kind: 'invalid', fields: await fieldErrors(res) };
  return { ok: false, kind: 'network' };
}

/** Resolves to 'enabled' | 'disabled' | 'offline'. */
export async function getStatus({ signal } = {}) {
  try {
    const res = await fetch(`${BASE}/status`, { signal, headers: { Accept: 'application/json' } });
    if (!isJson(res)) return 'offline';
    if (res.status === 503) return 'disabled';
    if (!res.ok) return 'offline';
    const data = await res.json();
    return data?.enabled === true ? 'enabled' : 'disabled';
  } catch {
    return 'offline';
  }
}

/**
 * Turns the chat log into what the API accepts: 1–12 messages, alternating, starting and ending
 * with a user turn. Entries with no text (failed replies) are skipped; when two user turns end up
 * next to each other the earlier, unanswered one is dropped.
 */
export function toChatHistory(entries) {
  const out = [];
  for (const { role, content } of entries) {
    if ((role !== 'user' && role !== 'assistant') || !content || !content.trim()) continue;
    if (out.length && out[out.length - 1].role === role) out.pop();
    out.push({ role, content: content.slice(0, role === 'user' ? MAX_USER_CHARS : MAX_ASSISTANT_CHARS) });
  }
  while (out.length && out[out.length - 1].role !== 'user') out.pop();
  const recent = out.slice(-MAX_MESSAGES);
  if (recent[0]?.role === 'assistant') recent.shift();
  return recent;
}

/**
 * Incremental Server-Sent Events parser. push() accepts decoded text in arbitrary chunks (an event,
 * a line or even a CRLF pair may be split across chunks); onEvent gets {event, data} per event.
 */
export function createSseParser(onEvent) {
  let buffer = '';
  let event = '';
  let data = [];

  const dispatch = () => {
    if (data.length) onEvent({ event: event || 'message', data: data.join('\n') });
    event = '';
    data = [];
  };

  const line = (text) => {
    if (text === '') return dispatch();
    if (text.startsWith(':')) return undefined; // comment / keep-alive
    const colon = text.indexOf(':');
    const field = colon === -1 ? text : text.slice(0, colon);
    let value = colon === -1 ? '' : text.slice(colon + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    if (field === 'event') event = value;
    else if (field === 'data') data.push(value);
    return undefined;
  };

  return {
    push(chunk) {
      buffer += chunk;
      const eol = /\r\n|\r|\n/g;
      let start = 0;
      let match;
      while ((match = eol.exec(buffer))) {
        // A lone trailing \r may be the first half of a \r\n split across chunks: wait for more.
        if (match[0] === '\r' && match.index === buffer.length - 1) break;
        line(buffer.slice(start, match.index));
        start = match.index + match[0].length;
      }
      buffer = buffer.slice(start);
    },
    // End of stream: be lenient and deliver a final event that lacked its blank line.
    flush() {
      // A held-back trailing \r is a complete line ending now that no more data is coming.
      const rest = buffer.endsWith('\r') ? buffer.slice(0, -1) : buffer;
      if (rest) line(rest);
      buffer = '';
      dispatch();
    },
  };
}

function parseData(data) {
  try {
    const value = JSON.parse(data);
    return value && typeof value === 'object' ? value : {};
  } catch {
    return null;
  }
}

/**
 * Streams an answer. `messages` is the chat log ({role, content}) ending with the new question;
 * onDelta(chunk, fullText) fires per `delta` event. onReset() fires on a `reset` event: the server
 * switched models mid-answer, so the text so far is discarded and the reply starts again.
 * Resolves to {ok: true, text} on `done`, or a typed failure (see top of file); failures after the
 * stream started carry the partial `text`.
 */
export async function streamChat(messages, { signal, onDelta, onReset, website = '' } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
      body: JSON.stringify({ messages: toChatHistory(messages), website }),
      signal,
    });
  } catch (err) {
    return isAbort(err) ? { ok: false, kind: 'aborted', text: '' } : { ok: false, kind: 'network' };
  }
  if (!res.ok) return failure(res);
  if (!contentType(res).includes('text/event-stream') || !res.body) return { ok: false, kind: 'offline' };

  let text = '';
  let outcome = null;
  const parser = createSseParser(({ event, data }) => {
    if (outcome) return;
    const payload = parseData(data);
    if (!payload) return;
    if (event === 'delta' && typeof payload.text === 'string') {
      text += payload.text;
      onDelta?.(payload.text, text);
    } else if (event === 'reset') {
      text = '';
      onReset?.();
    } else if (event === 'done') {
      outcome = { ok: true, text };
    } else if (event === 'error') {
      const message = typeof payload.message === 'string' && payload.message.trim() ? payload.message : 'The assistant ran into a problem.';
      outcome = { ok: false, kind: 'stream-error', message, text };
    }
  });

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  try {
    while (!outcome) {
      const { value, done } = await reader.read();
      if (done) {
        parser.push(decoder.decode());
        parser.flush();
        break;
      }
      parser.push(decoder.decode(value, { stream: true }));
    }
  } catch (err) {
    return isAbort(err) ? { ok: false, kind: 'aborted', text } : { ok: false, kind: 'network', text };
  } finally {
    reader.cancel().catch(() => {});
  }
  // The stream closed without `done` or `error`: treat it as a dropped connection.
  return outcome ?? { ok: false, kind: 'network', text };
}

/** Sends a role to Omkar. Resolves to {ok: true} or a typed failure. */
export async function submitJob(payload) {
  let res;
  try {
    res = await fetch(`${BASE}/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ website: '', ...payload }),
    });
  } catch {
    return { ok: false, kind: 'network' };
  }
  if (res.ok) return isJson(res) ? { ok: true } : { ok: false, kind: 'offline' };
  return failure(res);
}

/** "N minutes" for a Retry-After value, rounded up, at least one minute. */
export function retryMinutes(seconds) {
  const n = Math.max(1, Math.ceil((Number(seconds) || 0) / 60));
  return `${n} minute${n === 1 ? '' : 's'}`;
}
