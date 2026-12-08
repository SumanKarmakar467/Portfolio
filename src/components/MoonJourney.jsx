import React, { useEffect, useRef } from 'react';
import { LightPrism, moonImage } from './HeroBackground';

const clamp = (value) => Math.min(1, Math.max(0, value));
const lerp = (start, end, amount) => start + (end - start) * amount;
const ease = (progress) => progress * progress * (3 - 2 * progress);

function watchJourney(render, elements) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = null;

  const schedule = () => {
    if (frame !== null) return;
    frame = window.requestAnimationFrame(() => {
      frame = null;
      render(reduced.matches);
    });
  };
  const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
  elements.forEach((element) => resizeObserver?.observe(element));
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reduced.addEventListener('change', schedule);
  render(reduced.matches);

  return () => {
    if (frame !== null) window.cancelAnimationFrame(frame);
    resizeObserver?.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    reduced.removeEventListener('change', schedule);
  };
}

export default function MoonJourney({ motionPaused }) {
  const moonRef = useRef(null);

  useEffect(() => {
    if (motionPaused) return undefined;
    const moon = moonRef.current;
    const intro = moon.parentElement;
    const origin = intro.querySelector('[data-moon-origin]');
    const destination = intro.querySelector('[data-moon-destination]');

    const reset = () => {
      intro.removeAttribute('data-moon-travel');
      intro.style.removeProperty('--moon-reveal');
      intro.style.removeProperty('--moon-departure');
    };

    const render = (reduced) => {
      if (reduced) {
        reset();
        return;
      }

      const scene = intro.getBoundingClientRect();
      const to = destination.getBoundingClientRect();
      const height = window.innerHeight;
      const arrival = Math.max(80, height * .68 - to.height / 2);
      const progress = clamp((height * 1.04 - to.top) / (height * 1.04 - arrival));
      const departure = clamp(progress / .12);
      const reveal = clamp((progress - .74) / .26);

      intro.setAttribute('data-moon-travel', '');
      intro.style.setProperty('--moon-reveal', reveal);
      intro.style.setProperty('--moon-departure', departure);
      moon.style.opacity = departure * (1 - reveal);
      if (progress === 0 || progress === 1) return;

      const from = origin.getBoundingClientRect();
      const position = ease(progress);
      const size = lerp(from.width, to.width * 1.09, position);
      const lift = Math.min(74, height * .09) * Math.sin(Math.PI * position);
      const x = lerp(from.left + from.width / 2, to.left + to.width / 2, position) - scene.left - size / 2;
      const y = lerp(from.top + from.height / 2, to.top + to.height / 2, position) - scene.top - size / 2 - lift;
      moon.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${size / 640})`;
    };

    const stop = watchJourney(render, [intro, origin, destination]);

    return () => {
      stop();
      reset();
    };
  }, [motionPaused]);

  return <div ref={moonRef} className="intro-traveling-moon" aria-hidden="true"><img src={moonImage} alt="" width="640" height="640" /><LightPrism /></div>;
}

export function MoonRelay({ motionPaused }) {
  const moonRef = useRef(null);

  useEffect(() => {
    if (motionPaused) return undefined;
    const moon = moonRef.current;
    const portrait = document.querySelector('[data-moon-destination]');
    const globe = document.querySelector('[data-orbit-destination]');
    if (!portrait || !globe) return undefined;

    const reset = () => {
      moon.hidden = true;
      globe.style.removeProperty('--orbit-merge');
      globe.style.removeProperty('--orbit-flare');
    };

    const render = (reduced) => {
      if (reduced) {
        reset();
        return;
      }

      const { innerWidth: width, innerHeight: height } = window;
      const from = portrait.getBoundingClientRect();
      const to = globe.getBoundingClientRect();
      const sourceY = from.top + from.height / 2;
      const targetY = to.top + to.height / 2;
      const departure = clamp((height * .55 - sourceY) / (height * .45));
      const arrival = clamp((height * 1.15 - targetY) / (height * .57));
      if (!departure || arrival >= 1) {
        reset();
        return;
      }

      const narrow = width <= 680;
      const pull = ease(departure);
      const merge = ease(arrival);
      const railSize = narrow ? 46 : Math.min(104, width * .075);
      const railX = width - railSize / 2 - (narrow ? 12 : Math.max(14, width * .026));
      const railY = height * (narrow ? .22 : .24);
      const size = lerp(lerp(from.width * .88, railSize, pull), to.width * .64, merge);
      const x = lerp(lerp(from.left + from.width / 2, railX, pull), to.left + to.width / 2, merge);
      const y = lerp(lerp(sourceY, railY, pull), targetY, merge);
      const fadeIn = ease(clamp(departure / .47));
      const fadeOut = ease(clamp((arrival - .42) / .58));

      moon.hidden = false;
      moon.style.opacity = fadeIn * (1 - fadeOut) * (narrow ? .83 : 1);
      moon.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0) scale(${size / 180})`;
      globe.style.setProperty('--orbit-merge', arrival ? lerp(.27, 1, merge) : .27);
      globe.style.setProperty('--orbit-flare', Math.sin(Math.PI * merge).toFixed(3));
    };

    const stop = watchJourney(render, [portrait, globe, document.querySelector('main')]);
    return () => { stop(); reset(); };
  }, [motionPaused]);

  return <div ref={moonRef} className="moon-relay" aria-hidden="true" hidden><img src={moonImage} alt="" width="180" height="180" /><LightPrism /></div>;
}
