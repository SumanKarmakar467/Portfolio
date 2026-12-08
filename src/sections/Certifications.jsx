import React from 'react';
import { certifications } from '../constants/certifications';
import './Certifications.css';

function Certificate({ certificate }) {
  return (
    <div className="credential-row">
      <details className="credential">
        <summary><span><strong>{certificate.title}</strong><small>{certificate.issuer}</small></span><span aria-hidden="true">+</span></summary>
        <div className="credential-preview">
          <img src={certificate.image} alt={`${certificate.title} certificate from ${certificate.issuer}`} loading="lazy" decoding="async" width="640" height="450" />
          <a href={certificate.href} target="_blank" rel="noopener noreferrer" className="inline-link">Open full certificate <span aria-hidden="true">↗</span></a>
        </div>
      </details>
      <div className="credential-glimpse" aria-hidden="true">
        <img src={certificate.image} alt="" loading="lazy" decoding="async" width="640" height="450" />
      </div>
    </div>
  );
}

export default function Certifications() {
  return (
    <article id="certifications" className="portfolio-anchor credentials-list entrance-card" aria-labelledby="certifications-heading">
      <h3 id="certifications-heading">Certifications</h3>
      {certifications.map((certificate) => <Certificate key={certificate.id} certificate={certificate} />)}
    </article>
  );
}
