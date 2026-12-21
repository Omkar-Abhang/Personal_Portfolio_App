import { useEffect, useId, useRef, useState } from 'react';
import { profile } from '../../content/profile.js';
import { retryMinutes, submitJob } from '../../lib/assistantApi.js';
import AssistantFallback from './AssistantFallback.jsx';

// Limits mirror the API's validation (POST /api/assistant/jobs).
const FIELDS = [
  { name: 'role', label: 'Role', what: 'the role', required: true, minLength: 2, maxLength: 120, autoComplete: 'off', placeholder: 'e.g. Backend Engineer' },
  { name: 'company', label: 'Company', what: 'the company name', required: true, maxLength: 120, autoComplete: 'organization' },
  { name: 'jd_url', label: 'Job description link', type: 'url', maxLength: 500, autoComplete: 'url', placeholder: 'https://', hint: 'Optional. A link to the posting.' },
  { name: 'contact_name', label: 'Your name', what: 'your name', required: true, maxLength: 120, autoComplete: 'name' },
  { name: 'contact_email', label: 'Your email', what: 'your email address', type: 'email', required: true, maxLength: 254, autoComplete: 'email' },
  { name: 'message', label: 'Message', multiline: true, maxLength: 2000, hint: 'Optional. Anything Omkar should know.' },
];

// Native constraints do the checking; this turns them into specific, friendly messages.
function check(field, el) {
  const value = el.value.trim();
  if (!value) return field.required ? `Please enter ${field.what}.` : '';
  if (field.minLength && value.length < field.minLength) return `${field.label} needs at least ${field.minLength} characters.`;
  if (value.length > field.maxLength) return `${field.label} can be at most ${field.maxLength} characters.`;
  if (field.type === 'email' && el.validity.typeMismatch) return 'Please enter a valid email address, like name@company.com.';
  if (field.type === 'url' && (el.validity.typeMismatch || !/^https?:\/\/\S+$/i.test(value))) {
    return 'Please enter a full link starting with https:// (or http://).';
  }
  return el.validity.valid ? '' : el.validationMessage;
}

export default function ShareRoleForm({ offline }) {
  const uid = useId();
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [unreachable, setUnreachable] = useState(false);
  const formRef = useRef(null);
  const honeypotRef = useRef(null);
  const successRef = useRef(null);
  const resetRef = useRef(false);

  // Move focus to the confirmation, and back to the first field after "Share another".
  useEffect(() => {
    if (done) successRef.current?.focus();
    else if (resetRef.current) {
      resetRef.current = false;
      formRef.current?.elements.role?.focus();
    }
  }, [done]);

  if (offline || unreachable) {
    return <AssistantFallback title="Sharing a role isn't available right now." showResume={false} />;
  }

  if (done) {
    return (
      <div className="as-success" role="status">
        <p ref={successRef} tabIndex={-1} className="as-fallback-title">
          Thanks! Omkar will get back to you by email.
        </p>
        <button
          type="button"
          className="as-btn as-ghost"
          onClick={() => {
            resetRef.current = true;
            setDone(false);
          }}
        >
          Share another
        </button>
      </div>
    );
  }

  const revalidate = (field, el) => {
    setErrors((prev) => {
      const msg = check(field, el);
      if ((prev[field.name] ?? '') === msg) return prev;
      return { ...prev, [field.name]: msg };
    });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const next = {};
    for (const f of FIELDS) {
      const msg = check(f, form.elements[f.name]);
      if (msg) next[f.name] = msg;
    }
    setErrors(next);
    setFormError('');
    const firstBad = FIELDS.find((f) => next[f.name]);
    if (firstBad) {
      form.elements[firstBad.name].focus();
      return;
    }

    const payload = { website: honeypotRef.current?.value ?? '' };
    for (const f of FIELDS) {
      const value = form.elements[f.name].value.trim();
      // Optional fields are left out when empty rather than sent as "".
      if (value || f.required) payload[f.name] = value;
    }

    setSending(true);
    const result = await submitJob(payload);
    setSending(false);

    if (result.ok) {
      setErrors({});
      setDone(true);
    } else if (result.kind === 'offline') {
      setUnreachable(true);
    } else if (result.kind === 'invalid') {
      const serverErrors = {};
      for (const f of FIELDS) if (result.fields?.[f.name]) serverErrors[f.name] = `Please check ${f.label.toLowerCase()}: ${result.fields[f.name]}`;
      const firstServer = FIELDS.find((f) => serverErrors[f.name]);
      if (firstServer) {
        setErrors(serverErrors);
        form.elements[firstServer.name].focus();
      } else {
        setFormError("Some details weren't accepted. Please check the form and try again.");
      }
    } else if (result.kind === 'rate-limited') {
      setFormError(`You've sent a lot of requests. Please try again in ${retryMinutes(result.retryAfter)}.`);
    } else if (result.kind === 'daily-limit') {
      setFormError(`Sharing a role has reached its daily limit. Please email Omkar at ${profile.links.email} instead.`);
    } else {
      setFormError("Couldn't send right now. Check your connection and try again.");
    }
  };

  return (
    <form ref={formRef} className="as-form" noValidate onSubmit={onSubmit}>
      <p className="as-form-intro">
        Hiring? Share the role and Omkar will reply by email. Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>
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
      {FIELDS.map((f, i) => {
        const id = `${uid}-${f.name}`;
        const hintId = f.hint ? `${id}-hint` : '';
        const errorId = errors[f.name] ? `${id}-error` : '';
        const Tag = f.multiline ? 'textarea' : 'input';
        return (
          <div key={f.name} className="as-field">
            <label htmlFor={id}>
              {f.label}
              {f.required && (
                <span className="as-req" aria-hidden="true">
                  {' '}*
                </span>
              )}
            </label>
            {f.hint && (
              <span id={hintId} className="as-hint">
                {f.hint}
              </span>
            )}
            <Tag
              id={id}
              name={f.name}
              type={f.multiline ? undefined : (f.type ?? 'text')}
              rows={f.multiline ? 3 : undefined}
              required={f.required}
              minLength={f.minLength}
              maxLength={f.maxLength}
              autoComplete={f.autoComplete}
              placeholder={f.placeholder}
              data-autofocus={i === 0 ? true : undefined}
              aria-invalid={errors[f.name] ? true : undefined}
              aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
              onBlur={(e) => {
                if (e.target.value.trim() || errors[f.name]) revalidate(f, e.target);
              }}
              onChange={(e) => {
                if (errors[f.name]) revalidate(f, e.target);
              }}
            />
            {errors[f.name] && (
              <span id={errorId} className="as-error">
                {errors[f.name]}
              </span>
            )}
          </div>
        );
      })}
      {formError && (
        <p className="as-error" role="alert">
          {formError}
        </p>
      )}
      <button type="submit" className="as-btn as-primary as-submit" disabled={sending}>
        {sending ? 'Sending…' : 'Send to Omkar'}
      </button>
    </form>
  );
}
