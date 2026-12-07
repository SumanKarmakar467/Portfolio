import React from 'react';
import { education } from '../constants/education';
import './Education.css';

export default function Education() {
  return (
    <article id="education" className="portfolio-anchor credentials-list" aria-labelledby="education-heading">
      <h3 id="education-heading">Education</h3>
      <ul>
        {education.map((entry) => (
          <li className="education-entry" key={entry.id}>
            <p className="education-period">{entry.duration}</p>
            <h4>{entry.degree}</h4>
            <p>{entry.institution} <span aria-hidden="true">·</span> {entry.location}</p>
            <p>{entry.grade}</p>
            <details>
              <summary>Academic details</summary>
              <p>{entry.description}</p>
              <ul>{entry.achievements.map((item) => <li key={item}>{item}</li>)}</ul>
            </details>
          </li>
        ))}
      </ul>
    </article>
  );
}
