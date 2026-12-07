import React, { useState } from 'react';
import { techStack } from '../constants/techStack';
import SectionHeading from '../components/SectionHeading';
import useIntersectionObserver from '../hooks/useIntersectionObserver';
import './TechStack.css';

const CATEGORY_CONFIG = [
  { id: 'frontend', label: 'Frontend', sources: ['frontend'] },
  { id: 'backend', label: 'Backend', sources: ['backend'] },
  { id: 'databaseTools', label: 'Database & Cloud', sources: ['database'] },
  { id: 'tools', label: 'Developer Tools', sources: ['tools'] },
  { id: 'ai', label: 'AI Toolkit', sources: ['ai'] },
];

const ICON_CONFIG = {
  HTML: { slug: 'html5', color: 'E34F26' },
  CSS: { slug: 'css', color: '663399' },
  JavaScript: { slug: 'javascript', color: 'F7DF1E' },
  React: { slug: 'react', color: '61DAFB' },
  'Tailwind CSS': { slug: 'tailwindcss', color: '06B6D4' },
  'Responsive Design': { custom: 'responsive', color: '38BDF8' },
  Java: { slug: 'openjdk', color: 'F89820' },
  'Spring Boot': { slug: 'springboot', color: '6DB33F' },
  'Node.js': { slug: 'nodedotjs', color: '5FA04E' },
  Express: { slug: 'express', color: '9CA3AF' },
  'REST APIs': { slug: 'postman', color: 'FF6C37' },
  MongoDB: { slug: 'mongodb', color: '47A248' },
  MySQL: { slug: 'mysql', color: '4479A1' },
  PostgreSQL: { slug: 'postgresql', color: '4169E1' },
  'AWS Basics': { custom: 'aws', color: 'FF9900' },
  ChatGPT: { custom: 'openai', color: '10A37F' },
  Blackbox: { custom: 'blackbox', color: 'FF3EA5' },
  Gemini: { slug: 'googlegemini', color: '8E75B2' },
  Codex: { custom: 'openai', color: '74AA9C' },
  'GitHub Copilot': { slug: 'githubcopilot', color: '9CA3AF' },
  Git: { slug: 'git', color: 'F05032' },
  GitHub: { slug: 'github', color: '9CA3AF' },
  Netlify: { slug: 'netlify', color: '00C7B7' },
  Vercel: { custom: 'vercel', color: '9CA3AF' },
};

function getSkillIcon(name) {
  return ICON_CONFIG[name] || null;
}

function getOfficialIconUrl(name) {
  const icon = ICON_CONFIG[name];
  if (!icon || icon.custom) return '';
  return `https://cdn.simpleicons.org/${icon.slug}/${icon.color}`;
}

function CustomSkillIcon({ type }) {
  if (type === 'aws') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.5 18.5H7a4.5 4.5 0 0 1-.6-8.96 5.6 5.6 0 0 1 10.86-2.05A4.25 4.25 0 0 1 17.5 18.5Z" />
        <path d="M6.2 21c3 1.1 8.6 1.35 11.6-.15" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <path d="M16.4 20.1 18 20.9l-.3-1.75" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    );
  }

  if (type === 'openai') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.8 14 8.4l5.6 1.8-4.4 3.9.9 5.9L12 16.9l-4.1 3.1.9-5.9-4.4-3.9L10 8.4Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  if (type === 'blackbox') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.2 20 7.6v8.8L12 20.8 4 16.4V7.6Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M4 7.6 12 12l8-4.4" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 12v8.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'vercel') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 3.5 21 20H3Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.2" y="5" width="12.5" height="9.2" rx="1.4" stroke="currentColor" strokeWidth="1.5" />
      <rect x="14.5" y="9.8" width="6.3" height="9.2" rx="1.4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 17h5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CategoryIcon({ categoryId }) {
  if (categoryId === 'mern') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 4.5 18.5 8.3v7.4L12 19.5l-6.5-3.8V8.3L12 4.5Z" />
        <path d="M5.5 8.3 12 12l6.5-3.7M12 12v7.5" />
      </svg>
    );
  }

  if (categoryId === 'all') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
      </svg>
    );
  }

  if (categoryId === 'frontend') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="4.5" width="17" height="12" rx="2.2" />
        <path d="M9 19.5h6" />
        <path d="M12 16.5v3" />
      </svg>
    );
  }

  if (categoryId === 'backend') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="3.5" y="4" width="17" height="6.5" rx="1.8" />
        <rect x="3.5" y="13.5" width="17" height="6.5" rx="1.8" />
        <path d="M7.5 7.2h.01" />
        <path d="M7.5 16.8h.01" />
        <path d="M11 7.2h2.2" />
        <path d="M11 16.8h2.2" />
      </svg>
    );
  }

  if (categoryId === 'databaseTools') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <ellipse cx="12" cy="5.5" rx="8.5" ry="3" />
        <path d="M3.5 5.5v6c0 1.6 3.8 3 8.5 3s8.5-1.4 8.5-3v-6" />
        <path d="M3.5 11.5v6c0 1.6 3.8 3 8.5 3s8.5-1.4 8.5-3v-6" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.5 14.4 8l5.8.8-4.2 4.1 1 5.8L12 15.9 7 18.7l1-5.8L3.8 8.8 9.6 8Z" />
    </svg>
  );
}

