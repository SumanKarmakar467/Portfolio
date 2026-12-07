import React from 'react';
import './Footer.css';

const links = [
  ['GitHub', 'https://github.com/SumanKarmakar467/'],
  ['LinkedIn', 'https://www.linkedin.com/in/suman-karmakar-jerry/'],
  ['LeetCode', 'https://leetcode.com/u/suman2k04/'],
  ['Email', 'mailto:karmakarsuman12138@gmail.com'],
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container lunar-footer">
        <div>
          <p className="showcase-label">// Thanks for visiting</p>
          <a href="#hero" className="lunar-footer-brand"><i className="lunar-mark" aria-hidden="true" />Suman Karmakar</a>
          <p className="footer-copyright">© <span suppressHydrationWarning>{new Date().getUTCFullYear()}</span> Suman Karmakar</p>
        </div>
        <div>
          <nav aria-label="Professional links">
            {links.map(([label, href]) => <a href={href} key={label} className="inline-link" target={href.startsWith('https:') ? '_blank' : undefined} rel={href.startsWith('https:') ? 'noopener noreferrer' : undefined}>{label} <span aria-hidden="true">↗</span></a>)}
          </nav>
          <p>Moon imagery by <a href="https://svs.gsfc.nasa.gov/4720/" target="_blank" rel="noopener noreferrer">NASA’s Scientific Visualization Studio</a>.</p>
          <p>Visit notifications, when enabled, send a generic event. Messages are used to respond to inquiries.</p>
        </div>
        <a href="#hero" className="inline-link footer-back">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  );
}
