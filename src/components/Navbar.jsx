import React, { useEffect, useRef, useState } from 'react';
import './Navbar.css';

const links = [
  ['Home', 'hero'], ['About', 'about'], ['Projects', 'projects'],
  ['Experience', 'experience'], ['Stack', 'techstack'], ['Contact', 'contact'],
];

export default function Navbar() {
  const [nav, setNav] = useState({ active: 'hero', scrolled: false });
  const menu = useRef(null);

  useEffect(() => {
    let frame = 0;
    const sections = links.map(([, id]) => [id, document.getElementById(id)]);
    const update = () => {
      frame = 0;
      const line = Math.min(window.innerHeight * .34, 205);
      let active = 'hero';
      for (const [id, section] of sections) {
        if (section?.getBoundingClientRect().top <= line) active = id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) active = 'contact';
      const scrolled = window.scrollY > 24;
      setNav((current) => current.active === active && current.scrolled === scrolled ? current : { active, scrolled });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const desktop = window.matchMedia('(min-width: 861px)');
    const closeOnDesktop = () => { if (desktop.matches) menu.current?.close(); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    desktop.addEventListener('change', closeOnDesktop);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, []);

  const renderLinks = (mobile = false) => links.map(([label, id]) => (
    <a key={id} href={`#${id}`} aria-current={nav.active === id ? 'location' : undefined} onClick={mobile ? () => menu.current.close() : undefined}>{label}</a>
  ));

  return (
    <header className={`portfolio-nav${nav.scrolled ? ' is-scrolled' : ''}`}>
      <div className="container portfolio-nav-row">
        <a href="#hero" className="portfolio-brand" aria-label="LUNAR home">
          <i className="lunar-mark" aria-hidden="true" /><span>LUNAR</span>
        </a>
        <nav className="portfolio-nav-desktop" aria-label="Main navigation">{renderLinks()}</nav>
        <div className="portfolio-nav-actions">
          <a className="lunar-resume" href="/resume.pdf" target="_blank" rel="noopener" aria-label="View résumé">Résumé <span aria-hidden="true">↗</span></a>
          <button type="button" className="portfolio-menu-toggle" aria-label="Open navigation" aria-haspopup="dialog" aria-controls="portfolio-mobile-nav" onClick={() => menu.current.showModal()}>
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg>
          </button>
        </div>
      </div>
      <dialog id="portfolio-mobile-nav" className="portfolio-nav-mobile" ref={menu} aria-label="Navigation menu">
        <header><span className="portfolio-brand"><i className="lunar-mark" aria-hidden="true" />LUNAR</span>
          <button type="button" className="portfolio-menu-toggle" aria-label="Close navigation" autoFocus onClick={() => menu.current.close()}>×</button>
        </header>
        <nav aria-label="Main navigation">{renderLinks(true)}</nav>
      </dialog>
    </header>
  );
}
