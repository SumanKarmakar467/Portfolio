import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { projects as projectData } from '../constants/projects';
import SectionHeading from '../components/SectionHeading';
import ProjectCarousel from './ProjectCarousel';
import './Projects.css';

const CATEGORIES = ['All', 'Web', 'AI', 'Mobile', 'Realtime'];

function slugify(title) {
  return String(title || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function inferCategory(project) {
  const text = `${project.title} ${project.description} ${(project.technologies || []).join(' ')}`.toLowerCase();
  if (/\b(websockets?|socket|realtime|real-time|live)\b/.test(text)) return 'Realtime';
  if (/\b(react native|android|ios|mobile|flutter)\b/.test(text)) return 'Mobile';
  if (/\b(ai|ml|machine learning|ats|analysis)\b/.test(text)) return 'AI';
  return 'Web';
}

function ProjectImage({ project, className, lazy = false }) {
  const [failed, setFailed] = useState(false);
  if (!project.bgImage || failed) {
    return <span className={`project-photo-fallback ${className}`} aria-hidden="true" />;
  }
  return (
    <img
      className={className}
      src={project.bgImage}
      alt={`${project.title} preview`}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

const allProjects = projectData.map((project) => ({
  ...project,
  slug: project.slug || slugify(project.title),
  category: project.category || inferCategory(project),
  tech: project.tech || project.technologies || [],
  bgImage: project.bgImage || project.image,
  liveUrl: project.liveUrl || project.live || '',
}));

const ContentCard = ({ title, content }) => (
  <div className="rounded-2xl border border-border bg-surface/80 p-5">
    <p className="text-sm font-semibold text-text">{title}</p>
    <p className="mt-3 text-sm leading-relaxed text-muted">{content}</p>
  </div>
);

const BulletCard = ({ title, items }) => (
  <div className="rounded-2xl border border-border bg-surface/80 p-5">
    <p className="text-sm font-semibold text-text">{title}</p>
    <ul className="mt-3 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-sm text-muted">
          <span className="mt-2 h-2 w-2 rounded-full bg-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  </div>
);

function ProjectModal({ project, onClose }) {
  const [tab, setTab] = useState('overview');
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const dialogRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-labelledby="project-dialog-title"
      data-lenis-prevent
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="relative w-full p-4 sm:p-6 md:p-8">
        <button
          type="button"
          onClick={onClose}
          className="modal-close-btn"
          aria-label="Close project preview"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6 18 18M18 6 6 18" />
          </svg>
        </button>

        <div className="overflow-hidden rounded-2xl border border-border">
          <ProjectImage project={project} className="block h-60 w-full object-cover object-top sm:h-72" />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-primary">{project.category}</p>
            <h2 id="project-dialog-title" className="mt-2 text-2xl font-bold text-text sm:text-3xl">{project.title}</h2>

          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('overview')}
              aria-pressed={tab === 'overview'}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                tab === 'overview'
                  ? 'bg-primary text-white'
                  : 'border border-border text-muted hover:text-text'
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => { if (tab !== 'preview') setIframeLoaded(false); setTab('preview'); }}
              aria-pressed={tab === 'preview'}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                tab === 'preview'
                  ? 'bg-primary text-white'
                  : 'border border-border text-muted hover:text-text'
              }`}
            >
              Preview
            </button>
          </div>
        </div>

        {tab === 'overview' ? (
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="min-w-0 space-y-5">
              <ContentCard title="Overview" content={project.description} />
              {project.solution && <ContentCard title="Solution" content={project.solution} />}
              {project.points?.length > 0 && <BulletCard title="Key Contributions" items={project.points} />}
              {project.learnings?.length > 0 && <BulletCard title="What I Learned" items={project.learnings} />}
            </div>

            <div className="min-w-0 space-y-5">
              <div className="rounded-2xl border border-border bg-surface/80 p-5">
                <p className="text-sm font-semibold text-text">Tech Stack</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.tech.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-surface/80 p-5">
                <p className="text-sm font-semibold text-text">Actions</p>
                <div className="mt-4 grid gap-3">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted hover:border-primary hover:text-primary"
                  >
                    View GitHub Code
                  </a>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white"
                    >
                      Open Live Demo
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {project.previewVideo ? (
              <div className="overflow-hidden rounded-2xl border border-border bg-black">
                <video src={project.previewVideo} controls className="h-full w-full" />
              </div>
            ) : project.liveUrl ? (
              <div className="relative h-[56vh] overflow-hidden rounded-2xl border border-border bg-surface">
                {!iframeLoaded && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/90">
                    <div className="flex items-center gap-3 text-sm text-muted">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
                      Loading live preview...
                    </div>
                  </div>
                )}
                <iframe
                  src={project.liveUrl}
                  title={`${project.title} live preview`}
                  className="h-full w-full"
                  loading="lazy"
                  onLoad={() => setIframeLoaded(true)}
                />
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-surface/80 p-6 text-sm text-muted">
                Preview is not available for this project yet.
              </div>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}

export default function Projects({ projectSearch, motionPaused }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const [category, setCategory] = useState('All');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [recruiterMode, setRecruiterMode] = useState(false);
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
    setQuery(projectSearch.query);
    setCategory('All');
    setFeaturedOnly(false);
  }, [projectSearch]);

  const filteredProjects = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matches = allProjects.filter((project) => {
      const searchable = [project.title, project.description, project.category, project.role, project.impact, ...project.tech];
      return (category === 'All' || category === project.category)
        && (!featuredOnly || project.featured)
        && searchable.some((value) => typeof value === 'string' && value.toLowerCase().includes(term));
    });
    return recruiterMode ? matches.sort((a, b) => Number(b.featured) - Number(a.featured)) : matches;
  }, [category, featuredOnly, query, recruiterMode]);

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
    setFeaturedOnly(false);
  };

  return (
    <section className="section showcase-section projects-section" aria-labelledby="projects-heading">
      <div className="container">
        <SectionHeading
          id="projects-heading"
          label="Portfolio"
          title="Selected work"
          action={
            <a href="https://github.com/SumanKarmakar467/" target="_blank" rel="noopener noreferrer" className="showcase-button">
              All projects on GitHub <span aria-hidden="true">&#8599;</span>
            </a>
          }
        />

        <div className="project-filters">
          <label className="project-filter-search">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 5 5" />
            </svg>
            <span className="sr-only">Search projects</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects"
            />
          </label>
          <label className="project-filter-category">
            <span className="sr-only">Project category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {CATEGORIES.map((item) => <option key={item} value={item}>{item === 'All' ? 'All categories' : item}</option>)}
            </select>
          </label>
          <button type="button" aria-pressed={featuredOnly} onClick={() => setFeaturedOnly((value) => !value)}>
            Featured only
          </button>
          <button type="button" aria-pressed={recruiterMode} onClick={() => setRecruiterMode((value) => !value)}>
            Featured first
          </button>
        </div>

        {filteredProjects.length > 0 ? (
          <ProjectCarousel
            key={filteredProjects.map((project) => project.slug).join('|')}
            projects={filteredProjects}
            paused={motionPaused || Boolean(selectedProject)}
            renderProject={(project, active) => (
              <article className={`project-spin-card${active ? ' is-current' : ''}`}>
                <button
                  type="button"
                  className="project-spin-preview"
                  onClick={() => setSelectedProject(project)}
                  aria-label={`Open ${project.title} case study`}
                  tabIndex={active ? undefined : -1}
                >
                  <ProjectImage project={project} className="project-spin-image" lazy />
                  <span className="project-spin-arrow" aria-hidden="true">&#8599;</span>
                </button>

                <div className="project-spin-copy">
                  <p className="project-spin-meta">
                    <span>{String(allProjects.indexOf(project) + 1).padStart(2, '0')}</span>
                    {project.category}
                  </p>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <ul className="project-spin-tech" aria-label="Technologies">
                    {project.tech.map((technology) => <li key={technology}>{technology}</li>)}
                  </ul>
                  <div className="project-spin-links">
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" tabIndex={active ? undefined : -1}>Live demo <span aria-hidden="true">&#8599;</span></a>
                    )}
                    {project.github && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" tabIndex={active ? undefined : -1}>Source code <span aria-hidden="true">&#8599;</span></a>
                    )}
                  </div>
                </div>
              </article>
            )}
          />
        ) : (
          <div className="project-empty">
            <p role="status">No projects match your filters.</p>
            <button type="button" className="project-action" onClick={clearFilters}>Clear filters</button>
          </div>
        )}
      </div>

      {selectedProject && createPortal(
        <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />,
        document.body,
      )}
    </section>
  );
}
