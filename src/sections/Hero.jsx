import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { experience } from '../constants/experience';
import './Hero.css';

const MoonSurface = lazy(() => import('../components/MoonSurface'));
const currentRole = experience.find((job) => job.current);

export default function Hero({ motionPaused, onToggleMotion }) {
  const heroRef = useRef(null);
  const view = useRef({ x: 0, y: 0, scroll: 0, started: null });
  const [liveMoon, setLiveMoon] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const hero = heroRef.current;
    if (view.current.started === null) view.current.started = performance.now();
    const preference = window.matchMedia('(min-width: 651px) and (prefers-reduced-motion: no-preference)');
    const capable = () => !navigator.connection?.saveData && !(navigator.deviceMemory < 4);
    let entered = false;
    const sync = () => setLiveMoon(entered && preference.matches && capable());
    const observer = new IntersectionObserver(([entry]) => {
      entered ||= entry.isIntersecting;
      setVisible(entry.isIntersecting);
      sync();
    });
    observer.observe(hero);
    preference.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      if (preference.matches || motionPaused) return;
      const scroll = Math.min(window.scrollY / hero.offsetHeight, 1);
      view.current.scroll = scroll;
      hero.style.setProperty('--moon-scroll', `${-scroll * 54}px`);
    };
    const onScroll = () => {
      if (!frame && window.scrollY < hero.offsetHeight * 1.15) frame = requestAnimationFrame(update);
    };
    const move = (event) => {
      if (event.pointerType !== 'mouse' || preference.matches || motionPaused) return;
      view.current.x = (event.clientX / window.innerWidth - .5) * 2;
      view.current.y = (.5 - event.clientY / hero.clientHeight) * 2;
      hero.style.setProperty('--moon-x', `${view.current.x * 8}px`);
      hero.style.setProperty('--moon-y', `${view.current.y * -6}px`);
    };
    const reset = () => {
      view.current.x = 0;
      view.current.y = 0;
      hero.style.removeProperty('--moon-x');
      hero.style.removeProperty('--moon-y');
    };
    const syncPreference = () => {
      if (motionPaused || preference.matches) {
        view.current.scroll = 0;
        hero.style.removeProperty('--moon-scroll');
        reset();
      } else update();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', reset);
    preference.addEventListener('change', syncPreference);
    syncPreference();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
      preference.removeEventListener('change', syncPreference);
    };
  }, [motionPaused]);

  return (
    <section id="hero" className={`portfolio-hero${visible ? '' : ' hero-offscreen'}`} ref={heroRef} aria-labelledby="hero-title">
      <div className="lunar-stars" aria-hidden="true" />
      <div className="lunar-sky" aria-hidden="true">
        <div className="lunar-position">
          <div className="lunar-rise">
            <picture>
              <source srcSet="/lunar-fallback.webp" type="image/webp" />
              <img className="lunar-fallback" src="/lunar-fallback.jpg" alt="" width="900" height="900" decoding="async" />
            </picture>
          </div>
        </div>
        <div className="lunar-fallback-terrain" />
        {liveMoon && <Suspense fallback={null}><MoonSurface paused={motionPaused} view={view} /></Suspense>}
      </div>

      <div className="container lunar-intro">
        <p className="lunar-eyebrow">// Full-stack developer</p>
        <p className="lunar-name">Suman Karmakar</p>
        <h1 id="hero-title">
          <span className="hero-line"><span>Building digital experiences</span></span>{' '}
          <span className="hero-line hero-accent"><span>end to end.</span></span>
        </h1>
        <p className="lunar-summary">I build responsive interfaces, reliable APIs, and the databases behind them.</p>
        <div className="hero-actions">
          <a href="#projects" className="showcase-button showcase-button--primary">Explore my work <span aria-hidden="true">↗</span></a>
          <a className="showcase-button" href="/resume.pdf" target="_blank" rel="noopener">View résumé <span aria-hidden="true">↗</span></a>
        </div>
        {currentRole && <a className="lunar-current-role" href="#experience"><span aria-hidden="true" />{currentRole.role} at {currentRole.company}</a>}
      </div>
      <div className="container lunar-hero-bottom">
        <a href="#highlights-heading" className="lunar-scroll"><span aria-hidden="true">↓</span> Scroll to explore</a>
        <button type="button" className="lunar-motion-control" onClick={onToggleMotion}>
          {motionPaused ? 'Resume motion' : 'Pause motion'}
        </button>
      </div>
    </section>
  );
}
