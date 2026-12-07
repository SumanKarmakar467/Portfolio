import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { experience } from '../constants/experience';
import './Hero.css';

const MoonSurface = lazy(() => import('../components/MoonSurface'));
const heroSkills = ['React', 'Node.js', 'Java', 'Spring Boot', 'MongoDB'];
const currentRole = experience.find((job) => job.current);
const stars = Array.from({ length: 118 }, (_, index) => ({
  x: (Math.sin((index + 1) * 237.38) * 5241 % 1 + 1) % 1 * 100,
  y: (Math.cos((index + 1) * 98.21) * 3265 % 1 + 1) % 1 * 100,
  opacity: .15 + (index % 6) * .10,
  size: index % 13 === 0 ? 2 : 1,
}));

export default function Hero({ motionPaused, onToggleMotion }) {
  const heroRef = useRef(null);
  const view = useRef({ x: 0, y: 0, scroll: 0 });
  const [liveMoon, setLiveMoon] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let inView = false;
    const sync = () => setLiveMoon(media.matches && inView);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      inView = true;
      sync();
      observer.disconnect();
    });
    observer.observe(heroRef.current);
    sync();
    media.addEventListener('change', sync);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', sync);
    };
  }, []);

  const magnet = (event) => {
    if (motionPaused || event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const button = event.currentTarget;
    const bounds = button.getBoundingClientRect();
    button.style.setProperty('--magnet-x', `${(event.clientX - bounds.left - bounds.width / 2) * .09}px`);
    button.style.setProperty('--magnet-y', `${(event.clientY - bounds.top - bounds.height / 2) * .14}px`);
  };

  const releaseMagnet = (event) => {
    event.currentTarget.style.removeProperty('--magnet-x');
    event.currentTarget.style.removeProperty('--magnet-y');
  };

  useEffect(() => {
    const hero = heroRef.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = window.matchMedia('(pointer: fine)');
    let frame = 0;

    const update = () => {
      frame = 0;
      if (motion.matches || motionPaused) return;
      const proportion = Math.min(window.scrollY / hero.offsetHeight, 1);
      view.current.scroll = proportion;
      hero.style.setProperty('--moon-scroll', `${-proportion * 120}px`);
      hero.style.setProperty('--copy-opacity', Math.max(.35, 1 - proportion * .9));
    };

    const scroll = () => {
      if (!frame && window.scrollY < hero.offsetHeight * 1.2) frame = window.requestAnimationFrame(update);
    };

    const move = (event) => {
      if (!pointer.matches || motion.matches || motionPaused) return;
      view.current.x = (event.clientX / window.innerWidth - .5) * 2;
      view.current.y = (.5 - event.clientY / hero.clientHeight) * 2;
      hero.style.setProperty('--moon-x', `${view.current.x * 12}px`);
      hero.style.setProperty('--moon-y', `${view.current.y * -8}px`);
    };

    const reset = () => {
      view.current.x = 0;
      view.current.y = 0;
      hero.style.setProperty('--moon-x', '0px');
      hero.style.setProperty('--moon-y', '0px');
    };
    const applyPreference = () => {
      if (motion.matches || motionPaused) {
        view.current.scroll = 0;
        hero.style.setProperty('--moon-scroll', '0px');
        hero.style.setProperty('--copy-opacity', 1);
        reset();
      } else update();
    };

    window.addEventListener('scroll', scroll, { passive: true });
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', reset);
    motion.addEventListener('change', applyPreference);
    applyPreference();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scroll);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
      motion.removeEventListener('change', applyPreference);
    };
  }, [motionPaused]);

  return (
    <section id="hero" className="portfolio-hero" ref={heroRef} aria-labelledby="hero-title">
      <div className="lunar-stars" aria-hidden="true">
        {stars.map(({ x, y, opacity, size }, index) => (
          <i key={index} style={{ left: `${x}%`, top: `${y}%`, opacity, width: size, height: size }} />
        ))}
      </div>
      <div className="lunar-sky" aria-hidden="true">
        <div className="lunar-position">
          <div className="lunar-rise">
            <img className="lunar-fallback" src="/lunar-fallback.jpg" alt="" width="900" height="900" decoding="async" fetchpriority="high" />
          </div>
        </div>
        <div className="lunar-fallback-terrain" />
        {liveMoon && <Suspense fallback={null}><MoonSurface paused={motionPaused} view={view} /></Suspense>}
      </div>

      <div className="container lunar-intro-wrap">
        <div className="lunar-intro">
          <p className="lunar-eyebrow">Full-stack software developer</p>
          <h1 id="hero-title"><span>Suman</span> <span>Karmakar</span></h1>
          <p className="lunar-summary">I build responsive web applications and the APIs and databases behind them.</p>
          <ul className="lunar-skills" aria-label="Core technologies">
            {heroSkills.map((skill) => <li key={skill}>{skill}</li>)}
          </ul>
          <div className="hero-actions">
            <a href="#projects" className="showcase-button showcase-button--primary lunar-magnetic" onPointerMove={magnet} onPointerLeave={releaseMagnet}>
              Explore my work <span aria-hidden="true">&#8595;</span>
            </a>
            <a className="showcase-button lunar-magnetic" href="/resume.pdf" download="Suman_Karmakar_Resume.pdf">
              Download résumé <span aria-hidden="true">&#8595;</span>
            </a>
          </div>
          {currentRole && (
            <a className="lunar-current-role" href="#experience">
              <span aria-hidden="true" /> {currentRole.role} at {currentRole.company} <span aria-hidden="true">&#8599;</span>
            </a>
          )}
        </div>
      </div>
      <div className="container lunar-hero-bottom">
        <a href="#projects" className="lunar-scroll"><span aria-hidden="true" /> Scroll to explore</a>
        <button type="button" className="lunar-motion-control" onClick={onToggleMotion}>
          {motionPaused ? 'Resume motion' : 'Pause motion'}
        </button>
      </div>
    </section>
  );
}
