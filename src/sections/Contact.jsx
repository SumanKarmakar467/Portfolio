import React, { useLayoutEffect, useState } from 'react';
import SectionHeading from '../components/SectionHeading';
import useIntersectionObserver from '../hooks/useIntersectionObserver';
import './Contact.css';

const EMAIL = 'karmakarsuman12138@gmail.com';
const contactLinks = [
  { label: 'Email', value: EMAIL, href: `mailto:${EMAIL}` },
  { label: 'LinkedIn', value: 'Suman Karmakar', href: 'https://www.linkedin.com/in/suman-karmakar-jerry/' },
  { label: 'GitHub', value: 'SumanKarmakar467', href: 'https://github.com/SumanKarmakar467/' },
];

function HandshakeScene() {
  const { ref, hasIntersected } = useIntersectionObserver({ threshold: .35, rootMargin: '0px' });
  const [take, setTake] = useState(0);
  const replay = () => setTake((current) => current + 1);
  const focusMessageForm = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const form = document.getElementById('contact-form');
    if (!form) return;

    event.preventDefault();
    if (window.location.hash !== '#contact-form') window.history.pushState(null, '', '#contact-form');
    form.scrollIntoView({ block: 'start' });
    form.focus({ preventScroll: true });
  };

  return (
    <a className="contact-handshake entrance-card" href="#contact-form" onClick={focusMessageForm} onPointerEnter={replay} onFocus={replay}>
      <div className="handshake-stage" ref={ref} aria-hidden="true">
        {hasIntersected && (
          <div className="handshake-photos" key={take}>
            {[0, 1, 2, 3].map((frame) => (
              <span key={frame} className={`handshake-frame handshake-frame--${frame}`} />
            ))}
          </div>
        )}
      </div>
      <span className="handshake-cta">Write a message <span aria-hidden="true">&#8595;</span></span>
    </a>
  );
}

export default function Contact() {
  useLayoutEffect(() => {
    if (window.location.hash === '#contact-form') document.getElementById('contact-form')?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const openDraft = (event) => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const subject = String(fields.get('subject')).replace(/[\r\n]+/g, ' ').trim();
    const message = String(fields.get('message')).trim();
    const name = String(fields.get('name')).trim();
    const email = String(fields.get('email')).trim();
    const body = [message, '', name, email].join('\n');
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section className="section showcase-section contact-section" aria-labelledby="contact-heading">
      <div className="container">
        <SectionHeading id="contact-heading" title="Let’s build something meaningful." description="Reach out about a project, collaboration, or opportunity." />
        <div className="contact-layout">
          <div className="contact-profile">
            <HandshakeScene />
            <ul className="contact-links" aria-label="Contact links">
              {contactLinks.map(({ label, value, href }) => (
                <li key={label}>
                  <a href={href} target={href.startsWith('https:') ? '_blank' : undefined} rel={href.startsWith('https:') ? 'noopener noreferrer' : undefined}>
                    <strong>{label}</strong><span>{value}</span><span className="contact-link-arrow" aria-hidden="true">&#8599;</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="contact-location">West Bengal, India</p>
          </div>

          <form id="contact-form" className="contact-form entrance-card" onSubmit={openDraft} tabIndex={-1} aria-describedby="contact-draft-note">
            <h3>Send a message</h3>
            <div className="contact-form-row">
              <label>Name<input type="text" name="name" autoComplete="name" required maxLength={100} /></label>
              <label>Email<input type="email" name="email" autoComplete="email" required maxLength={254} /></label>
            </div>
            <label>Subject<input type="text" name="subject" required maxLength={120} /></label>
            <label>Message<textarea name="message" rows={6} required maxLength={2000} /></label>
            <button type="submit" className="showcase-button showcase-button--primary">Open email draft <span aria-hidden="true">&#8599;</span></button>
            <p id="contact-draft-note">Opens your email app with the message ready to send.</p>
          </form>
        </div>
      </div>
    </section>
  );
}
