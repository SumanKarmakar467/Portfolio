import React, { useEffect, useRef, useState } from 'react';
import './Navbar.css';

const links = [
  { label: 'Work', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef(null);

  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 28);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  const closeOnEscape = (event) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      toggleRef.current?.focus();
    }
  };

  return (
    <header className={`portfolio-nav${scrolled || open ? ' is-scrolled' : ''}`} onKeyDown={closeOnEscape}>
      <div className="container">
        <div className="portfolio-nav-row">
          <a href="#hero" className="portfolio-brand" onClick={() => setOpen(false)}>
            <i className="lunar-mark" aria-hidden="true" />
            <span>Suman Karmakar</span>
          </a>

          <nav className="portfolio-nav-desktop" aria-label="Main navigation">
            {links.map(({ label, href }) => <a key={href} href={href}>{label}</a>)}
          </nav>

          <div className="portfolio-nav-actions">
            <a className="lunar-resume" href="/resume.pdf" target="_blank" rel="noopener" aria-label="View résumé">
              Résumé <span aria-hidden="true">&#8599;</span>
            </a>
            <button
              ref={toggleRef}
              type="button"
              className="portfolio-menu-toggle"
              aria-label={open ? 'Close navigation' : 'Open navigation'}
              aria-expanded={open}
              aria-controls={open ? 'portfolio-mobile-nav' : undefined}
              onClick={() => setOpen((visible) => !visible)}
            >
              <span aria-hidden="true">{open ? '×' : '☰'}</span>
            </button>
          </div>
        </div>

        {open && (
          <nav id="portfolio-mobile-nav" className="portfolio-nav-mobile" aria-label="Main navigation">
            {[...links, { label: 'Skills', href: '#techstack' }].map(({ label, href }) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
