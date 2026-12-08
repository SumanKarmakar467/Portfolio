import React, { useRef, useState } from 'react';
import SectionHeading from '../components/SectionHeading';
import useIntersectionObserver from '../hooks/useIntersectionObserver';
import './Contact.css';

const email = 'karmakarsuman12138@gmail.com';
const contactLinks = [
  ['Email', `mailto:${email}`],
  ['LinkedIn', 'https://www.linkedin.com/in/suman-karmakar-jerry/'],
  ['GitHub', 'https://github.com/SumanKarmakar467/'],
];
const messageMin = 10;
const maxLengths = { name: 100, email: 254, message: 2000 };
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function fieldError(field, value) {
  const text = value.trim();
  if (value.length > maxLengths[field]) return `Use ${maxLengths[field].toLocaleString('en')} characters or fewer.`;
  if (field === 'name' && (!text || /[\r\n]/.test(value))) return 'Enter your name.';
  if (field === 'email' && !emailPattern.test(text)) return 'Enter a valid email address.';
  if (field === 'message' && text.length < messageMin) return `Write at least ${messageMin} characters.`;
  return '';
}

function HandshakeScene() {
  const { ref, hasIntersected } = useIntersectionObserver({ threshold: .35, rootMargin: '0px' });
  const [take, setTake] = useState(0);

  const focusMessage = () => {
    requestAnimationFrame(() => document.getElementById('contact-name')?.focus({ preventScroll: true }));
  };

  return (
    <div className="contact-handshake">
      <div className="handshake-stage" ref={ref} role="img" aria-label="Two glowing digital hands meet in a handshake">
        <div className="handshake-visual" key={take} data-play={hasIntersected} aria-hidden="true">
          <div className="handshake-hands">
            <img className="handshake-hand" src="/lunar/digital-handshake.webp" alt="" loading="lazy" decoding="async" width="1000" height="667" />
          </div>
          <span className="handshake-pulse" />
        </div>
      </div>
      <div className="handshake-actions">
        <a className="inline-link" href="#contact-form" onClick={focusMessage}>Write a message <span aria-hidden="true">↓</span></a>
        <button type="button" className="showcase-button handshake-replay" onClick={() => setTake((value) => value + 1)}>Replay</button>
      </div>
    </div>
  );
}

export default function Contact() {
  const [state, setState] = useState({ kind: 'idle', text: '' });
  const [errors, setErrors] = useState({});
  const [messageLength, setMessageLength] = useState(0);
  const pending = useRef(false);
  const sending = state.kind === 'sending';

  const updateField = ({ target: { name, value } }) => {
    if (name === 'message') setMessageLength(value.length);
    if (errors[name]) setErrors((current) => ({ ...current, [name]: fieldError(name, value) }));
    if (state.kind === 'success') setState({ kind: 'idle', text: '' });
  };

  const send = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const issues = Object.fromEntries(['name', 'email', 'message'].map((name) => [name, fieldError(name, fields[name])]));
    const firstInvalid = Object.keys(issues).find((name) => issues[name]);
    setErrors(issues);
    if (firstInvalid) {
      setState({ kind: 'idle', text: '' });
      requestAnimationFrame(() => form.elements.namedItem(firstInvalid)?.focus());
      return;
    }
    pending.current = true;
    setState({ kind: 'sending', text: 'Sending your message…' });
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(12_000),
      });
      const result = await response.json();
      if (!response.ok || !result?.accepted) {
        setState({ kind: 'error', text: typeof result?.error === 'string' ? result.error : 'Web delivery is unavailable. You can open an email draft instead.' });
        return;
      }
      form.reset();
      setMessageLength(0);
      setState({ kind: 'success', text: 'Message sent. Thanks for reaching out.' });
    } catch {
      setState({ kind: 'error', text: 'The message could not be confirmed. Try again or send an email draft.' });
    } finally {
      pending.current = false;
    }
  };

  const openDraft = (event) => {
    const fields = new FormData(event.currentTarget.form);
    const body = [fields.get('message'), '', fields.get('name'), fields.get('email')].join('\n').trim();
    window.location.href = `mailto:${email}?subject=${encodeURIComponent('Portfolio inquiry for Suman Karmakar')}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="contact" className="portfolio-anchor showcase-section contact-section" aria-labelledby="contact-heading">
      <div className="container">
        <SectionHeading id="contact-heading" label="// Let’s connect" title={<>Let’s build something <span className="contact-accent">together.</span></>} />
        <div className="contact-layout">
          <div>
            <HandshakeScene />
            <ul className="contact-links" aria-label="Contact links">
              {contactLinks.map(([label, href]) => <li key={label}><a className="inline-link" href={href} target={href.startsWith('https:') ? '_blank' : undefined} rel={href.startsWith('https:') ? 'noopener noreferrer' : undefined}>{label} <span aria-hidden="true">↗</span></a></li>)}
            </ul>
          </div>
          <form id="contact-form" className="contact-form entrance-card" method="post" action="/api/contact" onSubmit={send} onInput={updateField} noValidate aria-labelledby="contact-form-heading">
            <header className="contact-form-heading">
              <h3 id="contact-form-heading">Send a message</h3>
              <p>Include an email address where I can reach you.</p>
            </header>
            <div className="contact-form-row">
              <div className="contact-field">
                <label htmlFor="contact-name">Name</label>
                <input id="contact-name" type="text" name="name" autoComplete="name" placeholder="Your name" required maxLength={maxLengths.name} readOnly={sending}
                  aria-invalid={Boolean(errors.name) || undefined} aria-describedby={errors.name ? 'contact-name-error' : undefined} />
                {errors.name && <p id="contact-name-error" className="contact-field-error">{errors.name}</p>}
              </div>
              <div className="contact-field">
                <label htmlFor="contact-email">Email</label>
                <input id="contact-email" type="email" name="email" autoComplete="email" placeholder="you@example.com" required maxLength={maxLengths.email} readOnly={sending}
                  aria-invalid={Boolean(errors.email) || undefined} aria-describedby={errors.email ? 'contact-email-error' : undefined} />
                {errors.email && <p id="contact-email-error" className="contact-field-error">{errors.email}</p>}
              </div>
            </div>
            <div className="contact-field">
              <label htmlFor="contact-message">Message</label>
              <textarea id="contact-message" name="message" rows={5} placeholder="What would you like to discuss?" required minLength={messageMin} maxLength={maxLengths.message} readOnly={sending}
                aria-invalid={Boolean(errors.message) || undefined} aria-describedby="contact-message-help" />
              <div className="contact-field-meta">
                <p id="contact-message-help" className={errors.message ? 'contact-field-error' : undefined}>{errors.message || `At least ${messageMin} characters`}</p>
                <span aria-hidden="true" data-at-limit={messageLength >= maxLengths.message}>{messageLength.toLocaleString('en')} / {maxLengths.message.toLocaleString('en')}</span>
              </div>
            </div>
            <label className="contact-trap" aria-hidden="true">Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
            <p className="contact-status" data-kind={state.kind} role="status" aria-atomic="true">{state.text}</p>
            <div className="contact-form-actions">
              <button type="submit" className="showcase-button contact-submit" disabled={sending} aria-busy={sending}>
                {sending ? 'Sending…' : 'Send message'} <span className={sending ? 'contact-submit-spinner' : undefined} aria-hidden="true">{sending ? '' : '↗'}</span>
              </button>
              <button type="button" className="inline-link contact-draft" disabled={sending} onClick={openDraft}>Open email draft</button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
