import React, { useEffect, useRef } from 'react';
import { paintNightSky, skyScenes } from './nightSky';
import './AuroraBackground.css';

const FRAME_INTERVAL = 1000 / 30;

function chartAt(anchors, readingLine, blendDistance) {
  const upcoming = anchors.findIndex(({ top }) => top > readingLine);
  if (upcoming < 1) {
    const { index } = anchors[upcoming === 0 ? 0 : anchors.length - 1];
    return { index, next: index, mix: 0 };
  }

  const next = anchors[upcoming];
  const amount = Math.max(0, 1 - (next.top - readingLine) / blendDistance);
  return { index: anchors[upcoming - 1].index, next: next.index, mix: amount * amount * (3 - 2 * amount) };
}

export default function AuroraBackground({ motionPaused }) {
  const canvasRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const root = document.documentElement;
    const shell = canvas.closest('.portfolio-shell');
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sections = skyScenes.flatMap(({ section }, index) => {
      const element = section === 'footer' ? shell.querySelector('footer') : document.getElementById(section);
      return element ? [{ element, index }] : [];
    });
    const about = document.getElementById('about');
    const target = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    let layout;
    let measure = true;
    let dirty = true;
    let frame = null;
    let lastDraw = null;

    function requestDraw() {
      if (frame === null && !document.hidden) frame = window.requestAnimationFrame(draw);
    }

    function readLayout() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;

      const density = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.round(width * density);
      const pixelHeight = Math.round(height * density);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);

      const scrollRange = Math.max(1, root.scrollHeight - height);
      const anchors = sections.map(({ element, index }) => {
        const top = element.getBoundingClientRect().top + window.scrollY;
        return { index, top: index === skyScenes.length - 1 ? Math.min(top, scrollRange + height * .47) : top };
      });
      const firstVisible = about ? about.getBoundingClientRect().top + window.scrollY : 0;
      layout = { width, height, anchors, firstVisible, scrollRange };
      measure = false;
    }

    function draw(now) {
      frame = null;
      if (measure) readLayout();
      if (!layout || document.hidden) return;

      const { width, height, anchors, firstVisible, scrollRange } = layout;
      const scroll = Math.max(0, window.scrollY);
      const animate = !motionPaused && !preference.matches && scroll + height > firstVisible;
      if (animate && !dirty && lastDraw !== null && now - lastDraw < FRAME_INTERVAL - 1) {
        requestDraw();
        return;
      }
      if (!animate && !dirty) {
        lastDraw = null;
        return;
      }

      if (animate) {
        if (lastDraw !== null) timeRef.current += Math.min(now - lastDraw, FRAME_INTERVAL * 2) / 1000;
        pointer.x += (target.x - pointer.x) * .1;
        pointer.y += (target.y - pointer.y) * .1;
      }

      const chart = anchors.length ? chartAt(anchors, scroll + height * .47, height * .36) : { index: 0, next: 0, mix: 0 };
      paintNightSky(context, {
        width, height, pointer, chart,
        time: timeRef.current,
        travel: Math.min(1, scroll / scrollRange) * 86,
        light: root.dataset.theme === 'light',
      });
      dirty = false;
      lastDraw = animate ? now : null;
      if (animate) requestDraw();
    }

    const refresh = () => {
      dirty = true;
      requestDraw();
    };
    const resize = () => {
      measure = true;
      refresh();
    };
    const onScroll = () => {
      if (!motionPaused && !preference.matches) requestDraw();
    };
    const onPointer = (event) => {
      if (event.pointerType !== 'mouse' || motionPaused || preference.matches || !layout) return;
      target.x = (event.clientX / layout.width - .5) * 13;
      target.y = (event.clientY / layout.height - .5) * 9;
    };
    const resetPointer = () => {
      target.x = 0;
      target.y = 0;
    };
    const onVisibility = () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      lastDraw = null;
      if (!document.hidden) refresh();
    };

    const sizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    sizeObserver?.observe(shell);
    sections.forEach(({ element }) => sizeObserver?.observe(element));
    const themeObserver = new MutationObserver(refresh);
    themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    root.addEventListener('pointerleave', resetPointer);
    document.addEventListener('visibilitychange', onVisibility);
    preference.addEventListener('change', refresh);
    requestDraw();

    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      sizeObserver?.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      root.removeEventListener('pointerleave', resetPointer);
      document.removeEventListener('visibilitychange', onVisibility);
      preference.removeEventListener('change', refresh);
    };
  }, [motionPaused]);

  return (
    <div className="aurora-bg" aria-hidden="true">
      <div className="aurora-band aurora-band--upper" />
      <div className="aurora-band aurora-band--lower" />
      <canvas ref={canvasRef} className="aurora-constellations" />
    </div>
  );
}
