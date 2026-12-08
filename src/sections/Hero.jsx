import React, { useEffect, useRef } from 'react';
import HeroBackground from '../components/HeroBackground';
import { experience } from '../constants/experience';
import './Hero.css';

const currentRole = experience.find((job) => job.current);
const roles = ['Full-stack developer', 'Frontend developer', 'Backend developer', 'DSA & problem solving'];

export default function Hero({ motionPaused }) {
  const heroRef = useRef(null);

  useEffect(() => {
    if (motionPaused) return undefined;
    const hero = heroRef.current;
    if (typeof ResizeObserver === 'undefined') return undefined;
    const measure = () => hero.style.setProperty('--hero-height', `${hero.offsetHeight}px`);
    const observer = new ResizeObserver(measure);
    observer.observe(hero, { box: 'border-box' });
    measure();
    return () => observer.disconnect();
  }, [motionPaused]);

  const revealFocusedControl = (event) => {
    const hero = event.currentTarget;
    if (!event.target.matches(':focus-visible') || getComputedStyle(hero).position !== 'sticky') return;
    const controlBottom = event.target.getBoundingClientRect().bottom;
    if (controlBottom >= hero.nextElementSibling.getBoundingClientRect().top) {
      const controlOffset = controlBottom - hero.getBoundingClientRect().top;
      window.scrollTo({ top: Math.max(0, controlOffset - window.innerHeight + 12), behavior: 'instant' });
    }
  };

  return (
    <section ref={heroRef} className="portfolio-hero" aria-labelledby="hero-title" onFocus={revealFocusedControl}>
      <HeroBackground motionPaused={motionPaused} />
      <div className="container hero-layout">
        <div className="hero-intro">
          <p className="showcase-label hero-kicker">
            <span className="sr-only">Full-stack developer with frontend, backend, and data structures and algorithms experience</span>
            <span className="hero-role-scroller" aria-hidden="true">
              {roles.map((role, index) => <span key={role} style={{ '--role-delay': `${index * 3.6}s` }}>{role}</span>)}
            </span>
          </p>
          <h1 id="hero-title" aria-label="Suman Karmakar">Suman<span>Karmakar</span></h1>
          <p className="hero-summary">I build responsive web apps with React, Node.js APIs, and MongoDB.</p>
          <div className="hero-actions">
            <a href="#projects" className="showcase-button showcase-button--primary">Explore my work <span aria-hidden="true">↗</span></a>
            <div className="resume-control">
              <a className="showcase-button resume-download" href="/resume.pdf" download="Suman-Karmakar-Resume.pdf">
                Download résumé <span aria-hidden="true">↓</span>
              </a>
              <figure className="resume-preview">
                <figcaption>Résumé preview</figcaption>
                <img src="/resume-preview.jpg" alt="First page of Suman Karmakar’s résumé" width="660" height="934" decoding="async" />
              </figure>
            </div>
          </div>
          {currentRole && (
            <a className="hero-current-role" href="#experience">
              <span className="role-indicator" aria-hidden="true" />
              <span>{currentRole.role}<span className="hero-employer"> at {currentRole.company}</span></span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
      <div className="container hero-bottom">
        <a href="#about" className="inline-link"><span aria-hidden="true">↓</span> About me</a>
      </div>
    </section>
  );
}
