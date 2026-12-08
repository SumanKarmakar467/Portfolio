import React from 'react';
import './About.css';

export default function About() {
  return (
    <section id="about" className="portfolio-anchor showcase-section about-section" aria-labelledby="about-heading">
      <div className="container about-editorial">
        <div className="about-copy entrance-card">
          <h2 className="showcase-label" id="about-heading">// About me</h2>
          <p className="about-lede">I’m Suman Karmakar, a full-stack developer who enjoys working from the interface down to the database.</p>
          <p>I build responsive React interfaces, Node.js and Express APIs, and MongoDB-backed applications. I also work with Java.</p>
          <p>I care about clear component boundaries, readable code, and building projects that teach me something I can use on the next one.</p>
          <a href="#experience" className="inline-link">See my experience <span aria-hidden="true">↗</span></a>
        </div>
        <figure className="about-portrait">
          <div className="about-portrait-image" data-moon-destination>
            <img src="/profile/suman-portrait.jpg" alt="Portrait of Suman Karmakar" loading="lazy" decoding="async" width="960" height="1280" />
          </div>
          <figcaption>West Bengal, India</figcaption>
        </figure>
      </div>
    </section>
  );
}
