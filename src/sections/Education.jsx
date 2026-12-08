import React from 'react';
import { education } from '../constants/education';
import './Education.css';

export default function Education() {
  return (
    <article id="education" className="portfolio-anchor credentials-list" aria-labelledby="education-heading">
      <h3 id="education-heading">Education</h3>
      <ol className="education-path entrance-card" aria-label="Education history">
        {education.map((entry) => (
          <li className="education-entry" key={entry.id}>
            <div className="education-entry-content">
              <div className="education-entry-meta">
                <p className="education-period">{entry.duration}</p>
                <p className="education-grade">{entry.grade}</p>
              </div>
              <h4>{entry.degree}</h4>
              <p>{entry.institution} <span aria-hidden="true">·</span> {entry.location}</p>
              <details>
                <summary>Academic details</summary>
                <p>{entry.description}</p>
                <ul>{entry.achievements.map((item) => <li key={item}>{item}</li>)}</ul>
              </details>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