const categories = CATEGORY_CONFIG.map((category) => ({
  ...category,
  skills: category.sources.flatMap((source) => techStack[source] ?? []),
}));
const allSkills = categories.flatMap((category) => category.skills);

function SkillIcon({ name, icon }) {
  const [failed, setFailed] = useState(false);
  const url = getOfficialIconUrl(name);

  if (icon?.custom) return <CustomSkillIcon type={icon.custom} />;
  if (url && !failed) {
    return <img src={url} alt="" className="tech-skill-icon" loading="lazy" decoding="async" onError={() => setFailed(true)} />;
  }
  return <span className="tech-skill-initial">{name.slice(0, 2)}</span>;
}

function SkillSphere({ onPointerMove }) {
  return (
    <div className="tech-sphere" aria-hidden="true">
      <div className="tech-sphere-core" onPointerMove={onPointerMove} />
      <div className="tech-sphere-rotor">
        <div className="tech-sphere-seam tech-sphere-seam--first" />
        <div className="tech-sphere-seam tech-sphere-seam--second" />
        {allSkills.map((skill, index) => {
          const latitude = Math.asin(1 - 2 * (index + .5) / allSkills.length) * 180 / Math.PI;
          const icon = getSkillIcon(skill.name);
          return (
            <span
              className="tech-sphere-point"
              key={skill.name}
              style={{
                '--longitude': `${index * 137.51 % 360}deg`,
                '--latitude': `${-latitude}deg`,
                '--skill-color': icon ? `#${icon.color}` : 'var(--primary)',
              }}
            >
              <SkillIcon name={skill.name} icon={icon} />
            </span>
          );
        })}
      </div>
      <div className="tech-sphere-rim" />
    </div>
  );
}

export default function TechStack({ onProjectSearch }) {
  const [view, setView] = useState('orbit');
  const expanded = view !== 'orbit';
  const { ref, isIntersecting } = useIntersectionObserver({ threshold: 0, rootMargin: '0px' });

  return (
    <section className="section showcase-section tech-section" aria-labelledby="techstack-heading">
      <div className="container">
        <SectionHeading
          id="techstack-heading"
          title="Tech stack"
          description="Explore the technologies I use across the stack."
          action={
            <button
              type="button"
              className="showcase-button"
              aria-expanded={expanded}
              aria-controls="tech-groups"
              onClick={() => setView((current) => current === 'pinned' ? 'orbit' : 'pinned')}
            >
              {view === 'pinned' ? 'Show sphere' : 'Browse categories'}
              <span aria-hidden="true">{view === 'pinned' ? '↻' : '↓'}</span>
            </button>
          }
        />

        <div
          className={`tech-display${expanded ? ' is-expanded' : ''}${isIntersecting ? ' is-visible' : ''}`}
          ref={ref}
          onPointerLeave={() => setView((current) => current === 'preview' ? 'orbit' : current)}
          onFocusCapture={() => {
            if (view === 'preview') setView('pinned');
          }}
        >
          <SkillSphere onPointerMove={(event) => {
            if (event.pointerType === 'mouse') setView((current) => current === 'orbit' ? 'preview' : current);
          }} />
          <div id="tech-groups" className="tech-groups" aria-hidden={!expanded} inert={expanded ? undefined : ''}>
            {categories.map((category) => (
              <article className="tech-group" key={category.id}>
                <h3><span className="tech-category-icon"><CategoryIcon categoryId={category.id} /></span>{category.label}</h3>
                <ul className="tech-list">
                  {category.skills.map((skill) => {
                    const icon = getSkillIcon(skill.name);
                    return (
                      <li key={skill.name}>
                        <button
                          type="button"
                          className="tech-chip"
                          style={{ '--skill-color': icon ? `#${icon.color}` : 'var(--primary)' }}
                          aria-label={`Find projects using ${skill.name}`}
                          onClick={() => onProjectSearch(skill.name)}
                        >
                          <span className="tech-chip-icon" aria-hidden="true"><SkillIcon name={skill.name} icon={icon} /></span>
                          <span>{skill.name}</span>
                          <span className="tech-chip-arrow" aria-hidden="true">&#8599;</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
