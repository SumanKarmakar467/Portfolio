import React from 'react';
import { experience } from '../constants/experience';
import SectionHeading from '../components/SectionHeading';
import './Experience.css';

const joiningDate = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export default function Experience() {
  return (
    <section className="section showcase-section experience-section" aria-labelledby="experience-heading">
      <div className="container">
        <SectionHeading id="experience-heading" title="Experience" />
        <div className="experience-list">
          {experience.map((job) => (
            <article key={job.id} className={`experience-card entrance-card${job.current ? ' experience-card--current' : ''}`}>
              <div className="experience-identity">
                {job.current && <p className="experience-current"><span aria-hidden="true" /> Current role</p>}
                <h3>{job.company}</h3>
                <p className="experience-role">{job.role}</p>
                <p className="experience-meta">
                  {job.joined ? (
                    <>Joined <time dateTime={job.joined}>{joiningDate.format(new Date(`${job.joined}-01T00:00:00Z`))}</time></>
                  ) : job.duration}
                  <span aria-hidden="true">&middot;</span>{job.location}
                </p>
              </div>

              <ul className="experience-responsibilities" aria-label="Responsibilities">
                {job.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
