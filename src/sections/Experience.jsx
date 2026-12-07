import React from 'react';
import { experience } from '../constants/experience';
import SectionHeading from '../components/SectionHeading';
import './Experience.css';

export default function Experience() {
  return (
    <section id="experience" className="portfolio-anchor showcase-section" aria-labelledby="experience-heading">
      <div className="container">
        <SectionHeading id="experience-heading" label="// Professional journey" title="Experience." />
        <ol className="experience-timeline">
          {experience.map((job) => (
            <li key={job.id} className="experience-entry entrance-card">
              <div className="experience-meta">
                <p>{job.duration}</p><p>{job.location}</p>
                {job.current && <span className="experience-current"><i aria-hidden="true" />Current role</span>}
              </div>
              <div>
                <h3>{job.role}</h3>
                <p className="experience-company">{job.company}</p>
                <ul aria-label="Responsibilities">
                  {job.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
