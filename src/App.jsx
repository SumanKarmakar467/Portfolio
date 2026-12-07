import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import ScrollProgress from './components/ScrollProgress';
import BackToTop from './components/BackToTop';
import AssistantLauncher from './components/AssistantLauncher';
import useVisitNotifier from './hooks/useVisitNotifier';
import Hero from './sections/Hero';
import About from './sections/About';
import Experience from './sections/Experience';
import Projects from './sections/Projects';
import TechStack from './sections/TechStack';
import GitHubStats from './sections/GitHubStats';
import LeetCodeStats from './sections/LeetCodeStats';
import Education from './sections/Education';
import Certifications from './sections/Certifications';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import SectionHeading from './components/SectionHeading';
import { projects } from './constants/projects';
import { techStack } from './constants/techStack';
import { certifications } from './constants/certifications';
import './Showcase.css';

export default function App() {
  const [projectSearch, setProjectSearch] = useState(null);
  const [motionPaused, setMotionPaused] = useState(false);
  useVisitNotifier();

  useEffect(() => {
    const fragment = window.location.hash.slice(1);
    document.getElementById(fragment)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const searchProjects = (query, technology = true) => {
    setProjectSearch({ query, technology });
    if (window.location.hash === '#projects') document.getElementById('projects')?.scrollIntoView();
    else window.location.hash = 'projects';
  };

  return (
    <div className={`portfolio-shell${motionPaused ? ' motion-paused' : ''}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="lunar-backdrop" aria-hidden="true" />
      <Navbar />
      <ScrollProgress />

      <main id="main-content" tabIndex={-1}>
        <Hero motionPaused={motionPaused} onToggleMotion={() => setMotionPaused((paused) => !paused)} />
        <section className="highlights" aria-labelledby="highlights-heading">
          <div className="container highlights-inner">
            <h2 id="highlights-heading">Engineering<br />highlights</h2>
            <a href="#projects"><strong>{projects.length}</strong> Selected projects</a>
            <a href="#techstack"><strong>{Object.values(techStack).flat().length}</strong> Technologies</a>
            <a href="#certifications"><strong>{certifications.length}</strong> Credentials</a>
          </div>
        </section>
        <About />
        <Projects projectSearch={projectSearch} />
        <Experience />
        <TechStack onProjectSearch={searchProjects} />
        <section id="activity" className="portfolio-anchor showcase-section" aria-labelledby="activity-heading">
          <div className="container">
            <SectionHeading id="activity-heading" label="// Engineering activity" title="Beyond the projects." />
            <div className="engineering-grid">
              <GitHubStats motionPaused={motionPaused} />
              <LeetCodeStats motionPaused={motionPaused} />
            </div>
          </div>
        </section>
        <section className="showcase-section" aria-labelledby="credentials-heading">
          <div className="container">
            <SectionHeading id="credentials-heading" label="// Education and credentials" title="What I’ve studied." />
            <div className="credentials-grid">
              <Education />
              <Certifications />
            </div>
          </div>
        </section>
        <Contact />
      </main>
      <Footer />
      <AssistantLauncher />
      <BackToTop />
    </div>
  );
}
