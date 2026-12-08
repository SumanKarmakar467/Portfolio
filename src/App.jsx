import React, { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import AuroraBackground from './components/AuroraBackground';
import ScrollProgress from './components/ScrollProgress';
import BackToTop from './components/BackToTop';
import AssistantLauncher from './components/AssistantLauncher';
import useVisitNotifier from './hooks/useVisitNotifier';
import Hero from './sections/Hero';
import MoonJourney, { MoonRelay } from './components/MoonJourney';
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
import './Showcase.css';

export default function App() {
  const [projectSearch, setProjectSearch] = useState(null);
  const [motionPaused, setMotionPaused] = useState(false);
  useVisitNotifier();

  useEffect(() => {
    try {
      setMotionPaused(window.localStorage.getItem('portfolio-motion-paused') === 'true');
    } catch {
      // The motion controls still work when storage is unavailable.
    }
  }, []);

  useEffect(() => {
    const fragment = window.location.hash.slice(1);
    document.getElementById(fragment)?.scrollIntoView({ behavior: 'instant' });

    if (typeof IntersectionObserver === 'undefined') return undefined;
    const reveal = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-revealed', '');
        reveal.unobserve(entry.target);
      }
    }, { threshold: .1 });
    document.querySelectorAll('.showcase-heading, .entrance-card').forEach((element) => reveal.observe(element));
    return () => reveal.disconnect();
  }, []);

  const searchProjects = (query, technology = true) => {
    setProjectSearch({ query, technology });
    if (window.location.hash === '#projects') document.getElementById('projects')?.scrollIntoView();
    else window.location.hash = 'projects';
  };

  const toggleMotion = () => {
    const paused = !motionPaused;
    setMotionPaused(paused);
    try {
      window.localStorage.setItem('portfolio-motion-paused', String(paused));
    } catch {
      // The choice still applies for the current page.
    }
  };

  return (
    <div className={`portfolio-shell${motionPaused ? ' motion-paused' : ''}`}>
      <AuroraBackground motionPaused={motionPaused} />
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <ScrollProgress />

      <main id="main-content" tabIndex={-1}>
        <div id="hero" className="intro-sections">
          <Hero motionPaused={motionPaused} />
          <About />
          <MoonJourney motionPaused={motionPaused} />
        </div>
        <Experience />
        <Projects projectSearch={projectSearch} motionPaused={motionPaused} />
        <section id="activity" className="portfolio-anchor showcase-section" aria-labelledby="activity-heading">
          <div className="container">
            <SectionHeading id="activity-heading" label="// Engineering activity" title="GitHub & LeetCode." />
            <div className="engineering-grid">
              <GitHubStats motionPaused={motionPaused} />
              <LeetCodeStats motionPaused={motionPaused} />
            </div>
          </div>
        </section>
        <TechStack onProjectSearch={searchProjects} />
        <section id="credentials" className="portfolio-anchor showcase-section" aria-labelledby="credentials-heading">
          <div className="container">
            <SectionHeading id="credentials-heading" label="// Education and credentials" title="What I’ve studied." />
            <div className="credentials-grid">
              <Education />
              <Certifications />
            </div>
          </div>
        </section>
        <Contact />
        <MoonRelay motionPaused={motionPaused} />
      </main>
      <Footer motionPaused={motionPaused} onToggleMotion={toggleMotion} />
      <AssistantLauncher />
      <BackToTop />
    </div>
  );
}
