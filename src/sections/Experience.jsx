import React from 'react';
import { experience } from '../constants/experience';
import SectionHeading from '../components/SectionHeading';
import './Experience.css';

export default function Experience() {
  return (
    <section id="experience" className="portfolio-anchor showcase-section experience-section" aria-labelledby="experience-heading">
      <div className="container">
        <SectionHeading id="experience-heading" label="// Professional experience" title="Building software on a team." />
        <ol className="experience-timeline entrance-card" aria-label="Work history">
          {experience.map((job) => (
            <li key={job.id} className="experience-stop">
              <p className="experience-meta">{job.duration}<span>{job.location}</span></p>
              <span className="experience-marker" aria-hidden="true" />
              <article className="experience-entry">
                {job.current && <p className="experience-current"><i className="role-indicator" aria-hidden="true" /> Current role</p>}
                <h3>{job.role}</h3>
                <p className="experience-company">{job.company}</p>
                <ul aria-label="Responsibilities">
                  {job.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
