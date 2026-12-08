import React from 'react';
import useScrollProgress from '../hooks/useScrollProgress';

export default function ScrollProgress() {
  const progress = useScrollProgress();

  return (
    <div className="portfolio-progress" aria-hidden="true" style={{ '--progress': Math.min(1, Math.max(0, progress / 100)) }}>
      <span />
    </div>
  );
}
