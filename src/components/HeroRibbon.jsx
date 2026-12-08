import React, { useEffect, useRef } from 'react';

const TAU = Math.PI * 2;
const INTERVAL = 1000 / 30;
const PALETTES = {
  dark: ['#5268fd00', '#5668f98a', '#9bdfffc7', '#b0a2ffac', '#8474ff00'],
  light: ['#7156ff00', '#8969eaae', '#b249c2c9', '#227ed9ba', '#2583ce00'],
};

function paintRibbon(context, scene, time) {
  const { width, height, gradient, light } = scene;
  const strands = width < 540 ? 24 : 43;
  const segments = width < 540 ? 46 : 72;
  const phase = time * .28;

  const point = (progress, strand, layer) => {
    const angle = progress * TAU;
    const twist = Math.cos(angle * 1.07 + layer * 1.15 - phase * .62);
    const x = .025 + progress * .95 + strand * .105 * Math.sin(angle * .72 + layer * .45);
    const y = .65 - progress * .27 + layer * .105
      + Math.sin(angle * .88 + phase + layer * 1.25) * .17
      + Math.sin(angle * 1.6 + strand * 1.2 - phase * .48) * .06
      + strand * (.105 + progress * .07) * twist;
    return [x * width, y * height];
  };

  context.clearRect(0, 0, width, height);
  context.strokeStyle = gradient;
  for (let layer = 0; layer < 2; layer += 1) {
    const count = layer === 0 ? strands : Math.round(strands * .64);
    for (let index = 0; index < count; index += 1) {
      const strand = index / (count - 1) * 2 - 1;
      context.globalAlpha = (layer === 0 ? .88 : .48) * (1 - Math.abs(strand) * .47);
      context.lineWidth = index % 7 === 0 ? 1.5 : .68;
      context.beginPath();
      context.moveTo(...point(0, strand, layer));
      for (let step = 1; step <= segments; step += 1) context.lineTo(...point(step / segments, strand, layer));
      context.stroke();
    }
  }

  context.fillStyle = light ? '#5b3bba' : '#d8f4ff';
  for (let index = 0; index < 11; index += 1) {
    const progress = (index / 11 + time * (.035 + index % 3 * .009)) % 1;
    const [x, y] = point(progress, Math.sin(index * 12.9) * .9, index % 2);
    context.globalAlpha = Math.sin(progress * Math.PI) ** 2 * .85;
    context.beginPath();
    context.arc(x, y, index % 4 === 0 ? 2.1 : 1.25, 0, TAU);
    context.fill();
  }
  context.globalAlpha = 1;
}

export default function HeroRibbon({ visible, motionPaused }) {
  const canvasRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const root = document.documentElement;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scene;
    let frame = null;
    let last = null;

    function stop() {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      last = null;
    }

    function tick(now) {
      if (last === null || now - last >= INTERVAL - 1) {
        if (last !== null) timeRef.current += Math.min(now - last, 2 * INTERVAL) / 1000;
        paintRibbon(context, scene, timeRef.current);
        last = now;
      }
      frame = window.requestAnimationFrame(tick);
    }

    function sync() {
      if (!scene || !visible || motionPaused || preference.matches || document.hidden) stop();
      else if (frame === null) frame = window.requestAnimationFrame(tick);
    }

    function redraw() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      const light = root.dataset.theme === 'light';
      const gradient = context.createLinearGradient(0, 0, width, height * .16);
      const stops = [0, .24, .51, .76, 1];
      PALETTES[light ? 'light' : 'dark'].forEach((color, index) => gradient.addColorStop(stops[index], color));
      scene = { width, height, gradient, light };
      paintRibbon(context, scene, timeRef.current);
      sync();
    }

    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(redraw);
    const theme = new MutationObserver(redraw);
    resize?.observe(canvas);
    theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', redraw);
    document.addEventListener('visibilitychange', sync);
    preference.addEventListener('change', sync);
    redraw();

    return () => {
      stop();
      resize?.disconnect();
      theme.disconnect();
      window.removeEventListener('resize', redraw);
      document.removeEventListener('visibilitychange', sync);
      preference.removeEventListener('change', sync);
    };
  }, [visible, motionPaused]);

  return <canvas ref={canvasRef} className="hero-ribbon" />;
}
