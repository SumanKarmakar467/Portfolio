import React, { useEffect, useMemo, useState } from 'react';
import ActivityReport from './ActivityCalendar';
import { activityLevel, activityWeeks, graphMetrics, recentMonths } from '../sections/activityData';
import './EngineeringPanel.css';

function PlatformIcon({ platform }) {
  if (platform === 'github') {
    return <svg viewBox="0 0 19 19" width="23" height="23" aria-hidden="true"><use href="/icons.svg#github-icon" /></svg>;
  }

  return (
    <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3 6 11a4 4 0 0 0 0 6l2.4 2.4a4 4 0 0 0 5.6 0l2-2M11 8h4.5m-5 5h9" />
    </svg>
  );
}

export default function EngineeringPanel({
  id, title, username, profileUrl, numbers, counts, activityName, metricLabel, working, motionPaused,
}) {
  const [month, setMonth] = useState('all');
  const [months, setMonths] = useState(['all']);
  useEffect(() => setMonths(recentMonths()), []);
  const weeks = useMemo(() => activityWeeks(counts, month), [counts, month]);
  const unavailable = working.failed || working.data?.partial;

  return (
    <article id={id} ref={working.ref} className="portfolio-anchor engineering-panel entrance-card" aria-labelledby={`${id}-heading`}>
      <div className="engineering-panel-header">
        <div className="engineering-identity">
          <span className="engineering-platform" aria-hidden="true"><PlatformIcon platform={id} /></span>
          <div><h3 id={`${id}-heading`}>{title}</h3><p>@{username}</p></div>
        </div>
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${title} profile`} className="showcase-button engineering-profile">Profile <span aria-hidden="true">↗</span></a>
      </div>
      {working.loading && !working.data ? (
        <div className="engineering-loading" role="status"><span className="sr-only">Loading {title} activity…</span><span aria-hidden="true" /></div>
      ) : (
        <dl className="engineering-numbers" aria-label={`${title} totals`}>
          {numbers.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value == null ? <span aria-label="Unavailable">—</span> : value.toLocaleString()}</dd></div>)}
        </dl>
      )}
      <ActivityReport title={metricLabel} activityName={activityName} weeks={weeks} getLevel={activityLevel}
        months={months} monthFilter={month} onMonthChange={setMonth} metrics={graphMetrics(weeks, metricLabel)}
        loading={working.loading} available={Boolean(counts)} lastUpdated={working.savedAt && new Date(working.savedAt)} motionPaused={motionPaused} />
      {unavailable && (
        <div className="engineering-retry">
          <p role="status">{working.data ? 'Some activity could not be updated.' : 'Activity is unavailable right now.'}</p>
          <button className="showcase-button" type="button" disabled={working.loading} onClick={working.retry}>Retry</button>
        </div>
      )}
    </article>
  );
}
