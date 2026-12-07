import { useEffect } from 'react';
import Lenis from 'lenis';

export default function useSmoothScroll(enabled) {
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!enabled) return undefined;

    let lenis;
    let frame;
    const stop = () => {
      if (!lenis) return;
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenis = undefined;
    };
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    const sync = () => {
      if (preference.matches) {
        stop();
      } else if (!lenis) {
        lenis = new Lenis({
          duration: 1.1,
          easing: (t) => 1 - Math.pow(1 - t, 4),
          smoothWheel: true,
          touchMultiplier: 1.4,
        });
        frame = requestAnimationFrame(raf);
      }
    };

    preference.addEventListener('change', sync);
    sync();
    return () => {
      preference.removeEventListener('change', sync);
      stop();
    };
  }, [enabled]);
}
