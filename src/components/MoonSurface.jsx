import React, { useEffect, useRef, useState } from 'react';
import { createMoonScene } from './moonScene';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export default function MoonSurface({ paused, view }) {
  const canvasRef = useRef(null);
  const controller = useRef({ paused, refresh: null });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    controller.current.paused = paused;
    controller.current.refresh?.();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const state = controller.current;
    const gl = canvas.getContext('webgl', {
      alpha: true, premultipliedAlpha: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true,
    });
    if (!gl) return undefined;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let disposed = false;
    let frame = 0;
    let lastDraw = 0;
    let elapsed = 0;
    let x = 0;
    let y = 0;
    let scroll = 0;
    let scene = null;
    let maps;

    const paint = () => {
      if (!scene || !canvas.clientWidth || !canvas.clientHeight) return;
      const { clientWidth, clientHeight } = canvas;
      const density = Math.min(window.devicePixelRatio || 1, 1.25, 1250 / clientWidth, 810 / clientHeight);
      const width = Math.round(clientWidth * density);
      const height = Math.round(clientHeight * density);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const still = motion.matches || state.paused;
      const progress = still ? 1 : 1 - (1 - Math.min(elapsed / 2400, 1)) ** 3;
      scene.draw({ angle: -.07 + elapsed * .000021, progress, x, y, scroll });
    };

    const tick = (time) => {
      frame = window.requestAnimationFrame(tick);
      if (lastDraw && time - lastDraw < 39) return;
      elapsed += lastDraw ? Math.min(time - lastDraw, 100) : 0;
      x += (view.current.x - x) * .14;
      y += (view.current.y - y) * .14;
      scroll += (view.current.scroll - scroll) * .17;
      lastDraw = time;
      paint();
    };

    const refresh = () => {
      window.cancelAnimationFrame(frame);
      lastDraw = 0;
      if (scene && visible && !state.paused && !motion.matches && !document.hidden) {
        frame = window.requestAnimationFrame(tick);
      } else if (scene && (motion.matches || state.paused)) {
        if (state.paused) elapsed = Math.max(elapsed, 2400);
        x = 0;
        y = 0;
        scroll = 0;
        paint();
      }
    };

    const start = () => {
      if (!maps || gl.isContextLost() || disposed) return;
      elapsed = Math.max(elapsed, performance.now() - (view.current.started ?? performance.now()) - 400);
      scene = createMoonScene(gl, ...maps);
      if (scene) {
        paint();
        setReady(true);
        refresh();
      }
    };

    const lose = (event) => {
      event.preventDefault();
      scene = null;
      setReady(false);
      refresh();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(canvas);

    const resize = new ResizeObserver(paint);
    resize.observe(canvas);
    motion.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    canvas.addEventListener('webglcontextlost', lose);
    canvas.addEventListener('webglcontextrestored', start);
    state.refresh = refresh;

    Promise.all([
      loadImage('/lunar-surface.webp').catch(() => loadImage('/lunar-surface.jpg')),
      loadImage('/lunar-elevation.jpg').catch(() => null),
    ]).then((images) => { maps = images; start(); }).catch(() => {
      // The static image stays visible if the surface texture cannot load.
    });

    return () => {
      disposed = true;
      state.refresh = null;
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
      canvas.removeEventListener('webglcontextlost', lose);
      canvas.removeEventListener('webglcontextrestored', start);
      scene?.dispose();
    };
  }, [view]);

  return <canvas ref={canvasRef} className="lunar-canvas" data-ready={ready} aria-hidden="true" />;
}
