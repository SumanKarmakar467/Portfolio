import React from 'react';

export default function SectionHeading({ id, label, title, description, action }) {
  return (
    <header className="showcase-heading">
      <div>
        {label && <p className="showcase-label">{label}</p>}
        <h2 id={id}>{title}</h2>
        {description && <p className="showcase-description">{description}</p>}
      </div>
      {action}
    </header>
  );
}
