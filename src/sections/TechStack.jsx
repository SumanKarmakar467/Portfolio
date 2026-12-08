import React, { useState } from 'react';
import { techStack } from '../constants/techStack';
import SectionHeading from '../components/SectionHeading';
import TechnologyIcon from '../components/TechnologyIcon';
import useIntersectionObserver from '../hooks/useIntersectionObserver';
import './TechStack.css';

const names = (skills) => skills.map(({ name }) => name);
const languages = new Set(['JavaScript', 'Java']);
const deployment = new Set(['AWS Basics', 'Netlify', 'Vercel']);
const groups = [
  { label: 'Frontend', dark: '#99e9ff', light: '#12627b', icon: 'm8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16', skills: names(techStack.frontend).filter((name) => !languages.has(name)) },
  { label: 'Backend', dark: '#9ae8b7', light: '#1b6544', icon: 'M4 4h16v6H4zm0 10h16v6H4zm3-7h1m-1 10h1m3-10h6m-6 10h6', skills: names(techStack.backend).filter((name) => !languages.has(name)) },
  { label: 'Databases', dark: '#ffc980', light: '#80500e', icon: 'M20 5c0 2-3.6 3.5-8 3.5S4 7 4 5s3.6-3.5 8-3.5S20 3 20 5ZM4 5v14c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5V5M4 12c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5', skills: names(techStack.database).filter((name) => !deployment.has(name)) },
  { label: 'Cloud and deployment', dark: '#a6b7ff', light: '#364f9d', icon: 'M7 18H6a4 4 0 1 1 .5-8A6 6 0 0 1 18 9a4.5 4.5 0 1 1 .5 9H17M12 21v-9m-3 3 3-3 3 3', skills: [...names(techStack.database), ...names(techStack.tools)].filter((name) => deployment.has(name)) },
  { label: 'Programming languages', dark: '#f9e487', light: '#67561e', icon: 'M4 4h16v16H4zm8 5h4m-4 4h4m-4 4h4M8 9h.01M8 13h.01M8 17h.01', skills: [...languages] },
  { label: 'Developer tools', dark: '#ffa69a', light: '#9a3d33', icon: 'm14 6 4-4 4 4-4 4-4-4ZM2 18l4-4 4 4-4 4-4-4Zm4-4V8m0 10 12-12M3 5l3-3 3 3-3 3-3-3Z', skills: names(techStack.tools).filter((name) => !deployment.has(name)) },
  { label: 'AI toolkit', dark: '#e1aaff', light: '#753999', icon: 'm12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z', skills: names(techStack.ai) },
];
const technologyByName = new Map(Object.values(techStack).flat().map(({ name, icon }) => [name, icon]));
const orbitSkills = groups.flatMap(({ dark, light, skills }) => skills.map((name) => ({
  name, icon: technologyByName.get(name), dark, light,
})));
const separation = Math.PI * (3 - Math.sqrt(5));

function CategoryIcon({ path }) {
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
}

function TechOrbit({ onPointerEnter }) {
  return (
    <div className="toolkit-orbit" data-orbit-destination aria-hidden="true" onPointerEnter={onPointerEnter}>
      <div className="toolkit-globe-axis">
        <div className="toolkit-orbit-track">
          {orbitSkills.map(({ name, icon, dark, light }, index) => {
            const y = 1 - 2 * (index + .5) / orbitSkills.length;
            const ring = Math.sqrt(1 - y * y);
            const angle = index * separation;
            return (
              <span className="toolkit-orbit-point" key={name} title={name} style={{
                '--toolkit-x': (ring * Math.cos(angle)).toFixed(4),
                '--toolkit-y': y.toFixed(4),
                '--toolkit-z': (ring * Math.sin(angle)).toFixed(4),
                '--toolkit-color-dark': dark,
                '--toolkit-color-light': light,
              }}>
                <span className="toolkit-orbit-icon"><TechnologyIcon name={icon} branded /></span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function TechStack({ onProjectSearch }) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  const { ref, isIntersecting } = useIntersectionObserver({ rootMargin: '0px', threshold: 0 });
  const expanded = hovered || pinned || focused;

  const toggle = () => {
    setPinned(!expanded);
    setHovered(false);
  };

  return (
    <section id="techstack" className="portfolio-anchor showcase-section toolkit-section" aria-labelledby="techstack-heading">
      <div className="container">
        <SectionHeading id="techstack-heading" label="// Tech stack" title="The tools behind my work." description="Browse categories and select a technology to find related projects." />
        <button type="button" className="showcase-button toolkit-toggle" aria-expanded={expanded} aria-controls="toolkit-categories" onClick={toggle}>
          {expanded ? 'Show icons' : 'Browse technologies'} <span aria-hidden="true">{expanded ? '↺' : '↘'}</span>
        </button>
        <div
          className="toolkit-stage entrance-card"
          ref={ref}
          data-expanded={expanded}
          data-visible={isIntersecting}
          onPointerLeave={() => setHovered(false)}
        >
          <TechOrbit onPointerEnter={(event) => {
            if (event.pointerType !== 'mouse') return;
            setHovered(true);
          }} />
          <div
            id="toolkit-categories"
            className="toolkit-grid"
            aria-hidden={!expanded}
            onFocus={() => setFocused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
            }}
          >
            {groups.map(({ label, icon, dark, light, skills }, index) => (
              <article key={label} className="toolkit-panel" style={{ '--toolkit-color-dark': dark, '--toolkit-color-light': light, '--toolkit-delay': `${index * 28}ms` }}>
                <div className="toolkit-header"><span><CategoryIcon path={icon} /></span><h3>{label}</h3></div>
                <ul className="toolkit-list">
                  {skills.map((skill) => (
                    <li key={skill}>
                      <button className="toolkit-skill" type="button" tabIndex={expanded ? undefined : -1} aria-label={`Find projects using ${skill}`} onClick={() => onProjectSearch(skill)}>
                        <span className="toolkit-skill-icon" aria-hidden="true"><TechnologyIcon name={technologyByName.get(skill)} branded /></span>
                        {skill}
                      </button>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
