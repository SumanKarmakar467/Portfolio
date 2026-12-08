import React from 'react';

const brandLogos = {
  HTML: 'html', CSS: 'css', JS: 'javascript', REACT: 'react', TW: 'tailwind',
  JAVA: 'java', NODE: 'nodejs', EXP: 'express', MDB: 'mongodb', SQL: 'mysql',
  PG: 'postgresql', AWS: 'aws', GPT: 'chatgpt', BB: 'blackbox', GEM: 'gemini',
  CDX: 'codex', COP: 'copilot', GIT: 'git', GH: 'github', NET: 'netlify', VER: 'vercel',
};

const paths = {
  HTML: 'M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Zm12 4H8l.4 4H16l-.4 4.5-3.6 1.2-3.6-1.2-.2-1.7',
  CSS: 'M4 3h16l-1.5 15.5L12 21l-6.5-2.5L4 3Zm4 4h8l-.4 4H10m5.6 0L15 16l-3 1-3.2-1-.2-2',
  JS: 'M3 3h18v18H3zM10 10v5.7c0 1.8-2.4 2.2-3.3.6m11.4-5.2c-.7-1.4-3.6-1.5-3.6.3 0 1.9 3.7 1.6 3.7 3.7s-3.1 2.6-4.3.7',
  TW: 'M2 10c1-3.7 3.2-5.2 6-5.2 4.7 0 5.3 4.2 8.1 4.2 1.9 0 3.1-1 4-2.6-1 3.7-3.2 5.2-6 5.2-4.7 0-5.3-4.3-8.1-4.3-1.8 0-3 .9-4 2.7Zm2 6.8c1-3.7 3.2-5.2 6-5.2 4.7 0 5.3 4.2 8.1 4.2 1.9 0 3.1-1 4-2.6-1 3.7-3.2 5.2-6 5.2-4.7 0-5.3-4.3-8.1-4.3-1.8 0-3 .9-4 2.7Z',
  RWD: 'M13 16H3V5h18v4M7 20h6m-3-4v4m5-9h6v9h-6zm2.6 6.5h.8',
  JAVA: 'M8 12h9v2a4.5 4.5 0 0 1-9 0v-2Zm9 0h2a2 2 0 0 1 0 4h-2M5 20h14M10 10c-2-2 3-3 1-5m3 5c-2-2 3-3 1-6',
  NODE: 'm12 2 9 5v10l-9 5-9-5V7l9-5Zm-2 7v5.1a1.9 1.9 0 0 1-3.6.8M17.5 9.8c-.8-1.4-3.6-1.6-3.6.3 0 1.6 3.6 1.2 3.6 3.2 0 1.9-2.8 2.3-4.1.9',
  EXP: 'M11 12H4m0 0a3.5 3.5 0 1 0 6.2-2.2A3.5 3.5 0 0 0 4 12Zm10-3 6 6m0-6-6 6',
  API: 'M3 6h15m0 0-3-3m3 3-3 3m6 9H6m0 0 3-3m-3 3 3 3M3 10v4m18-4v4',
  MDB: 'M12 2c1.5 3.7 5 5.2 5 10a5.5 5.5 0 0 1-5 6 5.5 5.5 0 0 1-5-6c0-4.8 3.5-6.3 5-10Zm0 8v12',
  SQL: 'M3.5 8c2.8-3.4 6.7-3.4 8.6-1.7l1.1 1.1c3 0 5.8.8 7.8 3.5-2.8-.1-4.1.6-5.3 2 0 2.6 1 3.8 2.2 5.1-2.4 0-4.9-1.5-5.8-3.6-3.7.5-6-1-7.5-3.3L2 11.2l1.5-1.1V8Zm3.4.9h.01',
  PG: 'M8 6C5 4 2.5 6.1 3 10l.8 5c.3 1.9 2.1 2.2 3 1l1.4-2M16 6c3-2 5.5.1 5 4l-.8 5c-.3 1.9-2 2.2-3 1l-1.1-1.7M8 6c1.9-2.1 6.1-2.1 8 0 1.8 2.2.9 7-1 8.9v4.1c0 1-1 2-2 2s-2-1-2-2v-3.5M9.2 10h.01m5.5 0h.01',
  AWS: 'M6 13a3.5 3.5 0 0 1-.2-7 5 5 0 0 1 8.9-1.1A4 4 0 0 1 17 13H6Zm-2 4c4.6 3.3 11.5 3.5 15.6 0M17 16h3v3',
  GPT: 'M12 6.5a4 4 0 1 1 5.9 3.5l-5.9 3.4m5-4.2a4 4 0 1 1 .2 6.9l-5.2-3m3.1 3.3a4 4 0 1 1-5.8 3.6v-6.7m-.3 3.8a4 4 0 1 1-5.9-3.5l5.9-3.4m-3.1 2.1a4 4 0 1 1-.3-6.9l5.4 3.1m-3-3.4a4 4 0 1 1 5.8-3.6v7',
  BB: 'm12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5m-9 5L3 7m9 5v10m-4.5-7.5 2 1.2',
  GEM: 'M12 2c.8 5.8 4.2 9.2 10 10-5.8.8-9.2 4.2-10 10C11.2 16.2 7.8 12.8 2 12c5.8-.8 9.2-4.2 10-10Z',
  CDX: 'm12 2 9 5v10l-9 5-9-5V7l9-5Zm-4 7 3 3-3 3m5 0h4',
  COP: 'M8 5h8l4 4v7l-4 3H8l-4-3V9l4-4Zm-4 5H2v4h2m16-4h2v4h-2m-4-3h-2v3h2zm-6 0H8v3h2z',
  GIT: 'm12 2 10 10-10 10L2 12 12 2Zm-3 4 6.3 6.3M10 7.1v9.4m0 0h.01m5.3-4.2h.01M10 7.1h.01',
  NET: 'M2 12h7m6 0h7M12 2v7m0 6v7M5 5l4.5 4.5m5 5L19 19M19 5l-4.5 4.5m-5 5L5 19',
  VER: 'm12 4 9 16H3l9-16Z',
};

export default function TechnologyIcon({ name, branded = false }) {
  const logo = branded && brandLogos[name];
  if (logo) {
    return <img src={`/tech-icons/${logo}.svg`} alt="" width="20" height="20" decoding="async" />;
  }

  if (name === 'REACT') {
    return (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.45" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="10" ry="4" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-60 12 12)" />
        <circle cx="12" cy="12" r="1.65" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (name === 'GH') {
    return <svg className="technology-github" viewBox="0 0 19 19" width="24" height="24" aria-hidden="true"><use href="/icons.svg#github-icon" /></svg>;
  }

  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
