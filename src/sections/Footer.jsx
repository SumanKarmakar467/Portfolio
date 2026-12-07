import React from 'react';
import './Footer.css';

const links = [
  ['Work', '#projects'],
  ['About', '#about'],
  ['Experience', '#experience'],
  ['Skills', '#techstack'],
  ['Education', '#education'],
  ['Certifications', '#certifications'],
  ['GitHub', '#github'],
  ['LeetCode', '#leetcode'],
  ['Contact', '#contact'],
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container lunar-footer">
        <a href="#hero" className="lunar-footer-brand">
          <i className="lunar-mark" aria-hidden="true" />
          <span><strong>LUNAR</strong><small>Suman Karmakar</small></span>
        </a>
        <nav aria-label="Footer navigation">
          {links.map(([label, url]) => <a href={url} key={url}>{label}</a>)}
        </nav>
        <p>Moon imagery by <a href="https://svs.gsfc.nasa.gov/4720/" target="_blank" rel="noopener noreferrer">NASA’s Scientific Visualization Studio</a></p>
      </div>
    </footer>
  );
}
