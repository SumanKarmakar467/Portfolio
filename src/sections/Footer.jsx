import React from 'react';
import './Footer.css';

const links = [
  ['GitHub', 'https://github.com/SumanKarmakar467/'],
  ['LinkedIn', 'https://www.linkedin.com/in/suman-karmakar-jerry/'],
  ['LeetCode', 'https://leetcode.com/u/suman2k04/'],
  ['Email', 'mailto:karmakarsuman12138@gmail.com'],
];

export default function Footer({ motionPaused, onToggleMotion }) {
  return (
    <footer className="site-footer">
      <div className="container portfolio-footer">
        <div>
          <p className="showcase-label">// Thanks for visiting</p>
          <a href="#hero" className="portfolio-footer-brand"><span className="portfolio-mark" aria-hidden="true">SK</span>Suman Karmakar</a>
          <p className="footer-copyright">© <span suppressHydrationWarning>{new Date().getUTCFullYear()}</span> Suman Karmakar</p>
        </div>
        <div>
          <nav aria-label="Professional links">
            {links.map(([label, href]) => <a href={href} key={label} className="inline-link" target={href.startsWith('https:') ? '_blank' : undefined} rel={href.startsWith('https:') ? 'noopener noreferrer' : undefined}>{label} <span aria-hidden="true">↗</span></a>)}
          </nav>
          <p>Visit notifications, when enabled, send a generic event. Messages are used to respond to inquiries.</p>
        </div>
        <div className="footer-controls">
          <a href="#hero" className="inline-link footer-back">Back to top <span aria-hidden="true">↑</span></a>
          <button className="inline-link footer-motion" type="button" onClick={onToggleMotion}>{motionPaused ? 'Resume motion' : 'Pause motion'}</button>
        </div>
      </div>
    </footer>
  );
}
