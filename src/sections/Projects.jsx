import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { projects } from '../constants/projects';
import SectionHeading from '../components/SectionHeading';
import './Projects.css';

const projectDetails = {
  1: { category: 'AI', problem: 'Tailor a workout plan to the person using it and keep exercise tracking in the same workflow.', features: ['Onboarding wizard', 'Personalized workout plans', 'Daily exercise, streak, and weekly progress tracking', 'Plan viewer and admin dashboard'], architecture: 'React interface, Node.js application backend, MongoDB data storage, and Claude integration for plan generation.' },
  2: { category: 'AI', problem: 'Make it easier to identify keyword gaps and understand how a résumé may be scored.', features: ['ATS scoring', 'Keyword gap checks', 'AI rewrite suggestions', 'Downloadable reports'], architecture: 'React frontend with a Spring Boot backend and MongoDB.' },
  3: { category: 'Web', problem: 'Bring LeetCode profile statistics and progress into a single view.', features: ['LeetCode profile data', 'Progress visualization', 'Responsive dashboard'], architecture: 'A JavaScript dashboard that fetches profile data through an API.' },
  4: { category: 'Web', features: ['Dish and category showcases', 'Responsive web sections'] },
  5: { category: 'Web', features: ['Menu and signature dish highlights', 'Contact section', 'Responsive layout'] },
};

const allProjects = projects.map((project, index) => ({ ...project, ...projectDetails[project.id], index: index + 1 }));
const technologies = [...new Set(projects.flatMap((project) => project.technologies))].sort();
const categories = ['All', ...new Set(allProjects.map((project) => project.category))];
const projectNames = { 3: 'LeetCode Metrics', 4: 'My Food Project', 5: 'BellaVista Restaurant' };
const nameOf = (project) => projectNames[project.id] ?? project.title;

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

export default function Projects({ projectSearch }) {
  const [selected, setSelected] = useState(null);
  const [category, setCategory] = useState('All');
  const [tech, setTech] = useState('All');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [featuredFirst, setFeaturedFirst] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    try {
      const savedQuery = localStorage.getItem('projectSearchQuery');
      if (savedQuery) {
        setQuery(savedQuery);
        localStorage.removeItem('projectSearchQuery');
      }
    } catch {
      // The search field also works with storage disabled.
    }
  }, []);

  useEffect(() => {
    if (!projectSearch) return;
    const byTechnology = projectSearch.technology && technologies.includes(projectSearch.query);
    setTech(byTechnology ? projectSearch.query : 'All');
    setQuery(byTechnology ? '' : projectSearch.query);
    setCategory('All');
    setFeaturedOnly(false);
  }, [projectSearch]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matches = allProjects.filter((project) =>
      (category === 'All' || project.category === category)
      && (tech === 'All' || project.technologies.includes(tech))
      && (!featuredOnly || project.featured)
      && [nameOf(project), project.title, project.description, project.category, ...project.technologies]
        .some((value) => value?.toLowerCase().includes(term)));
    return featuredFirst ? matches.sort((a, b) => Number(b.featured) - Number(a.featured)) : matches;
  }, [category, featuredFirst, featuredOnly, query, tech]);

  const isUnfiltered = !query.trim() && category === 'All' && tech === 'All' && !featuredOnly;
  const clearFilters = () => { setQuery(''); setTech('All'); setCategory('All'); setFeaturedOnly(false); };

  return (
    <section id="projects" className="portfolio-anchor showcase-section projects-section" aria-labelledby="projects-heading">
      <div className="container">
        <SectionHeading id="projects-heading" label="// Selected work" title="Things I’ve built."
          description="Full-stack applications, dashboards, and responsive sites."
          action={<a href="https://github.com/SumanKarmakar467/" target="_blank" rel="noopener noreferrer" className="inline-link">All projects on GitHub <span aria-hidden="true">↗</span></a>} />
        <div className="project-filters">
          <label className="project-filter-search">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 5 5" /></svg>
            <span className="sr-only">Search projects</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" />
          </label>
          <label><span className="sr-only">Project category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item} value={item}>{item === 'All' ? 'All categories' : item}</option>)}</select></label>
          <label><span className="sr-only">Project technology</span><select value={tech} onChange={(event) => setTech(event.target.value)}>{['All', ...technologies].map((item) => <option key={item} value={item}>{item === 'All' ? 'All technologies' : item}</option>)}</select></label>
          <button type="button" aria-pressed={featuredOnly} onClick={() => setFeaturedOnly(!featuredOnly)}>Featured only</button>
          <button type="button" aria-pressed={featuredFirst} onClick={() => setFeaturedFirst(!featuredFirst)}>Featured first</button>
          <output aria-live="polite">{filtered.length} {filtered.length === 1 ? 'project' : 'projects'}</output>
        </div>
        <div className="project-list">
          {filtered.map((project, index) => (
            <article key={project.id} className={`project-row entrance-card${isUnfiltered && index === 0 && project.featured ? ' project-featured' : ''}`}>
              <button type="button" className="project-media" aria-label={`Open ${nameOf(project)} case study`} onClick={() => setSelected(project)}>
                <ProjectImage project={project} />
                <span className="project-media-arrow" aria-hidden="true">↗</span>
              </button>
              <div className="project-copy">
                <p className="project-meta">{String(project.index).padStart(2, '0')} <span aria-hidden="true">/</span> {project.category}</p>
                <h3>{nameOf(project)}</h3>
                <p>{project.description}</p>
                <Tags project={project} />
                <div className="project-links">
                  <button className="inline-link project-case-link" type="button" onClick={() => setSelected(project)}>Case study <span aria-hidden="true">↗</span></button>
                  <ProjectLinks project={project} />
                </div>
              </div>
            </article>
          ))}
          {!filtered.length && <div className="project-empty"><p>No projects match your filters.</p><button type="button" className="showcase-button" onClick={clearFilters}>Clear filters</button></div>}
        </div>
      </div>
      {selected && createPortal(<ProjectModal key={selected.id} project={selected} onClose={() => setSelected(null)} />, document.body)}
    </section>
  );
}
