import React from 'react';
import { certifications } from '../constants/certifications';
import SectionHeading from '../components/SectionHeading';
import './Certifications.css';

export default function Certifications() {
  return (
    <section className="section showcase-section" aria-labelledby="certifications-heading">
      <div className="container">
        <SectionHeading id="certifications-heading" title="Certifications" />
        <div className="cert-gallery">
          {certifications.map((certificate) => (
            <article className="cert-card entrance-card" key={certificate.id}>
              <a href={certificate.href} target="_blank" rel="noopener noreferrer" aria-label={`Open certificate for ${certificate.title}`}>
                <div className="cert-thumb">
                  <img src={certificate.image} alt={`${certificate.title} certificate`} loading="lazy" decoding="async" />
                </div>
                <div className="cert-details">
                  <div>
                    <p className="cert-issuer">{certificate.issuer}</p>
                    <h3>{certificate.title}</h3>
                  </div>
                  <span className="cert-arrow" aria-hidden="true">&#8599;</span>
                </div>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
