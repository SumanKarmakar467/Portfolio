import React from 'react';
import useIntersectionObserver from '../hooks/useIntersectionObserver';
import HeroRibbon from './HeroRibbon';
import './HeroBackground.css';

export const moonImage = '/lunar/full-moon.webp';

export function LightPrism() {
  return <span className="light-prism"><span /><span /><span /><span /></span>;
}

export default function HeroBackground({ motionPaused }) {
  const { ref, isIntersecting } = useIntersectionObserver({ threshold: 0, rootMargin: '0px' });
  return (
    <div ref={ref} className="hero-background" data-visible={isIntersecting} aria-hidden="true">
      <div className="hero-night-sky" />
      <HeroRibbon visible={isIntersecting} motionPaused={motionPaused} />
      <div className="hero-moon-slot" data-moon-origin>
        <div className="hero-lunar-orbit"><span /></div>
        <img src={moonImage} alt="" width="640" height="640" fetchpriority="high" />
        <LightPrism />
      </div>
      <div className="hero-clouds" />
    </div>
  );
}
