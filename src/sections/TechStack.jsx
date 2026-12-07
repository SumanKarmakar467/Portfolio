import React from 'react';
import { techStack } from '../constants/techStack';
import SectionHeading from '../components/SectionHeading';
import './TechStack.css';

const names = (skills) => skills.map(({ name }) => name);
const languages = new Set(['JavaScript', 'Java']);
const deployment = new Set(['AWS Basics', 'Netlify', 'Vercel']);
const groups = [
  ['Frontend', '</>', names(techStack.frontend).filter((name) => !languages.has(name))],
  ['Backend', '{ }', names(techStack.backend).filter((name) => !languages.has(name))],
  ['Databases', 'DB', names(techStack.database).filter((name) => !deployment.has(name))],
  ['Cloud and deployment', '↥', [...names(techStack.database), ...names(techStack.tools)].filter((name) => deployment.has(name))],
  ['Programming languages', 'ƒ', [...languages]],
  ['Developer tools', '⌘', names(techStack.tools).filter((name) => !deployment.has(name))],
  ['AI toolkit', '✧', names(techStack.ai)],
];

export default function TechStack({ onProjectSearch }) {
  return (
    <section id="techstack" className="portfolio-anchor showcase-section" aria-labelledby="techstack-heading">
      <div className="container">
        <SectionHeading id="techstack-heading" label="// Technical toolkit" title="The tools behind my work." description="Select a technology to find related projects." />
        <div className="toolkit-grid">
          {groups.map(([label, icon, skills]) => (
            <article key={label} className="toolkit-panel entrance-card">
              <div className="toolkit-header"><span aria-hidden="true">{icon}</span><h3>{label}</h3></div>
              <ul className="toolkit-list">
                {skills.map((skill) => <li key={skill}><button className="toolkit-skill" type="button" aria-label={`Find projects using ${skill}`} onClick={() => onProjectSearch(skill)}>{skill}</button></li>)}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
