import React, { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './ActivityCalendar.css';

const GameSnake = lazy(() => import('./GameSnake'));
const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const monthFormat = new Intl.DateTimeFormat(undefined, { month: 'short' });
const arrows = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function ActivityCalendar({ weeks, activityName, getLevel, motionPaused }) {
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const [eaten, setEaten] = useState(() => new Set());
  const [game, setGame] = useState({ mode: 'showing', run: 0 });
  const [reduced, setReduced] = useState(() => window.matchMedia(MOTION_QUERY).matches);
  const scrollRef = useRef(null);
  const targetKey = useMemo(() => weeks.flatMap((week, column) => (
    week.flatMap((day, row) => day.count > 0 ? [`${column}:${row}`] : [])
  )).join(','), [weeks]);
  const targets = useMemo(() => targetKey ? targetKey.split(',').map((cell) => cell.split(':').map(Number)) : [], [targetKey]);
  const lastDay = weeks.at(-1)?.at(-1);
  const active = hovered ?? selected ?? lastDay;
  const selectedDate = selected?.date ?? lastDay?.date;
  let previousMonth;

  useLayoutEffect(() => {
    const scroller = scrollRef.current;
    scroller.scrollLeft = scroller.scrollWidth;
  }, []);

  useEffect(() => {
    const preference = window.matchMedia(MOTION_QUERY);
    const handleChange = (event) => setReduced(event.matches);
    preference.addEventListener('change', handleChange);
    return () => preference.removeEventListener('change', handleChange);
  }, []);

  const visit = (column, row) => {
    if (!(weeks[column]?.[row]?.count > 0)) return;
    const cell = `${column}:${row}`;
    setEaten((current) => current.has(cell) ? current : new Set([...current, cell]));
  };

  const reset = (mode) => {
    setEaten(new Set());
    setGame((current) => ({ mode, run: current.run + 1 }));
  };

  const navigate = (event) => {
    const direction = arrows[event.key];
    const cell = event.target.closest('button[data-week]');
    if (!direction || !cell) return;

    event.preventDefault();
    const week = Number(cell.dataset.week) + direction[0];
    const day = Number(cell.dataset.day) + direction[1];
    event.currentTarget.querySelector(`button[data-week="${week}"][data-day="${day}"]`)?.focus();
  };

  return (
    <div>
      <div ref={scrollRef} className="activity-calendar-scroll" onMouseLeave={() => setHovered(null)}>
        <div className="activity-calendar-timeline" style={{ '--activity-weeks': weeks.length }}>
          <div className="activity-calendar-months" aria-hidden="true">
            {weeks.map((week, index) => {
              const first = week.find((day) => !day.empty);
              if (!first || first.month === previousMonth) return null;
              previousMonth = first.month;
              return <span key={first.date} style={{ '--month-index': index }}>{monthFormat.format(new Date(`${first.date}T00:00:00`))}</span>;
            })}
          </div>

          <div className="activity-calendar-grid" onKeyDown={navigate}>
            {!reduced && targets.length > 0 && game.mode !== 'showing' && (
              <Suspense fallback={null}><GameSnake
                key={game.run}
                columns={weeks.length}
                targets={targets}
                paused={motionPaused}
                onVisit={visit}
                onFinish={() => setGame((current) => ({ ...current, mode: 'finished' }))}
              /></Suspense>
            )}
            {weeks.map((week, weekIndex) => (
              <div className="activity-calendar-week" key={week[0]?.date ?? weekIndex}>
                {week.map((day, dayIndex) => {
                  if (day.empty) return <span key={day.date} className="activity-cell" aria-hidden="true" />;
                  const mode = `activity-level-${getLevel(day.count)}`;
                  const isEaten = !reduced && eaten.has(`${weekIndex}:${dayIndex}`);

                  return (
                    <button
                      key={day.date}
                      type="button"
                      className={`activity-cell ${mode}${isEaten ? ' is-eaten' : ''}`}
                      data-week={weekIndex}
                      data-day={dayIndex}
                      tabIndex={day.date === selectedDate ? 0 : -1}
                      aria-pressed={day.date === selectedDate}
                      onMouseEnter={() => setHovered(day)}
                      onFocus={() => { setHovered(null); setSelected(day); }}
                      onClick={() => setSelected(day)}
                      aria-label={`${day.count} ${activityName} on ${dateFormat.format(new Date(`${day.date}T00:00:00`))}`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="activity-calendar-footer">
        <p>{active ? `${dateFormat.format(new Date(`${active.date}T00:00:00`))} · ${active.count} ${activityName}` : 'Select a day to see its activity.'}</p>
        <div className="activity-legend" aria-label="Activity intensity from less to more">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((level) => <span key={level} className={`activity-legend-cell activity-level-${level}`} />)}
          <span>More</span>
        </div>
      </div>
      {!reduced && targets.length > 0 && (
        <div className="activity-snake-controls">
          <button type="button" onClick={() => reset('playing')}>{game.mode === 'showing' ? 'Play snake' : 'Replay snake'}</button>
          {game.mode !== 'showing' && <button type="button" onClick={() => reset('showing')}>Show activity</button>}
        </div>
      )}
    </div>
  );
}

export default function ActivityReport({
  title, activityName, weeks, getLevel, months, monthFilter, onMonthChange, metrics, loading, available, lastUpdated, motionPaused,
}) {
  const activityKey = weeks.flat().map((day) => `${day.date}:${day.count}`).join('|');
  return (
    <article className="activity-report">
      <header className="activity-report-header">
        <h4>{title}</h4>
        <select value={monthFilter} disabled={!available} onChange={(event) => onMonthChange(event.target.value)} aria-label={`Filter ${activityName} by period`}>
          {months.map((month) => <option key={month} value={month}>{month === 'recent' ? 'Last 90 days' : month === 'all' ? 'Last 12 months' : month}</option>)}
        </select>
      </header>

      {available && weeks.length > 0 ? (
        <ActivityCalendar key={`${monthFilter}:${activityKey}`} weeks={weeks} activityName={activityName} getLevel={getLevel} motionPaused={motionPaused} />
      ) : (
        <p className="activity-calendar-empty" role="status">
          {loading ? 'Loading activity…' : available ? 'No activity in this period.' : 'Activity data is currently unavailable.'}
        </p>
      )}

      {available && weeks.length > 0 && (
        <dl className="activity-report-metrics">
          {metrics.map(({ label, value }) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      )}
      {available && lastUpdated && <p className="activity-updated">Updated {lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p>}
    </article>
  );
}
