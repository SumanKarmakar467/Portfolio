import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

const DEGREES_PER_SECOND = 22;
const wrap = (angle) => ((angle + 180) % 360 + 360) % 360 - 180;

export default function ProjectCarousel({ projects, renderProject, paused }) {
  const viewport = useRef(null);
  const cards = useRef([]);
  const rotation = useRef(0);
  const currentProject = useRef(0);
  const swipeStart = useRef(null);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [target, setTarget] = useState(null);
  const step = 360 / projects.length;
  const canRotate = projects.length > 1;

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(viewport.current);
    return () => {
      media.removeEventListener('change', update);
      observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    function paint(angle) {
      rotation.current = angle;
      const nearest = ((Math.round(angle / step) % projects.length) + projects.length) % projects.length;
      cards.current.slice(0, projects.length).forEach((card, index) => {
        if (!card) return;
        const offset = wrap(index * step - angle);
        const depth = Math.cos(offset * Math.PI / 180);
        card.style.setProperty('--project-turn', `${offset.toFixed(3)}deg`);
        card.style.setProperty('--project-depth', depth.toFixed(3));
        card.style.zIndex = String(Math.round(depth * 100));
        card.hidden = Math.abs(offset) > 104 && index !== nearest;
      });
      if (nearest !== currentProject.current) {
        currentProject.current = nearest;
        setActive(nearest);
      }
    }

    paint(rotation.current);
    const advancing = canRotate && playing && visible && !hovered && !focused && !touching && !paused && !reducedMotion;
    if (target === null && !advancing) return undefined;
    if (target !== null && (reducedMotion || paused)) {
      paint(target);
      setTarget(null);
      return undefined;
    }

    const startAngle = rotation.current;
    let startTime;
    let lastTime;
    let frame;
    const animate = (time) => {
      startTime ??= time;
      if (target !== null) {
        const progress = Math.min((time - startTime) / 560, 1);
        paint(startAngle + (target - startAngle) * (1 - (1 - progress) ** 3));
        if (progress === 1) {
          setTarget(null);
          return;
        }
      } else if (lastTime !== undefined) {
        paint((rotation.current + Math.min(time - lastTime, 50) * DEGREES_PER_SECOND / 1000) % 360);
      }
      lastTime = time;
      frame = requestAnimationFrame(animate);
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [canRotate, focused, hovered, paused, playing, projects.length, reducedMotion, step, target, touching, visible]);

  const turn = (direction) => setTarget((current) => (Math.round((current ?? rotation.current) / step) + direction) * step);

  const startSwipe = (event) => {
    if (!canRotate || event.touches.length !== 1) return;
    const { clientX, clientY } = event.touches[0];
    swipeStart.current = { x: clientX, y: clientY };
    setTouching(true);
  };

  const clearSwipe = () => {
    swipeStart.current = null;
    setTouching(false);
  };

  const finishSwipe = (event) => {
    const start = swipeStart.current;
    clearSwipe();
    if (!start || event.touches.length) return;
    const { clientX, clientY } = event.changedTouches[0];
    const offset = clientX - start.x;
    if (Math.abs(offset) < 45 || Math.abs(offset) <= Math.abs(clientY - start.y)) return;
    event.preventDefault();
    turn(offset < 0 ? 1 : -1);
  };

  return (
    <div className="project-carousel" role="region" aria-roledescription="carousel" aria-label="Selected projects">
      <div
        className="project-carousel-stage"
        ref={viewport}
        onPointerOver={(event) => {
          if (event.pointerType === 'mouse') setHovered(Boolean(event.target.closest('.project-spin-card')));
        }}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
        onTouchStart={startSwipe}
        onTouchEnd={finishSwipe}
        onTouchCancel={clearSwipe}
      >
        {projects.map((project, index) => (
          <div className="project-carousel-position" key={project.slug} ref={(node) => { cards.current[index] = node; }}>
            {renderProject(project, index === active)}
          </div>
        ))}
      </div>

      {canRotate && (
        <div className="project-carousel-controls">
          <button type="button" className="showcase-button" onClick={() => turn(-1)} aria-label="Previous project">&#8592;</button>
          <span className="project-carousel-count" aria-label={`Project ${active + 1} of ${projects.length}`}>
            {String(active + 1).padStart(2, '0')} <span>/</span> {String(projects.length).padStart(2, '0')}
          </span>
          <button type="button" className="showcase-button" onClick={() => turn(1)} aria-label="Next project">&#8594;</button>
          {!reducedMotion && !paused && (
            <button type="button" className="project-carousel-play" onClick={() => setPlaying((value) => !value)}>
              {playing ? 'Pause spin' : 'Play spin'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
