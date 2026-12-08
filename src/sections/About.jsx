import React from 'react';
import './About.css';

function tiltPortrait(event) {
  if (event.pointerType !== 'mouse') return;
  const portrait = event.currentTarget;
  const bounds = portrait.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - .5;
  const y = (event.clientY - bounds.top) / bounds.height - .5;
  portrait.style.setProperty('--portrait-x', `${x * 12}deg`);
  portrait.style.setProperty('--portrait-y', `${y * -12}deg`);
}

function resetPortrait(event) {
  event.currentTarget.style.removeProperty('--portrait-x');
  event.currentTarget.style.removeProperty('--portrait-y');
}

export default function About() {
  return (
    <section id="about" className="portfolio-anchor showcase-section about-section" aria-labelledby="about-heading">
      <div className="container about-editorial">
        <h2 className="showcase-label entrance-card" id="about-heading">// About me</h2>
        <div className="about-copy entrance-card">
          <p className="about-lede">I’m Suman Karmakar, a full-stack developer who enjoys working from the interface down to the database.</p>
          <p>I build responsive React interfaces, Node.js and Express APIs, and MongoDB-backed applications. I also work with Java.</p>
          <p>I care about clear component boundaries, readable code, and building projects that teach me something I can use on the next one.</p>
          <a href="#experience" className="inline-link">See my experience <span aria-hidden="true">↗</span></a>
        </div>
        <figure className="about-portrait entrance-card">
          <div className="about-portrait-stage" onPointerMove={tiltPortrait} onPointerLeave={resetPortrait}>
            <div className="about-portrait-image"><img src="/profile/suman-portrait.jpg" alt="Portrait of Suman Karmakar" loading="lazy" decoding="async" width="600" height="750" /></div>
          </div>
          <figcaption>West Bengal, India</figcaption>
        </figure>
      </div>
    </section>
  );
}
