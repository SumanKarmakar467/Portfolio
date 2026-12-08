import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { getProjectName as nameOf, projects } from '../constants/projects';
import SectionHeading from '../components/SectionHeading';
import useIntersectionObserver from '../hooks/useIntersectionObserver';
import './Projects.css';

const projectDetails = {
  1: { category: 'AI', problem: 'Tailor a workout plan to the person using it and keep exercise tracking in the same workflow.', features: ['Onboarding wizard', 'Personalized workout plans', 'Daily exercise, streak, and weekly progress tracking', 'Plan viewer and admin dashboard'], architecture: 'React interface, Node.js application backend, MongoDB data storage, and Claude integration for plan generation.' },
  2: { category: 'AI', problem: 'Make it easier to identify keyword gaps and understand how a résumé may be scored.', features: ['ATS scoring', 'Keyword gap checks', 'AI rewrite suggestions', 'Downloadable reports'], architecture: 'React frontend with a Node.js and Express REST API.' },
  3: { category: 'Web', problem: 'Bring LeetCode profile statistics and progress into a single view.', features: ['LeetCode profile data', 'Progress visualization', 'Responsive dashboard'], architecture: 'A JavaScript dashboard that fetches profile data through an API.' },
  4: { category: 'Web', features: ['Dish and category showcases', 'Responsive web sections'] },
  5: { category: 'Web', features: ['Menu and signature dish highlights', 'Contact section', 'Responsive layout'] },
};

const allProjects = projects
  .map((project) => ({ ...project, ...projectDetails[project.id] }))
  .sort((first, second) => Number(second.featured) - Number(first.featured));
const technologies = new Set(projects.flatMap((project) => project.technologies));

function ProjectImage({ project, lazy = true }) {
  const [failed, setFailed] = useState(false);
  if (!project.image || failed) return <span className="project-photo-fallback">Screenshot unavailable</span>;
  return (
    <img src={project.image} alt={`${nameOf(project)} application screenshot`}
      width="960" height="540" loading={lazy ? 'lazy' : 'eager'} decoding="async" onError={() => setFailed(true)} />
  );
}

function ProjectLinks({ project }) {
  return (
    <>
      {project.live && <a className="inline-link" href={project.live} target="_blank" rel="noopener noreferrer">Live demo <span aria-hidden="true">↗</span></a>}
      {project.github && <a className="inline-link" href={project.github} target="_blank" rel="noopener noreferrer">Source code <span aria-hidden="true">↗</span></a>}
    </>
  );
}

function Tags({ project }) {
  return <ul className="project-tags" aria-label="Technologies">{project.technologies.map((name) => <li key={name}>{name}</li>)}</ul>;
}

function galleryPosition(index, active, count) {
  const offset = (index - active + count) % count;
  if (offset === 0) return 'current';
  if (offset === 1) return 'next';
  if (offset === count - 1) return 'previous';
  return offset <= count / 2 ? 'after' : 'before';
}

