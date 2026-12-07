import React, { useEffect, useMemo, useState } from 'react';
import ActivityReport from './ActivityCalendar';
import { activityLevel, activityWeeks, graphMetrics, recentMonths } from '../sections/activityData';
import './EngineeringPanel.css';

export default function EngineeringPanel({
  id, title, profileUrl, numbers, counts, activityName, metricLabel, working, motionPaused,
}) {
  const [month, setMonth] = useState('all');
  const [months, setMonths] = useState(['all']);
  useEffect(() => setMonths(recentMonths()), []);
  const weeks = useMemo(() => activityWeeks(counts, month), [counts, month]);
  const unavailable = working.failed || working.data?.partial;

  return (
    <article id={id} ref={working.ref} className="portfolio-anchor engineering-panel" aria-labelledby={`${id}-heading`}>
      <div className="engineering-panel-header">
        <h3 id={`${id}-heading`}>{title}</h3>
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="inline-link">Profile <span aria-hidden="true">↗</span></a>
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
