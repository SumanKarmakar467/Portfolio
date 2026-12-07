import React from 'react';
import { education } from '../constants/education';
import SectionHeading from '../components/SectionHeading';
import './Education.css';

const journey = [...education].reverse();

export default function Education() {
  return (
    <section className="section showcase-section education-section" aria-labelledby="education-heading">
      <div className="container">
        <SectionHeading id="education-heading" title="Education journey" />
        <ol className="education-path">
          {journey.map((edu, index) => (
            <li className="education-stop" key={edu.id}>
              <p className="education-period">{edu.duration}</p>
              <span className="education-node" aria-hidden="true" />
              <article className={`education-card entrance-card${index === journey.length - 1 ? ' education-card--featured' : ''}`}>
                <div className="education-card-heading">
                  <h3>{edu.degree}</h3>
                  <p className="education-grade">{edu.grade}</p>
                </div>
                <p className="education-institution">{edu.institution} <span aria-hidden="true">&middot;</span> {edu.location}</p>
                <p className="education-description">{edu.description}</p>
                {edu.achievements?.length > 0 && (
                  <ul className="education-achievements" aria-label="Highlights">
                    {edu.achievements.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                )}
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
