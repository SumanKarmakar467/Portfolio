import React from 'react';
import './AuroraBackground.css';

export default function AuroraBackground() {
  return (
    <div className="aurora-bg" aria-hidden="true">
      <div className="aurora-band aurora-band--upper" />
      <div className="aurora-band aurora-band--lower" />
    </div>
  );
}