function ProjectShowcase({ items, onOpen, motionPaused, dialogOpen }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const { ref, isIntersecting } = useIntersectionObserver({ threshold: .2, rootMargin: '0px' });
  const touchStart = useRef(null);
  const touchHandled = useRef(false);
  const focusActiveCard = useRef(false);
  const count = items.length;
  const rotating = count > 1 && !motionPaused && !dialogOpen && !reducedMotion && !hovered && !focused && !touching && isIntersecting;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  const step = useCallback((direction) => {
    setActive((current) => (current + direction + count) % count);
  }, [count]);

  useEffect(() => {
    if (!rotating) return undefined;
    const timer = window.setInterval(() => {
      if (!document.hidden) step(1);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [active, rotating, step]);

  useEffect(() => {
    if (!focusActiveCard.current) return;
    focusActiveCard.current = false;
    ref.current?.querySelector('[data-position="current"] .project-showcase-media')?.focus({ preventScroll: true });
  }, [active, ref]);

  const onArrow = (event) => {
    if (count < 2 || event.altKey || event.metaKey || event.ctrlKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    focusActiveCard.current = true;
    step(event.key === 'ArrowLeft' ? -1 : 1);
  };
  const beginTouch = (event) => {
    if (!event.isPrimary) return;
    touchHandled.current = false;
    if (event.pointerType !== 'touch') return;
    touchStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp };
    setTouching(true);
  };
  const activate = (index) => {
    if (index === active) onOpen(items[index]);
    else setActive(index);
  };
  const endTouch = (event, index) => {
    const start = touchStart.current;
    if (start?.id !== event.pointerId) return;
    touchStart.current = null;
    setTouching(false);
    if (event.type === 'pointercancel') return;

    const horizontal = event.clientX - start.x;
    const vertical = event.clientY - start.y;
    touchHandled.current = true;
    if (count > 1 && Math.abs(horizontal) >= 40 && Math.abs(horizontal) > Math.abs(vertical)) {
      step(horizontal > 0 ? -1 : 1);
    } else if (Math.hypot(horizontal, vertical) <= 12 && event.timeStamp - start.time < 550) {
      activate(index);
    }
  };

  return (
    <div className="project-showcase" ref={ref} role="region" aria-label="Project gallery" aria-roledescription="carousel"
      onPointerOver={(event) => {
        if (event.pointerType === 'mouse') {
          setHovered(Boolean(event.target.closest('.project-gallery-card, .project-gallery-controls, .project-showcase-details, .project-picker')));
        }
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      {count > 1 && (
        <div className="project-picker" role="group" aria-label="Choose a project">
          {items.map((item, index) => (
            <button key={item.id} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>{nameOf(item)}</button>
          ))}
        </div>
      )}
      <div className="project-gallery" data-single={count === 1}>
        <div className="project-gallery-track">
          {items.map((item, index) => {
            const position = galleryPosition(index, active, count);
            const current = position === 'current';
            const visible = current || position === 'previous' || position === 'next';
            const name = nameOf(item);

            return (
              <div className="project-gallery-card" key={item.id} data-position={position} aria-hidden={!visible || undefined}>
                <div className="project-card-image">
                  <button type="button" className="project-media project-showcase-media"
                    aria-label={current ? `Open ${name} case study` : `Show ${name}`}
                    aria-keyshortcuts={count > 1 && visible ? 'ArrowLeft ArrowRight' : undefined}
                    tabIndex={visible ? undefined : -1}
                    data-multiple={count > 1}
                    onKeyDown={onArrow} onPointerDown={beginTouch}
                    onPointerUp={(event) => endTouch(event, index)} onPointerCancel={(event) => endTouch(event, index)}
                    onClick={(event) => {
                      if (touchHandled.current && event.detail > 0) return;
                      activate(index);
                    }}>
                    <ProjectImage project={item} lazy={!isIntersecting} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {count > 1 && (
          <div className="project-gallery-controls">
            <button type="button" className="showcase-button" aria-label="Previous project" onClick={() => step(-1)}>←</button>
            <span aria-hidden="true">{active + 1} / {count}</span>
            <button type="button" className="showcase-button" aria-label="Next project" onClick={() => step(1)}>→</button>
          </div>
        )}
      </div>
      <div className="project-showcase-details" aria-live={rotating ? 'off' : 'polite'}>
        {items.map((item, index) => (
          <article className="project-copy" data-active={index === active} key={item.id}>
            {item.category && <p className="showcase-label project-category">{item.category}</p>}
            <h3>{nameOf(item)}</h3>
            <p>{item.description}</p>
            <Tags project={item} />
            <div className="project-links">
              <button className="showcase-button showcase-button--primary" type="button" onClick={() => onOpen(item)}>Case study <span aria-hidden="true">↗</span></button>
              <ProjectLinks project={item} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function ProjectModal({ project, onClose }) {
  const ref = useRef(null);
  const [preview, setPreview] = useState(false);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog className="project-dialog" ref={ref} aria-labelledby="project-dialog-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <div className="project-dialog-body">
        <button className="project-dialog-close showcase-button" type="button" onClick={onClose} aria-label="Close case study" autoFocus>×</button>
        <p className="showcase-label">Case study</p>
        <h2 id="project-dialog-title">{nameOf(project)}</h2>
        <Tags project={project} />
        <div className="project-media"><ProjectImage project={project} lazy={false} /></div>
        <div className="project-case-content">
          {project.problem && <section><h3>Problem</h3><p>{project.problem}</p></section>}
          <section><h3>Solution</h3><p>{project.description}</p></section>
          {project.architecture && <section><h3>Architecture</h3><p>{project.architecture}</p></section>}
          {project.features && <section><h3>Key features</h3><ul>{project.features.map((feature) => <li key={feature}>{feature}</li>)}</ul></section>}
        </div>
        <div className="project-links">
          <ProjectLinks project={project} />
          {project.live && <button type="button" className="showcase-button" aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? 'Hide preview' : 'Load interactive preview'}</button>}
        </div>
        {preview && (
          <div className="project-live-preview">
            <p>If the preview is unavailable, open the live demo directly.</p>
            <iframe title={`${nameOf(project)} live preview`} src={project.live} loading="lazy" referrerPolicy="no-referrer" />
          </div>
        )}
      </div>
    </dialog>
  );
}

export default function Projects({ projectSearch, motionPaused }) {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState(null);

  useEffect(() => {
    try {
      const savedQuery = localStorage.getItem('projectSearchQuery');
      if (savedQuery) {
        setFilter({ query: savedQuery, technology: false });
        localStorage.removeItem('projectSearchQuery');
      }
    } catch {
      // The search field also works with storage disabled.
    }
  }, []);

  useEffect(() => {
    if (projectSearch) setFilter(projectSearch);
  }, [projectSearch]);

  const filtered = useMemo(() => {
    if (!filter?.query.trim()) return allProjects;
    if (filter.technology && technologies.has(filter.query)) {
      return allProjects.filter((project) => project.technologies.includes(filter.query));
    }
    const term = filter.query.trim().toLowerCase();
    return allProjects.filter((project) => [nameOf(project), project.title, project.description, project.category, ...project.technologies]
      .some((value) => value?.toLowerCase().includes(term)));
  }, [filter]);

  return (
    <section id="projects" className="portfolio-anchor showcase-section projects-section" aria-labelledby="projects-heading">
      <div className="container">
        <SectionHeading id="projects-heading" label="// Selected work" title="Things I’ve built." />
        {filter?.query.trim() && (
          <div className="project-filter-summary">
            <p role="status">{filtered.length ? `Projects matching “${filter.query}”` : `No projects match “${filter.query}”.`}</p>
            <button type="button" className="inline-link" onClick={() => setFilter(null)}>Show all projects</button>
          </div>
        )}
        {filtered.length > 0 && (
          <ProjectShowcase key={filtered.map(({ id }) => id).join(',')} items={filtered} onOpen={setSelected} motionPaused={motionPaused} dialogOpen={Boolean(selected)} />
        )}
      </div>
      {selected && createPortal(<ProjectModal key={selected.id} project={selected} onClose={() => setSelected(null)} />, document.body)}
    </section>
  );
}
