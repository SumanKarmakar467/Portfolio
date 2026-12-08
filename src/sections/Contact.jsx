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

function HandshakeScene() {
  const { ref, hasIntersected } = useIntersectionObserver({ threshold: .35, rootMargin: '0px' });
  const [take, setTake] = useState(0);

  const focusMessage = () => {
    requestAnimationFrame(() => document.getElementById('contact-form')?.focus({ preventScroll: true }));
  };

  return (
    <div className="contact-handshake">
      <div className="handshake-stage" ref={ref} role="img" aria-label="Two people shake hands">
        {hasIntersected && <div className="handshake-photos" key={take} aria-hidden="true">
          {[0, 1, 2, 3].map((frame) => <span key={frame} className={`handshake-frame handshake-frame--${frame}`} />)}
        </div>}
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
  const pending = useRef(false);

  const send = async (event) => {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    if (!fields.name.trim() || fields.message.trim().length < 10) {
      setState({ kind: 'error', text: 'Enter your name and a message of at least 10 characters.' });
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
      if (!response.ok || !result.accepted) {
        setState({ kind: 'error', text: result.error || 'Web delivery is unavailable. You can send an email draft instead.' });
        return;
      }
      form.reset();
      setState({ kind: 'success', text: 'Your message was accepted by the email service.' });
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
          <form id="contact-form" className="contact-form entrance-card" method="post" action="/api/contact" onSubmit={send} tabIndex={-1} aria-busy={state.kind === 'sending'}>
            <h3>Send a message</h3>
            <div className="contact-form-row">
              <label>Name<input type="text" name="name" autoComplete="name" required maxLength={100} /></label>
              <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
            </div>
            <label>Message<textarea name="message" rows={6} required minLength={10} maxLength={2000} /></label>
            <label className="contact-trap" aria-hidden="true">Website<input name="website" autoComplete="off" tabIndex={-1} /></label>
            <div className="contact-form-actions">
              <button type="submit" className="showcase-button showcase-button--primary" disabled={state.kind === 'sending'}>Send message <span aria-hidden="true">↗</span></button>
              <button type="button" className="inline-link" onClick={openDraft}>Open email draft</button>
            </div>
            <p className="contact-status" data-kind={state.kind} role="status">{state.text}</p>
          </form>
        </div>
      </div>
    </section>
  );
}
