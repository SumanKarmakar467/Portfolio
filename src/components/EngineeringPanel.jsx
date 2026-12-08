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
  const [month, setMonth] = useState('recent');
  const [months, setMonths] = useState(['recent', 'all']);
  useEffect(() => setMonths(recentMonths()), []);
  const weeks = useMemo(() => activityWeeks(counts, month), [counts, month]);
  const trend = useMemo(() => activityWeeks(counts, 'recent').map((week) => (
    week.reduce((total, day) => total + day.count, 0)
  )), [counts]);
  const trendMax = Math.max(1, ...trend);
  const [[totalLabel, total], ...supporting] = numbers;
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
      <dl className="engineering-numbers" aria-label={`${title} totals`} aria-busy={working.loading && !working.data}>
        <div className="engineering-total">
          <dt>{totalLabel}</dt>
          <dd>
            <span aria-label={total == null ? 'Unavailable' : undefined}>{total == null ? '—' : total.toLocaleString()}</span>
            {trend.length > 0 && (
              <span className="engineering-mini-chart" aria-hidden="true" title="Weekly activity over the last 90 days">
                {trend.map((value, index) => <span key={index} style={{ '--bar-height': `${Math.max(6, value / trendMax * 100)}%`, '--bar-delay': `${index * 23}ms` }} />)}
              </span>
            )}
          </dd>
        </div>
        {supporting.map(([label, value]) => <div key={label} className="engineering-stat"><dt>{label}</dt><dd>{value == null ? <span aria-label="Unavailable">—</span> : value.toLocaleString()}</dd></div>)}
      </dl>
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
