import React, { useEffect, useRef } from 'react';
import { experience } from '../constants/experience';
import './Hero.css';

const currentRole = experience.find((job) => job.current);

export default function Hero({ motionPaused, onToggleMotion }) {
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
      <div className="hero-art" aria-hidden="true" />
      <div className="container hero-layout">
        <div className="hero-intro">
          <p className="showcase-label">Full-stack developer</p>
          <p className="hero-name">Suman Karmakar</p>
          <h1 id="hero-title">Building digital experiences <span>end to end.</span></h1>
          <p className="hero-summary">I build responsive interfaces, reliable APIs, and the databases behind them.</p>
          {currentRole && (
            <a className="hero-current-role" href="#experience">
              <span className="role-indicator" aria-hidden="true" />
              <span><strong>Current experience</strong>{currentRole.role} at {currentRole.company}</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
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
        </div>
      </div>
      <div className="container hero-bottom">
        <a href="#about" className="inline-link"><span aria-hidden="true">↓</span> Scroll to explore</a>
        <button type="button" className="hero-motion-control" onClick={onToggleMotion}>
          {motionPaused ? 'Resume motion' : 'Pause motion'}
        </button>
      </div>
    </section>
  );
}
