import React, { useEffect, useState } from 'react';
import useIntersectionObserver from '../hooks/useIntersectionObserver';
import './HeroCodePanel.css';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
const SAMPLES = [
  {
    label: 'React',
    layer: 'Interface',
    file: 'Projects.jsx',
    code: [
      "export function Projects() {",
      "  const [projects, setProjects] = useState([]);",
      "",
      "  useEffect(() => {",
      "    fetch('/api/projects')",
      "      .then(response => response.json())",
      "      .then(setProjects);",
      "  }, []);",
      "",
      "  return <ProjectGrid projects={projects} />;",
      "}",
    ].join('\n'),
  },
  {
    label: 'Node.js',
    layer: 'Express API',
    file: 'projects.routes.js',
    code: [
      "router.get('/api/projects', async (req, res) => {",
      "  const projects = await Project.find({",
      "    published: true,",
      "  })",
      "    .sort({ createdAt: -1 })",
      "    .limit(12)",
      "    .lean();",
      "",
      "  return res.status(200).json(projects);",
      "});",
    ].join('\n'),
  },
  {
    label: 'MongoDB',
    layer: 'Data',
    file: 'project.model.js',
    code: [
      "const projectSchema = new Schema({",
      "  title: { type: String, required: true },",
      "  technologies: [String],",
      "  sourceUrl: String,",
      "  liveUrl: String,",
      "  published: { type: Boolean, index: true },",
      "}, { timestamps: true });",
      "",
      "export const Project = model('Project', projectSchema);",
    ].join('\n'),
  },
];

const TOKEN = /('(?:[^']*)'?|"(?:[^"]*)"?|\b(?:export|const|function|return|new|await|async|true|false)\b|\b\d+\b|[{}()[\];,]|<\/?[\w]+)/g;
const KEYWORD = /^(export|const|function|return|new|await|async|true|false)$/;

function highlight(line) {
  return line.split(TOKEN).map((token, index) => {
    if (index % 2 === 0) return token;
    let style = 'punctuation';
    if (token.startsWith("'") || token.startsWith('"')) style = 'string';
    else if (KEYWORD.test(token)) style = 'keyword';
    else if (token.startsWith('<') || /^\d+$/.test(token)) style = 'literal';
    return <span key={index} className={`code-${style}`}>{token}</span>;
  });
}

export default function HeroCodePanel({ paused }) {
  const { ref, isIntersecting } = useIntersectionObserver({ rootMargin: '0px' });
  const [reduced, setReduced] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [position, setPosition] = useState({ index: 0, length: 72 });
  const sample = SAMPLES[position.index];
  const lines = (reduced || paused ? sample.code : sample.code.slice(0, position.length)).split('\n');

  useEffect(() => {
    const preference = window.matchMedia(REDUCED_MOTION);
    const change = (event) => setReduced(event.matches);
    const visibility = () => setPageVisible(!document.hidden);
    setReduced(preference.matches);
    visibility();
    preference.addEventListener('change', change);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      preference.removeEventListener('change', change);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (paused || reduced || !isIntersecting || !pageVisible) return undefined;
    const complete = position.length >= sample.code.length;
    const timer = window.setTimeout(() => {
      setPosition((current) => complete
        ? { index: (current.index + 1) % SAMPLES.length, length: 0 }
        : { ...current, length: Math.min(current.length + 3, sample.code.length) });
    }, complete ? 2200 : 32);
    return () => window.clearTimeout(timer);
  }, [position, sample, reduced, paused, isIntersecting, pageVisible]);

  return (
    <div ref={ref} className="hero-editor" aria-label="Full-stack code examples">
      <div className="hero-editor-titlebar">
        <span className="hero-editor-lights" aria-hidden="true"><i /><i /><i /></span>
        <span>{sample.file}</span>
        <span className="hero-editor-language">JavaScript</span>
      </div>

      <div className="hero-editor-tabs" role="group" aria-label="Choose a code example">
        {SAMPLES.map((item, index) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={index === position.index}
            onClick={() => setPosition({ index, length: SAMPLES[index].code.length })}
          >
            {item.label}
          </button>
        ))}
      </div>

      <pre className="hero-editor-body" aria-hidden="true">
        <code>
          {lines.map((line, index) => (
            <span className="hero-code-line" key={index}>
              <span className="hero-code-number">{String(index + 1).padStart(2, '0')}</span>
              <span>{highlight(line)}{!paused && !reduced && index === lines.length - 1 && <i className="hero-code-cursor" />}</span>
            </span>
          ))}
        </code>
      </pre>
      <pre className="sr-only"><code>{sample.code}</code></pre>

      <div className="hero-editor-flow" aria-label="Request flow">
        {SAMPLES.map((item, index) => (
          <span key={item.label} className={index === position.index ? 'is-current' : undefined}>
            <i aria-hidden="true" />{item.layer}
          </span>
        ))}
      </div>
    </div>
  );
}
