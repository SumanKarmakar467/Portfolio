import React, { lazy, Suspense, useLayoutEffect, useState } from 'react';
import Navbar from './components/Navbar';
import ScrollProgress from './components/ScrollProgress';
import BackToTop from './components/BackToTop';
import useVisitNotifier from './hooks/useVisitNotifier';
import useSmoothScroll from './hooks/useSmoothScroll';
import useIntersectionObserver from './hooks/useIntersectionObserver';
import Hero from './sections/Hero';
import './Showcase.css';

const VoiceAssistant = lazy(() => import('./components/VoiceAssistant'));
const About = lazy(() => import('./sections/About'));
const Experience = lazy(() => import('./sections/Experience'));
const Projects = lazy(() => import('./sections/Projects'));
const TechStack = lazy(() => import('./sections/TechStack'));
const GitHubStats = lazy(() => import('./sections/GitHubStats'));
const LeetCodeStats = lazy(() => import('./sections/LeetCodeStats'));
const Education = lazy(() => import('./sections/Education'));
const Certifications = lazy(() => import('./sections/Certifications'));
const Contact = lazy(() => import('./sections/Contact'));
const Footer = lazy(() => import('./sections/Footer'));

function DeferredSection({ id, label, children }) {
  const { ref, hasIntersected } = useIntersectionObserver({
    threshold: 0,
    rootMargin: '120px 0px 400px',
  });
  const placeholder = <div className="portfolio-section-placeholder" aria-hidden="true" />;

  return (
    <div id={id} ref={ref} className="portfolio-anchor">
      {hasIntersected ? (
        <Suspense fallback={
          <div className="portfolio-section-placeholder portfolio-section-loading" role="status">
            Loading {label}…
          </div>
        }>
          {children}
        </Suspense>
      ) : placeholder}
    </div>
  );
}

export default function App() {
  const [projectSearch, setProjectSearch] = useState(null);
  const [motionPaused, setMotionPaused] = useState(false);
  useVisitNotifier();
  useSmoothScroll(!motionPaused);

  useLayoutEffect(() => {
    const scrollToFragment = () => {
      const fragment = window.location.hash.slice(1);
      const target = document.getElementById(fragment)
        ?? (fragment === 'contact-form' ? document.getElementById('contact') : null);
      target?.scrollIntoView({ behavior: 'instant' });
    };
    scrollToFragment();
    window.addEventListener('hashchange', scrollToFragment);
    return () => window.removeEventListener('hashchange', scrollToFragment);
  }, []);

  const searchProjects = (query) => {
    setProjectSearch({ query });
    if (window.location.hash === '#projects') {
      document.getElementById('projects')?.scrollIntoView();
    } else {
      window.location.hash = 'projects';
    }
  };

  return (
    <div className={`portfolio-shell min-h-screen relative z-0 dark${motionPaused ? ' motion-paused' : ''}`}>
      <ScrollProgress />
      <Navbar />

      <main>
        <Hero motionPaused={motionPaused} onToggleMotion={() => setMotionPaused((paused) => !paused)} />
        <DeferredSection id="projects" label="projects">
          <Projects projectSearch={projectSearch} motionPaused={motionPaused} />
        </DeferredSection>
        <DeferredSection id="experience" label="experience">
          <Experience />
        </DeferredSection>
        <DeferredSection id="about" label="about">
          <About />
        </DeferredSection>
        <DeferredSection id="techstack" label="skills">
          <TechStack onProjectSearch={searchProjects} />
        </DeferredSection>
        <DeferredSection id="github" label="GitHub stats">
          <GitHubStats motionPaused={motionPaused} />
        </DeferredSection>
        <DeferredSection id="leetcode" label="LeetCode stats">
          <LeetCodeStats motionPaused={motionPaused} />
        </DeferredSection>
        <DeferredSection id="education" label="education">
          <Education />
        </DeferredSection>
        <DeferredSection id="certifications" label="certifications">
          <Certifications />
        </DeferredSection>
        <DeferredSection id="contact" label="contact">
          <Contact />
        </DeferredSection>
      </main>

      <DeferredSection id="portfolio-footer" label="footer">
        <Footer />
      </DeferredSection>
      <Suspense fallback={null}>
        <VoiceAssistant />
      </Suspense>
      <BackToTop />
    </div>
  );
}
