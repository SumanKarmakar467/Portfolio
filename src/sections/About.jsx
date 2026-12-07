import React from 'react';
import SectionHeading from '../components/SectionHeading';
import profileImage from '../assets/7.jpeg';
import { projects } from '../constants/projects';
import { certifications } from '../constants/certifications';
import { techStack } from '../constants/techStack';
import './About.css';

const practices = [
  { title: 'Build across the stack', text: 'I work across responsive React interfaces, Node.js and Express APIs, and MongoDB. I also build with Java and Spring Boot.' },
  { title: 'Make it maintainable', text: 'I value clear component boundaries, readable code, and Git workflows that make collaboration simpler.' },
  { title: 'Learn by building', text: 'Projects give me a place to practice, test ideas, and make the next implementation better.' },
];

const stats = [
  { label: 'Showcased projects', value: projects.length, href: '#projects' },
  { label: 'Technologies', value: Object.values(techStack).flat().length, href: '#techstack' },
  { label: 'Certificates', value: certifications.length, href: '#certifications' },
];

export default function About() {
  return (
    <section className="section showcase-section about-section" aria-labelledby="about-heading">
      <div className="container">
        <SectionHeading id="about-heading" title="About me" />
        <div className="about-profile-grid">
          <figure className="about-portrait entrance-card">
            <div className="about-portrait-visual">
              <img src={profileImage} alt="Suman Karmakar" loading="lazy" decoding="async" />
              <span className="about-portrait-scan" aria-hidden="true" />
            </div>
            <figcaption>
              <strong>Suman Karmakar</strong>
              <span>Full-stack developer</span>
            </figcaption>
          </figure>

          <div className="about-profile-copy">
            <h3>From interface <span>to API.</span></h3>
            <p>I build web applications with a focus on clear interfaces and dependable backend behavior.</p>
            <div className="about-practices">
              {practices.map((item) => (
                <article className="about-practice entrance-card" key={item.title}>
                  <h4>{item.title}</h4>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
        <ul className="about-stats">
          {stats.map(({ label, value, href }) => (
            <li key={label} className="entrance-card">
              <a href={href}>
                <span>{label}</span><strong>{value}<span aria-hidden="true">&#8599;</span></strong>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
